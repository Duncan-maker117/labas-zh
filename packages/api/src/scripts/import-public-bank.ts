import { questionSchema } from "@labas/ai/schemas";
import { IELTS_TOEFL_PUBLIC_QUESTIONS, type SeedPublicQuestion } from "./public-bank-data/ielts-toefl";
import { JLPT_HSK_PUBLIC_QUESTIONS } from "./public-bank-data/jlpt-hsk";
import { GOETHE_TOPIK_PUBLIC_QUESTIONS } from "./public-bank-data/goethe-topik";
import { TOAFL_DELE_PUBLIC_QUESTIONS } from "./public-bank-data/toafl-dele";

const ALL_SEED_QUESTIONS: SeedPublicQuestion[] = [
  ...IELTS_TOEFL_PUBLIC_QUESTIONS,
  ...JLPT_HSK_PUBLIC_QUESTIONS,
  ...GOETHE_TOPIK_PUBLIC_QUESTIONS,
  ...TOAFL_DELE_PUBLIC_QUESTIONS,
];

const SECTION_TITLE_ZH: Record<string, string> = {
  READING: "阅读与词汇语法",
  LISTENING: "听力理解",
  WRITING: "书面表达",
  SPEAKING: "口语表达",
};

const EXAM_NAME_ZH: Record<string, string> = {
  IELTS: "雅思 IELTS",
  TOEFL: "托福 TOEFL iBT",
  JLPT: "日语能力考 JLPT",
  HSK: "汉语水平考试 HSK",
  GOETHE: "歌德德语 Goethe",
  TOPIK: "韩国语能力考 TOPIK",
  TOAFL: "阿拉伯语 TOAFL",
  DELE: "西班牙语 DELE",
};

