import { and, eq, sql } from "drizzle-orm";
import {
  db,
  user,
  platformConfig,
  userSubscription,
  dailyUsageQuota,
  userCredit,
  creditTransaction,
} from "@labas/db";
import { setConfig } from "./credit";
import { throwForbidden } from "./errors";

export type PlanCode = "monthly" | "half_year" | "yearly";

export interface PlanDefinition {
  code: PlanCode;
  name: string;
  badge?: string;
  durationDays: number;
  priceYuan: number;
  dailyAiLimit: number;
  maxQuestionsPerTask: number;
  bonusTokens: number;
  description: string;
}

export interface AuthorContactConfig {
  wechatId: string;
  headline: string;
  description: string;
  wechatPayNote: string;
  externalShopUrl: string;
}

export interface BillingSettings {
  freeDailyPracticeLimit: number;
  freeDailyAiLimit: number;
  plans: Record<PlanCode, PlanDefinition>;
  authorContact: AuthorContactConfig;
}

export const DEFAULT_BILLING_SETTINGS: BillingSettings = {
  freeDailyPracticeLimit: 3,
  freeDailyAiLimit: 3,
  plans: {
    monthly: {
      code: "monthly",
      name: "月度冲刺卡",
      durationDays: 30,
      priceYuan: 39,
      dailyAiLimit: 15,
      maxQuestionsPerTask: 40,
      bonusTokens: 400_000,
      description: "适合考前 1 个月短期冲刺：全站公开题库不限次刷，单次支持最高 40 题整科真题模考。",
    },
    half_year: {
      code: "half_year",
      name: "半年备考卡",
      badge: "最划算 · 主推",
      durationDays: 180,
      priceYuan: 139,
      dailyAiLimit: 35,
      maxQuestionsPerTask: 60,
      bonusTokens: 3_600_000,
      description: "折合约 ¥23.2/月：每日 AI 次数提升至 35 次，单次支持 60 题长卷，月均赠额为月卡 1.5 倍。",
    },
    yearly: {
      code: "yearly",
      name: "年度畅学卡",
      badge: "尊享高配",
      durationDays: 365,
      priceYuan: 219,
      dailyAiLimit: 80,
      maxQuestionsPerTask: 80,
      bonusTokens: 10_000_000,
      description: "折合约 ¥18.0/月：每日 80 次 AI + 单次 80 题多科联考大卷，千万级平台额度全年安心备考。",
    },
  },
  authorContact: {
    wechatId: "",
    headline: "联系作者 · 定制开发与会员服务",
    description:
      "如需人工开通会员、定制外语学习网站、AI 应用接入或个人/企业软件开发，欢迎扫码添加作者微信沟通。",
    wechatPayNote:
      "扫码支付时请务必在备注里写上你的注册邮箱，付款后添加作者微信发送截图，即可为你开通会员或发放兑换码。",
    externalShopUrl: "",
  },
};

export const PLAN_CODES: PlanCode[] = ["monthly", "half_year", "yearly"];

const CONFIG_KEYS = {
  freeDailyPracticeLimit: "billing_free_daily_practice_limit",
  freeDailyAiLimit: "billing_free_daily_ai_limit",
  plansJson: "billing_plans_json",
  authorContactJson: "billing_author_contact_json",
} as const;

type DbExecutor = Pick<typeof db, "select" | "insert" | "update" | "execute">;

/** Returns YYYY-MM-DD in China Standard Time (UTC+8) for daily quota resets. */
export function getBeijingDateKey(now = new Date()): string {
  const shifted = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  return shifted.toISOString().slice(0, 10);
}

