import {
  EXAM_CATALOG,
  getDifficultyBand,
  getExamTopics,
} from "@labas/ai/exam-catalog";
import { generateQuestionsQuick } from "@labas/ai";
import type { GenerationInput } from "@labas/ai/schemas";
import {
  db,
  passage,
  packageSection,
  question,
  sectionQuestion,
  testPackage,
  user,
} from "@labas/db";
import { eq } from "drizzle-orm";
import { getPlatformAiConfig } from "../lib/credit";
import { decryptApiKey } from "../lib/encryption";

interface TargetTask {
  examType: string;
  examProfile: string;
  section: string;
  format: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  topics: string[];
  questionCount: number;
}

function parseArg(flag: string): string | undefined {
  const prefix = `${flag}=`;
  const hit = process.argv.find((arg) => arg.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : undefined;
}

function buildPlan(examsFilter?: string[], perDifficulty = 1): TargetTask[] {
  const tasks: TargetTask[] = [];
  for (const [examType, spec] of Object.entries(EXAM_CATALOG)) {
    if (examsFilter && !examsFilter.includes(examType)) continue;
    const topicsPool = getExamTopics(examType).map((t) => t.promptTopic);
    const seen = new Set<string>();

    for (const profile of spec.profiles) {
      for (const sec of profile.sections) {
        for (const format of sec.formats) {
          const comboKey = `${sec.id}:${format}`;
          if (seen.has(comboKey)) continue;
          seen.add(comboKey);

          for (const d of [1, 2, 3, 4, 5] as const) {
            const topic = topicsPool[(seen.size + d) % topicsPool.length] ?? "Academic & Daily Life";
            tasks.push({
              examType,
              examProfile: profile.id,
              section: sec.id,
              format,
              difficulty: d,
              topics: [topic],
              questionCount: perDifficulty,
            });
          }
        }
      }
    }
  }
  return tasks;
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const examsArg = parseArg("--exams");
  const perDiff = Math.max(1, Math.min(3, Number(parseArg("--per-difficulty") ?? "1") || 1));
  const concurrency = Math.max(1, Math.min(6, Number(parseArg("--concurrency") ?? "3") || 3));
  const examsFilter = examsArg ? examsArg.split(",").map((s) => s.trim().toUpperCase()).filter(Boolean) : undefined;

  const tasks = buildPlan(examsFilter, perDiff);
  const totalQuestions = tasks.reduce((s, t) => s + t.questionCount, 0);
  const byExam = tasks.reduce<Record<string, number>>((acc, t) => {
    acc[t.examType] = (acc[t.examType] ?? 0) + t.questionCount;
    return acc;
  }, {});

  console.log(`计划任务数: ${tasks.length} 组 (考试×题型×5难度), 每组 ${perDiff} 题, 预计生成 ${totalQuestions} 道公开题目`);
  console.log("各考试预计题量:", JSON.stringify(byExam));

  if (dryRun) {
    process.exit(0);
  }

  const [adminOwner] = await db
    .select({ id: user.id, email: user.email })
    .from(user)
    .where(eq(user.role, "admin"))
    .limit(1);
  if (!adminOwner) {
    throw new Error("未找到管理员账号，请先确保数据库存在 role=admin 的用户");
  }

  const cfg = await getPlatformAiConfig();
  let apiKey = cfg.apiKey;
  if (apiKey) {
    try {
      apiKey = decryptApiKey(apiKey);
    } catch {
      /* legacy plaintext */
    }
  }
  if (!apiKey) {
    throw new Error("管理后台尚未配置平台 AI API Key，请先在 /admin/settings 保存");
  }

  let cursor = 0;
  let succeeded = 0;
  let failed = 0;
  let totalTokens = 0;
  const createdByExamDiff = new Map<string, Array<{ id: string; section: string }>>();

  async function worker() {
    while (true) {
      const idx = cursor++;
      if (idx >= tasks.length) return;
      const task = tasks[idx]!;
      try {
        const res = await generateQuestionsQuick({
          examType: task.examType as GenerationInput["examType"],
          examProfile: task.examProfile,
          section: task.section as GenerationInput["section"],
          formats: [task.format as GenerationInput["formats"][number]],
          difficulty: task.difficulty,
          topics: task.topics,
          questionCount: task.questionCount,
          mode: "quick",
          apiKeyConfig: {
            baseUrl: cfg.baseUrl,
            apiKey: apiKey!,
            model: cfg.model,
            maxTokens: 4096,
          },
        });
        totalTokens += res.tokensUsed ?? 0;

        for (const q of res.questions) {
          let passageId: string | undefined;
          if (q.passageText && q.passageText.length >= 50) {
            const [pRow] = await db
              .insert(passage)
              .values({
                text: q.passageText,
                examTypeId: task.examType,
                sectionTypeId: task.section,
                creatorUserId: adminOwner.id,
              })
              .returning({ id: passage.id });
            passageId = pRow?.id;
          }

          const [qRow] = await db
            .insert(question)
            .values({
              examTypeId: task.examType,
              sectionTypeId: task.section,
              format: q.format,
              passageId,
              passageText: q.passageText,
              questionText: q.questionText,
              options: (q as Record<string, unknown>).options ?? null,
              matchTargets: (q as Record<string, unknown>).matchTargets ?? null,
              correctAnswer: q.correctAnswer,
              explanation: q.explanation,
              difficulty: task.difficulty,
              skillTags: q.skillTags,
              source: "ai_generated",
              aiModel: cfg.model,
              generationKeySource: "free_credit",
              creatorUserId: adminOwner.id,
              isPublic: true,
              isFeatured: false,
            })
            .returning({ id: question.id });

          if (qRow) {
            const groupKey = `${task.examType}:${task.difficulty}`;
            const list = createdByExamDiff.get(groupKey) ?? [];
            list.push({ id: qRow.id, section: task.section });
            createdByExamDiff.set(groupKey, list);
          }
        }
        succeeded++;
        if (succeeded % 20 === 0 || succeeded === tasks.length) {
          console.log(`进度: ${succeeded}/${tasks.length} 成功, ${failed} 失败, 累计 Tokens=${totalTokens}`);
        }
      } catch (err) {
        failed++;
        console.error(`失败 [${task.examType}/${task.section}/${task.format}/D${task.difficulty}]:`, String(err));
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  // Assemble small, non-full-paper public practice sets grouped by exam & difficulty
  let packagesCreated = 0;
  for (const [key, items] of createdByExamDiff.entries()) {
    const [examType, diffStr] = key.split(":");
    const diff = Number(diffStr) || 3;
    const band = getDifficultyBand(examType!, diff);
    if (items.length === 0) continue;

    const bySection = new Map<string, string[]>();
    for (const item of items) {
      const arr = bySection.get(item.section) ?? [];
      arr.push(item.id);
      bySection.set(item.section, arr);
    }

    const [pkg] = await db
      .insert(testPackage)
      .values({
        title: `${examType} 公开题型精选 · ${band.tierZh} (${band.rangeZh})`,
        description: `覆盖 ${examType} 常考题型的 ${band.tierZh} 难度专项精选练习集（非整套大卷，方便随时按题型与难度刷题）。`,
        examTypeId: examType!,
        creatorUserId: adminOwner.id,
        isPublic: true,
        isFeatured: true,
        estimatedDurationMin: Math.max(5, items.length * 2),
        totalSections: bySection.size,
        totalQuestions: items.length,
      })
      .returning({ id: testPackage.id });

    if (pkg) {
      let secOrder = 0;
      for (const [secId, qIds] of bySection.entries()) {
        const [secRow] = await db
          .insert(packageSection)
          .values({
            packageId: pkg.id,
            sectionTypeId: secId,
            displayOrder: secOrder++,
            timeLimitMin: Math.max(5, qIds.length * 2),
          })
          .returning({ id: packageSection.id });

        if (secRow) {
          let qOrder = 0;
          for (const qId of qIds) {
            await db.insert(sectionQuestion).values({
              packageSectionId: secRow.id,
              questionId: qId,
              questionOrder: qOrder++,
            });
          }
        }
      }
      packagesCreated++;
    }
  }

  console.log(`完成! 成功组数=${succeeded}, 失败组数=${failed}, 生成公开精选套题=${packagesCreated}, 总消耗 Tokens=${totalTokens}`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