async function main() {
  const validateOnly = process.argv.includes("--validate-only");

  // 1. Strictly validate every question against @labas/ai Zod schema first
  const byExam = new Map<string, number>();
  const byDiff = new Map<number, number>();
  for (let i = 0; i < ALL_SEED_QUESTIONS.length; i++) {
    const item = ALL_SEED_QUESTIONS[i]!;
    questionSchema.parse(item.question);
    byExam.set(item.examType, (byExam.get(item.examType) ?? 0) + 1);
    byDiff.set(item.question.difficulty, (byDiff.get(item.question.difficulty) ?? 0) + 1);
  }

  console.log(`Schema 校验 100% 通过！共 ${ALL_SEED_QUESTIONS.length} 道精选题目。`);
  console.log("各考试题数分布:", Object.fromEntries(byExam));
  console.log("各难度(1-5)分布:", Object.fromEntries([...byDiff.entries()].sort((a, b) => a[0] - b[0])));

  if (validateOnly) {
    process.exit(0);
  }

  const {
    db,
    passage,
    packageSection,
    question,
    sectionQuestion,
    testPackage,
    user,
  } = await import("@labas/db");
  const { and, eq } = await import("drizzle-orm");

  const [adminOwner] = await db
    .select({ id: user.id, email: user.email })
    .from(user)
    .where(eq(user.role, "admin"))
    .limit(1);

  if (!adminOwner) {
    throw new Error("未找到管理员账号，无法归属公开题库作者");
  }

  let insertedQuestions = 0;
  let skippedQuestions = 0;
  const bucketedIds = new Map<string, Array<{ id: string; section: string }>>();

  for (const item of ALL_SEED_QUESTIONS) {
    const q = item.question;
    // Idempotency check by (examType, section, format, questionText)
    const [existingQ] = await db
      .select({ id: question.id })
      .from(question)
      .where(
        and(
          eq(question.examTypeId, item.examType),
          eq(question.sectionTypeId, item.section),
          eq(question.format, q.format),
          eq(question.questionText, q.questionText),
        ),
      )
      .limit(1);

    let questionId = existingQ?.id;
    if (!questionId) {
      let passageId: string | undefined;
      const [existingP] = await db
        .select({ id: passage.id })
        .from(passage)
        .where(and(eq(passage.text, q.passageText), eq(passage.examTypeId, item.examType)))
        .limit(1);

      if (existingP) {
        passageId = existingP.id;
      } else {
        const [createdP] = await db
          .insert(passage)
          .values({
            text: q.passageText,
            examTypeId: item.examType,
            sectionTypeId: item.section,
            creatorUserId: adminOwner.id,
          })
          .returning({ id: passage.id });
        passageId = createdP?.id;
      }

      const [createdQ] = await db
        .insert(question)
        .values({
          examTypeId: item.examType,
          sectionTypeId: item.section,
          format: q.format,
          passageId,
          passageText: q.passageText,
          questionText: q.questionText,
          options: "options" in q ? q.options : null,
          matchTargets: "matchTargets" in q ? q.matchTargets : null,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          difficulty: q.difficulty,
          skillTags: q.skillTags,
          source: "curated",
          aiModel: "editorial-curated",
          generationKeySource: "manual",
          creatorUserId: adminOwner.id,
          isPublic: true,
          isFeatured: true,
        })
        .returning({ id: question.id });

      questionId = createdQ?.id;
      if (questionId) insertedQuestions++;
    } else {
      await db
        .update(question)
        .set({ isPublic: true, isFeatured: true })
        .where(eq(question.id, questionId));
      skippedQuestions++;
    }

    if (questionId) {
      const tier = q.difficulty <= 2 ? "foundation" : "advanced";
      const bucketKey = `${item.examType}:${tier}`;
      const list = bucketedIds.get(bucketKey) ?? [];
      list.push({ id: questionId, section: item.section });
      bucketedIds.set(bucketKey, list);
    }
  }

  let createdPackages = 0;
  let skippedPackages = 0;

  for (const [bucketKey, items] of bucketedIds.entries()) {
    const [examType, tier] = bucketKey.split(":");
    const examLabel = EXAM_NAME_ZH[examType!] ?? examType!;
    const title =
      tier === "foundation"
        ? `${examLabel} · 公开多题型精选（入门-初级）`
        : `${examLabel} · 公开多题型精选（中级-专家）`;

    const [existingPkg] = await db
      .select({ id: testPackage.id })
      .from(testPackage)
      .where(and(eq(testPackage.title, title), eq(testPackage.examTypeId, examType!)))
      .limit(1);

    if (existingPkg) {
      await db
        .update(testPackage)
        .set({ isPublic: true, isFeatured: true })
        .where(eq(testPackage.id, existingPkg.id));
      skippedPackages++;
      continue;
    }

    const bySection = new Map<string, string[]>();
    for (const entry of items) {
      const arr = bySection.get(entry.section) ?? [];
      arr.push(entry.id);
      bySection.set(entry.section, arr);
    }

    const pkg = await db.transaction(async (tx) => {
      const [createdPkg] = await tx
        .insert(testPackage)
        .values({
          title,
          description:
            tier === "foundation"
              ? `收录 ${examLabel} 听说读写常见题型的入门至初级公开精选练习（${items.length} 道小题，方便随时碎片化刷题）。`
              : `收录 ${examLabel} 多科代表题型的中级至专家级公开精选练习（${items.length} 道小题，含详尽简体中文解析）。`,
          examTypeId: examType!,
          creatorUserId: adminOwner.id,
          isPublic: true,
          isFeatured: true,
          estimatedDurationMin: Math.max(8, items.length * 2),
          totalSections: bySection.size,
          totalQuestions: items.length,
        })
        .returning({ id: testPackage.id });

      if (!createdPkg) return null;

      let secOrder = 0;
      for (const [secId, qIds] of bySection.entries()) {
        const [secRow] = await tx
          .insert(packageSection)
          .values({
            packageId: createdPkg.id,
            sectionTypeId: secId,
            title: SECTION_TITLE_ZH[secId] ?? secId,
            orderIndex: secOrder++,
          })
          .returning({ id: packageSection.id });

        if (secRow) {
          let qOrder = 0;
          for (const qId of qIds) {
            await tx.insert(sectionQuestion).values({
              sectionId: secRow.id,
              questionId: qId,
              orderIndex: qOrder++,
            });
          }
        }
      }
      return createdPkg;
    });
    if (pkg) createdPackages++;
  }

  console.log(
    `导入完成！新增公开题目=${insertedQuestions}, 跳过已存在=${skippedQuestions}, 新增公开精选套题=${createdPackages}, 跳过已存在套题=${skippedPackages}`,
  );
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
