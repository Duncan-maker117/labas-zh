import { randomBytes } from "node:crypto";
import { z } from "zod";
import { and, desc, eq, gt, sql } from "drizzle-orm";
import {
  db,
  user,
  userSubscription,
  redemptionCode,
  adminAuditLog,
} from "@labas/db";
import {
  router,
  publicProcedure,
  protectedProcedure,
  adminProcedure,
} from "../index";
import {
  PLAN_CODES,
  getBillingSettings,
  saveBillingSettings,
  getUserEntitlement,
  grantOrExtendMembershipInTx,
  type PlanCode,
} from "../lib/entitlement";
import { throwBadRequest, throwNotFound } from "../lib/errors";

const planCodeSchema = z.enum(["monthly", "half_year", "yearly"]);

const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

function randomSegment(length: number): string {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += CODE_ALPHABET[bytes[i]! % CODE_ALPHABET.length];
  }
  return out;
}

function generateRedemptionCodeString(planCode: PlanCode): string {
  const prefix =
    planCode === "monthly" ? "M30" : planCode === "half_year" ? "H180" : "Y365";
  return `DUNCAN-${prefix}-${randomSegment(4)}-${randomSegment(4)}`;
}

export const billingRouter = router({
  getPublicInfo: publicProcedure.query(async () => {
    const settings = await getBillingSettings();
    return {
      freeDailyPracticeLimit: settings.freeDailyPracticeLimit,
      freeDailyAiLimit: settings.freeDailyAiLimit,
      plans: PLAN_CODES.map((code) => settings.plans[code]),
      authorContact: settings.authorContact,
    };
  }),

  getStatus: protectedProcedure.query(async ({ ctx }) => {
    return getUserEntitlement(ctx.session.user.id);
  }),

  redeemCode: protectedProcedure
    .input(z.object({ code: z.string().trim().min(4).max(64) }))
    .mutation(async ({ ctx, input }) => {
      const normalized = input.code.trim().toUpperCase();
      const now = new Date();

      await db.transaction(async (tx) => {
        const [record] = await tx
          .select()
          .from(redemptionCode)
          .where(eq(redemptionCode.code, normalized))
          .for("update");

        if (!record) {
          throwBadRequest("兑换码无效，请核对后重试");
        }
        if (record.status === "redeemed") {
          throwBadRequest("该兑换码已被使用");
        }
        if (record.status !== "unused") {
          throwBadRequest("该兑换码已失效或已作废");
        }
        if (record.expiresAt && record.expiresAt.getTime() <= now.getTime()) {
          throwBadRequest("该兑换码已过期");
        }

        await tx
          .update(redemptionCode)
          .set({
            status: "redeemed",
            redeemedByUserId: ctx.session.user.id,
            redeemedAt: now,
          })
          .where(eq(redemptionCode.id, record.id));

        const planCode = PLAN_CODES.includes(record.planCode as PlanCode)
          ? (record.planCode as PlanCode)
          : "monthly";

        await grantOrExtendMembershipInTx(tx, {
          userId: ctx.session.user.id,
          planCode,
          durationDays: record.durationDays,
          bonusTokens: record.bonusTokens,
          source: "redemption_code",
          note: `兑换码激活: ${record.code}`,
          now,
        });
      });

      return getUserEntitlement(ctx.session.user.id);
    }),

  // ── Admin Membership & Code Management ───────────────────

  adminGetOverview: adminProcedure.query(async () => {
    const now = new Date();
    const [settings, activeMembersRow, codeStatsRows, recentCodes, recentMembers] =
      await Promise.all([
        getBillingSettings(),
        db
          .select({ count: sql<number>`count(*)::int` })
          .from(userSubscription)
          .where(
            and(
              eq(userSubscription.status, "active"),
              gt(userSubscription.endsAt, now),
            ),
          ),
        db
          .select({
            status: redemptionCode.status,
            count: sql<number>`count(*)::int`,
          })
          .from(redemptionCode)
          .groupBy(redemptionCode.status),
        db
          .select({
            id: redemptionCode.id,
            code: redemptionCode.code,
            planCode: redemptionCode.planCode,
            durationDays: redemptionCode.durationDays,
            bonusTokens: redemptionCode.bonusTokens,
            status: redemptionCode.status,
            note: redemptionCode.note,
            createdAt: redemptionCode.createdAt,
            redeemedAt: redemptionCode.redeemedAt,
            expiresAt: redemptionCode.expiresAt,
            redeemedByEmail: user.email,
            redeemedByName: user.name,
          })
          .from(redemptionCode)
          .leftJoin(user, eq(redemptionCode.redeemedByUserId, user.id))
          .orderBy(desc(redemptionCode.createdAt))
          .limit(50),
        db
          .select({
            id: userSubscription.id,
            userId: userSubscription.userId,
            planCode: userSubscription.planCode,
            status: userSubscription.status,
            startsAt: userSubscription.startsAt,
            endsAt: userSubscription.endsAt,
            source: userSubscription.source,
            note: userSubscription.note,
            updatedAt: userSubscription.updatedAt,
            userName: user.name,
            userEmail: user.email,
          })
          .from(userSubscription)
          .innerJoin(user, eq(userSubscription.userId, user.id))
          .orderBy(desc(userSubscription.updatedAt))
          .limit(30),
      ]);

    const codeStats = { unused: 0, redeemed: 0, revoked: 0 };
    for (const row of codeStatsRows) {
      if (row.status === "unused") codeStats.unused = Number(row.count);
      if (row.status === "redeemed") codeStats.redeemed = Number(row.count);
      if (row.status === "revoked") codeStats.revoked = Number(row.count);
    }

    return {
      settings,
      activeMembersCount: Number(activeMembersRow[0]?.count ?? 0),
      codeStats,
      recentCodes,
      recentMembers,
    };
  }),

  adminUpdateSettings: adminProcedure
    .input(
      z.object({
        freeDailyPracticeLimit: z.number().int().min(0).max(500),
        freeDailyAiLimit: z.number().int().min(0).max(500),
        plans: z.object({
          monthly: z.object({
            name: z.string().min(1).max(40),
            priceYuan: z.number().min(0).max(99999),
            durationDays: z.number().int().min(1).max(3650),
            dailyAiLimit: z.number().int().min(1).max(1000),
            maxQuestionsPerTask: z.number().int().min(20).max(120).optional(),
            bonusTokens: z.number().int().min(0).max(50_000_000),
            description: z.string().max(200),
          }),
          half_year: z.object({
            name: z.string().min(1).max(40),
            priceYuan: z.number().min(0).max(99999),
            durationDays: z.number().int().min(1).max(3650),
            dailyAiLimit: z.number().int().min(1).max(1000),
            maxQuestionsPerTask: z.number().int().min(20).max(120).optional(),
            bonusTokens: z.number().int().min(0).max(50_000_000),
            description: z.string().max(200),
          }),
          yearly: z.object({
            name: z.string().min(1).max(40),
            priceYuan: z.number().min(0).max(99999),
            durationDays: z.number().int().min(1).max(3650),
            dailyAiLimit: z.number().int().min(1).max(1000),
            maxQuestionsPerTask: z.number().int().min(20).max(120).optional(),
            bonusTokens: z.number().int().min(0).max(50_000_000),
            description: z.string().max(200),
          }),
        }),
        authorContact: z.object({
          wechatId: z.string().max(64),
          headline: z.string().min(1).max(80),
          description: z.string().max(400),
          wechatPayNote: z.string().max(400),
          externalShopUrl: z.string().max(300),
        }),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const current = await getBillingSettings();
      const next = {
        freeDailyPracticeLimit: input.freeDailyPracticeLimit,
        freeDailyAiLimit: input.freeDailyAiLimit,
        plans: {
          monthly: { ...current.plans.monthly, ...input.plans.monthly, code: "monthly" as const },
          half_year: { ...current.plans.half_year, ...input.plans.half_year, code: "half_year" as const },
          yearly: { ...current.plans.yearly, ...input.plans.yearly, code: "yearly" as const },
        },
        authorContact: input.authorContact,
      };

      await saveBillingSettings(next);

      await db.insert(adminAuditLog).values({
        adminUserId: ctx.adminUser.id,
        action: "update_billing_settings",
        details: {
          freeDailyPracticeLimit: next.freeDailyPracticeLimit,
          freeDailyAiLimit: next.freeDailyAiLimit,
        },
      });

      return next;
    }),

  adminGenerateCodes: adminProcedure
    .input(
      z.object({
        planCode: planCodeSchema,
        count: z.number().int().min(1).max(100).default(1),
        note: z.string().trim().max(200).optional(),
        expiresInDays: z.number().int().min(1).max(1095).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const settings = await getBillingSettings();
      const plan = settings.plans[input.planCode];
      const expiresAt = input.expiresInDays
        ? new Date(Date.now() + input.expiresInDays * 24 * 60 * 60 * 1000)
        : null;

      const values = Array.from({ length: input.count }, () => ({
        code: generateRedemptionCodeString(input.planCode),
        planCode: input.planCode,
        durationDays: plan.durationDays,
        bonusTokens: plan.bonusTokens,
        status: "unused",
        createdByUserId: ctx.adminUser.id,
        expiresAt,
        note: input.note || null,
      }));

      const inserted = await db
        .insert(redemptionCode)
        .values(values)
        .returning({
          id: redemptionCode.id,
          code: redemptionCode.code,
          planCode: redemptionCode.planCode,
          durationDays: redemptionCode.durationDays,
          bonusTokens: redemptionCode.bonusTokens,
        });

      await db.insert(adminAuditLog).values({
        adminUserId: ctx.adminUser.id,
        action: "generate_redemption_codes",
        details: {
          planCode: input.planCode,
          count: inserted.length,
          note: input.note ?? null,
        },
      });

      return { codes: inserted };
    }),

  adminRevokeCode: adminProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const [existing] = await db
        .select()
        .from(redemptionCode)
        .where(eq(redemptionCode.id, input.id))
        .limit(1);

      if (!existing) throwNotFound("Redemption code");
      if (existing.status !== "unused") {
        throwBadRequest("只能作废尚未使用的兑换码");
      }

      await db
        .update(redemptionCode)
        .set({ status: "revoked" })
        .where(eq(redemptionCode.id, input.id));

      await db.insert(adminAuditLog).values({
        adminUserId: ctx.adminUser.id,
        action: "revoke_redemption_code",
        details: { code: existing.code },
      });

      return { success: true };
    }),

  adminGrantMembership: adminProcedure
    .input(
      z.object({
        email: z.string().trim().email(),
        planCode: planCodeSchema,
        durationDays: z.number().int().min(1).max(3650).optional(),
        bonusTokens: z.number().int().min(0).max(50_000_000).optional(),
        note: z.string().trim().max(200).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [targetUser] = await db
        .select({ id: user.id, name: user.name, email: user.email })
        .from(user)
        .where(sql`LOWER(${user.email}) = LOWER(${input.email})`)
        .limit(1);

      if (!targetUser) {
        throwNotFound("User");
      }

      const settings = await getBillingSettings();
      const plan = settings.plans[input.planCode];
      const durationDays = input.durationDays ?? plan.durationDays;
      const bonusTokens = input.bonusTokens ?? plan.bonusTokens;

      const subscription = await db.transaction(async (tx) => {
        return grantOrExtendMembershipInTx(tx, {
          userId: targetUser.id,
          planCode: input.planCode,
          durationDays,
          bonusTokens,
          source: "admin_grant",
          note: input.note || `管理员手动开通 (${plan.name})`,
        });
      });

      await db.insert(adminAuditLog).values({
        adminUserId: ctx.adminUser.id,
        action: "grant_membership",
        targetUserId: targetUser.id,
        details: {
          email: targetUser.email,
          planCode: input.planCode,
          durationDays,
          bonusTokens,
          note: input.note ?? null,
        },
      });

      return {
        user: targetUser,
        subscription,
      };
    }),
});