function parsePositiveInt(raw: string | null, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

async function readConfigValue(
  executor: DbExecutor,
  key: string,
): Promise<string | null> {
  const [row] = await executor
    .select({ value: platformConfig.value })
    .from(platformConfig)
    .where(eq(platformConfig.key, key))
    .limit(1);
  return row?.value ?? null;
}

export async function getBillingSettings(
  executor: DbExecutor = db,
): Promise<BillingSettings> {
  const [practiceRaw, aiRaw, plansRaw, contactRaw] = await Promise.all([
    readConfigValue(executor, CONFIG_KEYS.freeDailyPracticeLimit),
    readConfigValue(executor, CONFIG_KEYS.freeDailyAiLimit),
    readConfigValue(executor, CONFIG_KEYS.plansJson),
    readConfigValue(executor, CONFIG_KEYS.authorContactJson),
  ]);

  const plans: Record<PlanCode, PlanDefinition> = {
    monthly: { ...DEFAULT_BILLING_SETTINGS.plans.monthly },
    half_year: { ...DEFAULT_BILLING_SETTINGS.plans.half_year },
    yearly: { ...DEFAULT_BILLING_SETTINGS.plans.yearly },
  };

  if (plansRaw) {
    try {
      const parsed = JSON.parse(plansRaw) as Partial<
        Record<PlanCode, Partial<PlanDefinition>>
      >;
      for (const code of PLAN_CODES) {
        const override = parsed[code];
        if (!override) continue;
        plans[code] = {
          ...plans[code],
          ...(typeof override.name === "string" && override.name.trim()
            ? { name: override.name.trim() }
            : {}),
          ...(typeof override.priceYuan === "number" && override.priceYuan >= 0
            ? { priceYuan: override.priceYuan }
            : {}),
          ...(typeof override.durationDays === "number" &&
          override.durationDays >= 1
            ? { durationDays: Math.floor(override.durationDays) }
            : {}),
          ...(typeof override.dailyAiLimit === "number" &&
          override.dailyAiLimit >= 1
            ? { dailyAiLimit: Math.floor(override.dailyAiLimit) }
            : {}),
          ...(typeof override.maxQuestionsPerTask === "number" &&
          override.maxQuestionsPerTask >= 20
            ? { maxQuestionsPerTask: Math.min(120, Math.floor(override.maxQuestionsPerTask)) }
            : {}),
          ...(typeof override.bonusTokens === "number" &&
          override.bonusTokens >= 0
            ? { bonusTokens: Math.floor(override.bonusTokens) }
            : {}),
          ...(typeof override.description === "string"
            ? { description: override.description }
            : {}),
        };
      }
    } catch {
      // Fallback to defaults if stored JSON is corrupted
    }
  }

  let authorContact = { ...DEFAULT_BILLING_SETTINGS.authorContact };
  if (contactRaw) {
    try {
      const parsed = JSON.parse(contactRaw) as Partial<AuthorContactConfig>;
      authorContact = {
        ...authorContact,
        ...(typeof parsed.wechatId === "string"
          ? { wechatId: parsed.wechatId.trim() }
          : {}),
        ...(typeof parsed.headline === "string" && parsed.headline.trim()
          ? { headline: parsed.headline.trim() }
          : {}),
        ...(typeof parsed.description === "string"
          ? { description: parsed.description.trim() }
          : {}),
        ...(typeof parsed.wechatPayNote === "string"
          ? { wechatPayNote: parsed.wechatPayNote.trim() }
          : {}),
        ...(typeof parsed.externalShopUrl === "string"
          ? { externalShopUrl: parsed.externalShopUrl.trim() }
          : {}),
      };
    } catch {
      // Fallback to defaults
    }
  }

  return {
    freeDailyPracticeLimit: parsePositiveInt(
      practiceRaw,
      DEFAULT_BILLING_SETTINGS.freeDailyPracticeLimit,
    ),
    freeDailyAiLimit: parsePositiveInt(
      aiRaw,
      DEFAULT_BILLING_SETTINGS.freeDailyAiLimit,
    ),
    plans,
    authorContact,
  };
}

export async function saveBillingSettings(next: BillingSettings): Promise<void> {
  await Promise.all([
    setConfig(
      CONFIG_KEYS.freeDailyPracticeLimit,
      String(next.freeDailyPracticeLimit),
    ),
    setConfig(CONFIG_KEYS.freeDailyAiLimit, String(next.freeDailyAiLimit)),
    setConfig(CONFIG_KEYS.plansJson, JSON.stringify(next.plans)),
    setConfig(CONFIG_KEYS.authorContactJson, JSON.stringify(next.authorContact)),
  ]);
}

export async function getActiveSubscription(
  executor: DbExecutor,
  userId: string,
  now = new Date(),
) {
  const [sub] = await executor
    .select()
    .from(userSubscription)
    .where(eq(userSubscription.userId, userId))
    .limit(1);

  if (!sub) return null;
  const isActive = sub.status === "active" && sub.endsAt.getTime() > now.getTime();
  return isActive ? sub : null;
}

async function isAdminUser(executor: DbExecutor, userId: string): Promise<boolean> {
  const [row] = await executor
    .select({ role: user.role, suspended: user.suspended })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  return row?.role === "admin" && !row.suspended;
}

export async function getUserEntitlement(userId: string, now = new Date()) {
  const settings = await getBillingSettings();
  const quotaDate = getBeijingDateKey(now);

  const [isAdmin, sub, usageRows] = await Promise.all([
    isAdminUser(db, userId),
    getActiveSubscription(db, userId, now),
    db
      .select()
      .from(dailyUsageQuota)
      .where(
        and(
          eq(dailyUsageQuota.userId, userId),
          eq(dailyUsageQuota.quotaDate, quotaDate),
        ),
      )
      .limit(1),
  ]);

  const usage = usageRows[0];
  const practiceUsed = usage?.practiceUsed ?? 0;
  const aiUsed = usage?.aiUsed ?? 0;

  const isMember = isAdmin || Boolean(sub);
  const planCode =
    !isAdmin && sub && PLAN_CODES.includes(sub.planCode as PlanCode)
      ? (sub.planCode as PlanCode)
      : null;
  const activePlan = planCode ? settings.plans[planCode] : null;

  const practiceLimit = isMember ? null : settings.freeDailyPracticeLimit;
  const practiceRemaining =
    practiceLimit === null ? null : Math.max(0, practiceLimit - practiceUsed);

  const aiLimit = isAdmin ? null : activePlan ? activePlan.dailyAiLimit : settings.freeDailyAiLimit;
  const aiRemaining = aiLimit === null ? null : Math.max(0, aiLimit - aiUsed);
  const aiMaxQuestionsPerTask = isAdmin ? 120 : activePlan ? activePlan.maxQuestionsPerTask : 20;

  return {
    isAdmin,
    isMember,
    planCode,
    planName: isAdmin ? "系统管理员（全站最高权限）" : activePlan?.name ?? null,
    startsAt: sub?.startsAt ?? null,
    endsAt: sub?.endsAt ?? null,
    quotaDate,
    practiceUsed,
    practiceLimit,
    practiceRemaining,
    aiUsed,
    aiLimit,
    aiRemaining,
    aiMaxQuestionsPerTask,
    plans: PLAN_CODES.map((code) => settings.plans[code]),
    authorContact: settings.authorContact,
  };
}

/**
 * Enforces daily practice quota on the server.
 * Paid members enjoy unlimited practice; free users are capped per Beijing day.
 */
export async function consumeDailyPracticeQuota(
  userId: string,
  now = new Date(),
): Promise<void> {
  const settings = await getBillingSettings();
  const quotaDate = getBeijingDateKey(now);

  await db.transaction(async (tx) => {
    if (await isAdminUser(tx, userId)) return;
    const activeSub = await getActiveSubscription(tx, userId, now);
    if (activeSub) return;

    await tx
      .insert(dailyUsageQuota)
      .values({ userId, quotaDate, practiceUsed: 0, aiUsed: 0 })
      .onConflictDoNothing();

    const [row] = await tx
      .select()
      .from(dailyUsageQuota)
      .where(
        and(
          eq(dailyUsageQuota.userId, userId),
          eq(dailyUsageQuota.quotaDate, quotaDate),
        ),
      )
      .for("update");

    const used = row?.practiceUsed ?? 0;
    const limit = settings.freeDailyPracticeLimit;
    if (used >= limit) {
      throwForbidden(
        `[QUOTA_PRACTICE_EXCEEDED] 今日免费刷题次数已用完（${used}/${limit}），开通会员即可不限次畅刷，或明日 0 点后继续练习`,
      );
    }

    await tx
      .update(dailyUsageQuota)
      .set({ practiceUsed: sql`${dailyUsageQuota.practiceUsed} + 1` })
      .where(
        and(
          eq(dailyUsageQuota.userId, userId),
          eq(dailyUsageQuota.quotaDate, quotaDate),
        ),
      );
  });
}

/**
 * Enforces daily platform AI call quota inside an existing DB transaction so
 * failed jobs or balance checks roll back cleanly without wasting a daily count.
 */
export async function consumeDailyAiQuotaInTx(
  tx: DbExecutor,
  userId: string,
  now = new Date(),
): Promise<{ isMember: boolean; aiLimit: number; aiUsedAfter: number }> {
  if (await isAdminUser(tx, userId)) {
    return { isMember: true, aiLimit: 999_999, aiUsedAfter: 0 };
  }
  const settings = await getBillingSettings(tx);
  const quotaDate = getBeijingDateKey(now);
  const activeSub = await getActiveSubscription(tx, userId, now);
  const planCode =
    activeSub && PLAN_CODES.includes(activeSub.planCode as PlanCode)
      ? (activeSub.planCode as PlanCode)
      : null;
  const aiLimit = planCode
    ? settings.plans[planCode].dailyAiLimit
    : settings.freeDailyAiLimit;

  await tx
    .insert(dailyUsageQuota)
    .values({ userId, quotaDate, practiceUsed: 0, aiUsed: 0 })
    .onConflictDoNothing();

  const [row] = await tx
    .select()
    .from(dailyUsageQuota)
    .where(
      and(
        eq(dailyUsageQuota.userId, userId),
        eq(dailyUsageQuota.quotaDate, quotaDate),
      ),
    )
    .for("update");

  const used = row?.aiUsed ?? 0;
  if (used >= aiLimit) {
    const message = activeSub
      ? `[QUOTA_AI_EXCEEDED] 今日会员 AI 使用次数已达上限（${used}/${aiLimit}），明日 0 点自动恢复`
      : `[QUOTA_AI_EXCEEDED] 今日免费 AI 使用次数已用完（${used}/${aiLimit}），开通会员可大幅提升每日 AI 生题与批改次数，或明日 0 点后继续`;
    throwForbidden(message);
  }

  await tx
    .update(dailyUsageQuota)
    .set({ aiUsed: sql`${dailyUsageQuota.aiUsed} + 1` })
    .where(
      and(
        eq(dailyUsageQuota.userId, userId),
        eq(dailyUsageQuota.quotaDate, quotaDate),
      ),
    );

  return { isMember: Boolean(activeSub), aiLimit, aiUsedAfter: used + 1 };
}

export async function grantOrExtendMembershipInTx(
  tx: DbExecutor,
  params: {
    userId: string;
    planCode: PlanCode;
    durationDays: number;
    bonusTokens: number;
    source: "redemption_code" | "admin_grant" | "payment_order";
    note?: string | null;
    now?: Date;
  },
) {
  const now = params.now ?? new Date();
  const durationMs = params.durationDays * 24 * 60 * 60 * 1000;

  const [existing] = await tx
    .select()
    .from(userSubscription)
    .where(eq(userSubscription.userId, params.userId))
    .for("update");

  let subscriptionRow;
  if (existing) {
    const isCurrentlyActive =
      existing.status === "active" && existing.endsAt.getTime() > now.getTime();
    const baseTime = isCurrentlyActive ? existing.endsAt.getTime() : now.getTime();
    const nextStartsAt = isCurrentlyActive ? existing.startsAt : now;
    const nextEndsAt = new Date(baseTime + durationMs);

    const [updated] = await tx
      .update(userSubscription)
      .set({
        planCode: params.planCode,
        status: "active",
        startsAt: nextStartsAt,
        endsAt: nextEndsAt,
        source: params.source,
        note: params.note ?? existing.note,
      })
      .where(eq(userSubscription.id, existing.id))
      .returning();
    subscriptionRow = updated;
  } else {
    const [inserted] = await tx
      .insert(userSubscription)
      .values({
        userId: params.userId,
        planCode: params.planCode,
        status: "active",
        startsAt: now,
        endsAt: new Date(now.getTime() + durationMs),
        source: params.source,
        note: params.note ?? null,
      })
      .returning();
    subscriptionRow = inserted;
  }

  if (params.bonusTokens > 0) {
    await tx
      .insert(userCredit)
      .values({ userId: params.userId, tokenBalance: 0 })
      .onConflictDoNothing();

    await tx
      .update(userCredit)
      .set({
        tokenBalance: sql`${userCredit.tokenBalance} + ${params.bonusTokens}`,
      })
      .where(eq(userCredit.userId, params.userId));

    await tx.insert(creditTransaction).values({
      userId: params.userId,
      amount: params.bonusTokens,
      type: "membership_bonus",
      description: `会员额度发放 (${params.planCode}, ${params.source})`,
    });
  }

  return subscriptionRow;
}
