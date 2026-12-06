import { describe, expect, it, beforeAll, afterAll, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { eq } from "drizzle-orm";
import * as schema from "../../../db/src/schema";
import { closeTestPGlite, getTestPGlite, createTestUserData } from "./test-setup";

mock.module("bullmq", () => ({ Queue: class {}, Worker: class {} }));
mock.module("ioredis", () => ({ default: class {} }));
mock.module("@labas/env/server", () => ({
  env: {
    DATABASE_URL: "postgres://localhost:5432/test",
    BETTER_AUTH_SECRET: "a".repeat(32),
    BETTER_AUTH_URL: "http://localhost:3000",
    CORS_ORIGIN: "http://localhost:5173",
    API_KEY_ENCRYPTION_KEY: "z".repeat(32),
    REDIS_URL: "redis://localhost:6379",
    SMTP_HOST: "localhost",
    SMTP_USER: "test",
    SMTP_PASS: "test",
    SMTP_FROM: "test@test.com",
    FREE_CREDITS_ENABLED: true,
    FREE_CREDITS_MAX_POOL: 1_000_000,
    DEFAULT_SIGNUP_CREDIT_TOKENS: 50_000,
  },
}));

describe("billing, daily quotas, and redemption codes", () => {
  let billingRouter: any;
  let entitlement: typeof import("../lib/entitlement");
  let testDb: any;
  let adminUser: any;
  let freeUser: any;

  let adminCaller: any;
  let freeCaller: any;
  let publicCaller: any;

  beforeAll(async () => {
    const pg = await getTestPGlite();
    testDb = drizzle(pg, { schema });

    mock.module("@labas/db", () => ({
      __esModule: true,
      ...schema,
      db: testDb,
    }));

    const data = await createTestUserData();
    adminUser = data.user1;
    freeUser = data.user2;

    billingRouter = (await import("../routers/billing")).billingRouter;
    entitlement = await import("../lib/entitlement");

    adminCaller = billingRouter.createCaller({
      session: { user: { id: adminUser.id }, expiresAt: new Date() },
      auth: null,
    });
    freeCaller = billingRouter.createCaller({
      session: { user: { id: freeUser.id }, expiresAt: new Date() },
      auth: null,
    });
    publicCaller = billingRouter.createCaller({
      session: null,
      auth: null,
    });
  });

  afterAll(async () => {
    await closeTestPGlite();
  });

  it("enforces daily 3 practice + 3 AI limits for free users and resets next Beijing day", async () => {
    const day1 = new Date("2026-12-06T04:00:00Z"); // 2026-12-06 12:00 CST
    const day2 = new Date("2026-12-06T16:05:00Z"); // 2026-12-07 00:05 CST

    const initial = await entitlement.getUserEntitlement(freeUser.id, day1);
    expect(initial.isMember).toBe(false);
    expect(initial.practiceLimit).toBe(3);
    expect(initial.practiceRemaining).toBe(3);
    expect(initial.aiLimit).toBe(3);
    expect(initial.aiRemaining).toBe(3);

    // 3 practice calls succeed, 4th blocked
    await entitlement.consumeDailyPracticeQuota(freeUser.id, day1);
    await entitlement.consumeDailyPracticeQuota(freeUser.id, day1);
    await entitlement.consumeDailyPracticeQuota(freeUser.id, day1);
    await expect(
      entitlement.consumeDailyPracticeQuota(freeUser.id, day1),
    ).rejects.toThrow("QUOTA_PRACTICE_EXCEEDED");

    // 3 AI calls succeed, 4th blocked
    for (let i = 0; i < 3; i++) {
      await testDb.transaction(async (tx: any) => {
        await entitlement.consumeDailyAiQuotaInTx(tx, freeUser.id, day1);
      });
    }
    await expect(
      testDb.transaction(async (tx: any) => {
        await entitlement.consumeDailyAiQuotaInTx(tx, freeUser.id, day1);
      }),
    ).rejects.toThrow("QUOTA_AI_EXCEEDED");

    // Next Beijing day resets both counters cleanly
    const nextDayStatus = await entitlement.getUserEntitlement(freeUser.id, day2);
    expect(nextDayStatus.quotaDate).toBe("2026-12-07");
    expect(nextDayStatus.practiceRemaining).toBe(3);
    expect(nextDayStatus.aiRemaining).toBe(3);
    await entitlement.consumeDailyPracticeQuota(freeUser.id, day2);
  });

  it("blocks non-admins from generating codes, redeems code with token bonus, prevents reuse, and stacks duration", async () => {
    await expect(
      freeCaller.adminGenerateCodes({ planCode: "monthly", count: 1 }),
    ).rejects.toThrow("Admin access required");

    const generated = await adminCaller.adminGenerateCodes({
      planCode: "monthly",
      count: 3,
      note: "测试批次",
    });
    expect(generated.codes).toHaveLength(3);

    const [code1, code2, code3] = generated.codes;
    // Revoke code3
    await adminCaller.adminRevokeCode({ id: code3.id });
    await expect(freeCaller.redeemCode({ code: code3.code })).rejects.toThrow(
      "已失效或已作废",
    );

    // Redeem code1 (case-insensitive)
    const afterRedeem1 = await freeCaller.redeemCode({
      code: code1.code.toLowerCase(),
    });
    expect(afterRedeem1.isMember).toBe(true);
    expect(afterRedeem1.planCode).toBe("monthly");
    expect(afterRedeem1.practiceLimit).toBeNull();
    expect(afterRedeem1.aiLimit).toBe(20);

    // Bonus tokens credited
    const [creditRow] = await testDb
      .select()
      .from(schema.userCredit)
      .where(eq(schema.userCredit.userId, freeUser.id));
    expect(creditRow.tokenBalance).toBeGreaterThanOrEqual(300_000);

    // Reusing code1 fails
    await expect(freeCaller.redeemCode({ code: code1.code })).rejects.toThrow(
      "已被使用",
    );

    // Paid member can practice without hitting the 3/day cap
    const now = new Date();
    for (let i = 0; i < 5; i++) {
      await entitlement.consumeDailyPracticeQuota(freeUser.id, now);
    }

    // Redeeming code2 stacks 30 more days onto existing expiry
    const firstEndsAt = new Date(afterRedeem1.endsAt!).getTime();
    const afterRedeem2 = await freeCaller.redeemCode({ code: code2.code });
    const secondEndsAt = new Date(afterRedeem2.endsAt!).getTime();
    expect(secondEndsAt - firstEndsAt).toBeGreaterThanOrEqual(
      29 * 24 * 60 * 60 * 1000,
    );
  });

  it("supports admin manual grant by email and live settings update", async () => {
    const [thirdUser] = await testDb
      .insert(schema.user)
      .values({
        id: "user-3",
        name: "WeChat Buyer",
        email: "buyer@example.com",
      })
      .returning();

    const granted = await adminCaller.adminGrantMembership({
      email: "BUYER@example.com",
      planCode: "half_year",
      note: "微信扫码收款 119 元",
    });
    expect(granted.user.id).toBe(thirdUser.id);
    expect(granted.subscription?.planCode).toBe("half_year");

    const currentOverview = await adminCaller.adminGetOverview();
    await adminCaller.adminUpdateSettings({
      freeDailyPracticeLimit: 5,
      freeDailyAiLimit: 4,
      plans: {
        monthly: currentOverview.settings.plans.monthly,
        half_year: { ...currentOverview.settings.plans.half_year, priceYuan: 99 },
        yearly: currentOverview.settings.plans.yearly,
      },
      authorContact: {
        ...currentOverview.settings.authorContact,
        wechatId: "duncan_dev_888",
        externalShopUrl: "https://example.com/shop",
      },
    });

    const pub = await publicCaller.getPublicInfo();
    expect(pub.freeDailyPracticeLimit).toBe(5);
    expect(pub.freeDailyAiLimit).toBe(4);
    expect(pub.authorContact.wechatId).toBe("duncan_dev_888");
    expect(pub.plans.find((p: any) => p.code === "half_year")?.priceYuan).toBe(99);
  });
});
