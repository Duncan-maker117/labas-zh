import { describe, expect, it, beforeAll, afterAll, beforeEach, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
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

/** Stateful Redis emulator supporting ZSET + Hash + TTL semantics for tests. */
function createFakeRedis(getNowMs: () => number) {
  const zsets = new Map<string, Map<string, number>>();
  const hashes = new Map<string, { data: Record<string, string>; expiresAt: number | null }>();

  function getZset(key: string) {
    let z = zsets.get(key);
    if (!z) {
      z = new Map();
      zsets.set(key, z);
    }
    return z;
  }

  return {
    status: "ready",
    zsets,
    hashes,
    async zadd(key: string, score: number | string, member: string) {
      getZset(key).set(member, Number(score));
      return 1;
    },
    async zrem(key: string, ...members: string[]) {
      const z = getZset(key);
      let count = 0;
      for (const m of members) {
        if (z.delete(m)) count++;
      }
      return count;
    },
    async zremrangebyscore(key: string, min: number | string, max: number | string) {
      const z = getZset(key);
      const minVal = min === "-inf" ? -Infinity : Number(min);
      const maxVal = max === "+inf" ? Infinity : Number(max);
      let removed = 0;
      for (const [member, score] of z.entries()) {
        if (score >= minVal && score <= maxVal) {
          z.delete(member);
          removed++;
        }
      }
      return removed;
    },
    async zrevrange(key: string, start: number, stop: number) {
      const z = getZset(key);
      const sorted = Array.from(z.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([member]) => member);
      return sorted.slice(start, stop + 1);
    },
    async zcard(key: string) {
      return getZset(key).size;
    },
    async hset(key: string, data: Record<string, string>) {
      const existing = hashes.get(key);
      hashes.set(key, {
        data: { ...(existing?.data ?? {}), ...data },
        expiresAt: existing?.expiresAt ?? null,
      });
      return Object.keys(data).length;
    },
    async hgetall(key: string) {
      const entry = hashes.get(key);
      if (!entry) return {};
      if (entry.expiresAt !== null && getNowMs() >= entry.expiresAt) {
        hashes.delete(key);
        return {};
      }
      return { ...entry.data };
    },
    async expire(key: string, seconds: number) {
      const entry = hashes.get(key);
      if (!entry) return 0;
      entry.expiresAt = getNowMs() + seconds * 1000;
      return 1;
    },
    async del(...keys: string[]) {
      let count = 0;
      for (const k of keys) {
        if (hashes.delete(k)) count++;
        if (zsets.delete(k)) count++;
      }
      return count;
    },
  };
}

describe("community live map, offline geo-ip, privacy, and study duration", () => {
  let testDb: any;
  let communityRouter: any;
  let communityMod: typeof import("../routers/community");
  let geoIpMod: typeof import("../lib/geo-ip");
  let clientIpMod: typeof import("../lib/client-ip");
  let presenceStoreMod: typeof import("../lib/presence-store");

  let user1: any;
  let user2: any;
  let user3: any;
  let currentNowMs = new Date("2026-12-06T06:00:00Z").getTime(); // 14:00 CST
  let fakeRedis: ReturnType<typeof createFakeRedis>;

  beforeAll(async () => {
    const pg = await getTestPGlite();
    testDb = drizzle(pg, { schema });

    mock.module("@labas/db", () => ({
      __esModule: true,
      ...schema,
      db: testDb,
    }));

    const data = await createTestUserData();
    user1 = data.user1;
    user2 = data.user2;
    const [u3] = await testDb
      .insert(schema.user)
      .values({
        id: "user-3",
        name: "Shenzhen Learner",
        email: "sz@test.com",
      })
      .returning();
    user3 = u3;

    // Make user1 an active member to verify VIP badge exposure
    await testDb.insert(schema.userSubscription).values({
      userId: user1.id,
      planCode: "yearly",
      status: "active",
      endsAt: new Date("2027-12-31T00:00:00Z"),
    });

    geoIpMod = await import("../lib/geo-ip");
    clientIpMod = await import("../lib/client-ip");
    presenceStoreMod = await import("../lib/presence-store");
    communityMod = await import("../routers/community");
    communityRouter = communityMod.communityRouter;
  });

  beforeEach(async () => {
    currentNowMs = new Date("2026-12-06T06:00:00Z").getTime();
    fakeRedis = createFakeRedis(() => currentNowMs);
    presenceStoreMod.setPresenceRedisClientForTest(fakeRedis);
    presenceStoreMod.resetPresenceMemoryStoreForTest();
    await testDb.delete(schema.dailyStudyLog);
    await testDb.delete(schema.userStudyPresencePref);
  });

  afterAll(async () => {
    presenceStoreMod.setPresenceRedisClientForTest(null);
    geoIpMod.closeGeoIpInstance();
    await closeTestPGlite();
  });

  it("extracts client IP and resolves offline domestic/overseas/local-dev locations without leaking raw IP", () => {
    const fakeHonoCtx = {
      req: {
        raw: {
          headers: new Headers({
            "x-forwarded-for": "120.24.78.68, 10.0.0.1",
            "x-real-ip": "192.168.1.2",
          }),
        },
      },
    } as any;
    expect(clientIpMod.getClientIp(fakeHonoCtx)).toBe("120.24.78.68");

    const sz = geoIpMod.resolveGeoFromIp("120.24.78.68");
    expect(sz.countryCode).toBe("CN");
    expect(sz.countryName).toBe("中国");
    expect(sz.city).toContain("深圳");
    expect(sz.isLocalDev).toBe(false);
    expect(JSON.stringify(sz)).not.toContain("120.24.78.68");

    const shV6 = geoIpMod.resolveGeoFromIp("2400:3200::1");
    expect(shV6.countryCode).toBe("CN");
    expect(shV6.isLocalDev).toBe(false);

    const tw = geoIpMod.resolveGeoFromIp("168.95.1.1");
    expect(tw.countryCode).toBe("CN");
    expect(tw.countryName).toBe("中国");
    expect(tw.city).toContain("台湾");

    const hk = geoIpMod.resolveGeoFromIp("202.45.84.58");
    expect(hk.countryCode).toBe("CN");
    expect(hk.city).toContain("香港");

    const london = geoIpMod.resolveGeoFromIp("134.213.29.104");
    expect(london.countryCode).toBe("GB");
    expect(london.countryName).toBe("英国");
    expect(london.city).toBe("伦敦");

    for (const localIp of [undefined, "", "127.0.0.1", "::1", "::ffff:127.0.0.1", "192.168.1.8", "10.12.0.4"]) {
      const local = geoIpMod.resolveGeoFromIp(localIp);
      expect(local.isLocalDev).toBe(true);
      expect(local.city).toBe("本地开发环境");
      expect(local.countryCode).toBe("LOCAL");
      expect(local.lat).toBeNull();
      expect(local.lng).toBeNull();
    }
  });

  it("aggregates same-city learners via Redis ZSET+Hash, expires after 90s, and strips raw IPs", async () => {
    const t0 = new Date(currentNowMs);

    // User 1 & User 3 manually set Shenzhen; User 2 manually sets London
    await testDb.insert(schema.userStudyPresencePref).values([
      {
        userId: user1.id,
        preferredCity: "深圳市",
        preferredProvince: "广东省",
        preferredCountryCode: "CN",
        preferredCountryName: "中国",
      },
      {
        userId: user3.id,
        preferredCity: "深圳市",
        preferredProvince: "广东省",
        preferredCountryCode: "CN",
        preferredCountryName: "中国",
      },
      {
        userId: user2.id,
        preferredCity: "伦敦",
        preferredProvince: "英国",
        preferredCountryCode: "GB",
        preferredCountryName: "英国",
      },
    ]);

    await communityMod.recordStudyHeartbeat({
      userId: user1.id,
      ip: "120.24.78.68",
      examTypeId: "IELTS",
      sectionTypeId: "READING",
      progressSummary: "第 5/20 题",
      isStudying: true,
      now: t0,
    });

    await communityMod.recordStudyHeartbeat({
      userId: user3.id,
      ip: "119.147.15.1",
      examTypeId: "TOEFL",
      sectionTypeId: "WRITING",
      isStudying: true,
      now: t0,
    });

    await communityMod.recordStudyHeartbeat({
      userId: user2.id,
      ip: "134.213.29.104",
      examTypeId: "JLPT",
      sectionTypeId: "LISTENING",
      isStudying: true,
      now: t0,
    });

    // Verify Redis structures directly
    expect(await fakeRedis.zcard(presenceStoreMod.ONLINE_ZSET_KEY)).toBe(3);
    const storedHash = await fakeRedis.hgetall(`${presenceStoreMod.ONLINE_USER_KEY_PREFIX}${user1.id}`);
    expect(JSON.stringify(storedHash)).not.toContain("120.24.78.68");
    expect(storedHash.isMember).toBe("1");

    const mapData = await communityMod.buildLiveCommunityMapData({
      viewerUserId: user1.id,
      viewerIp: "120.24.78.68",
      now: t0,
    });

    expect(mapData.engine).toBe("redis");
    expect(mapData.onlineCount).toBe(3);
    expect(mapData.todayActiveCount).toBe(3);
    expect(mapData.learners).toHaveLength(3);

    // Ensure no raw IPs appear anywhere in returned payload
    const serialized = JSON.stringify(mapData);
    expect(serialized).not.toContain("120.24.78.68");
    expect(serialized).not.toContain("119.147.15.1");
    expect(serialized).not.toContain("134.213.29.104");

    // Check Shenzhen cluster aggregation
    const szCluster = mapData.cityClusters.find((c) => c.city.includes("深圳"));
    expect(szCluster).toBeDefined();
    expect(szCluster!.onlineCount).toBe(2);
    expect(szCluster!.todayCount).toBe(2);
    expect(szCluster!.sampleAvatars).toHaveLength(2);

    // Advance clock by 91 seconds without heartbeats -> onlineCount drops to 0, todayActiveCount remains 3
    currentNowMs += 91_000;
    const afterExpire = await communityMod.buildLiveCommunityMapData({
      viewerUserId: user1.id,
      now: new Date(currentNowMs),
    });

    expect(afterExpire.onlineCount).toBe(0);
    expect(afterExpire.todayActiveCount).toBe(3);
    expect(afterExpire.learners.every((l) => !l.isOnline)).toBe(true);
  });

  it("caps single heartbeat duration at 60s and pauses when not studying", async () => {
    const start = currentNowMs;

    // Initial heartbeat while browsing (not studying)
    const r1 = await communityMod.recordStudyHeartbeat({
      userId: user2.id,
      ip: "127.0.0.1",
      isStudying: false,
      now: new Date(start),
    });
    expect(r1.activeSeconds).toBe(0);

    // 10 minutes later still not studying -> still 0s, but clock advances
    const tBrowse = start + 600_000;
    const r2 = await communityMod.recordStudyHeartbeat({
      userId: user2.id,
      ip: "127.0.0.1",
      isStudying: false,
      now: new Date(tBrowse),
    });
    expect(r2.activeSeconds).toBe(0);

    // 35 seconds later while studying -> +35s
    const tStudy1 = tBrowse + 35_000;
    const r3 = await communityMod.recordStudyHeartbeat({
      userId: user2.id,
      ip: "127.0.0.1",
      examTypeId: "IELTS",
      isStudying: true,
      now: new Date(tStudy1),
    });
    expect(r3.activeSeconds).toBe(35);

    // Sub-second duplicate heartbeat -> 0 added
    const rDup = await communityMod.recordStudyHeartbeat({
      userId: user2.id,
      ip: "127.0.0.1",
      examTypeId: "IELTS",
      isStudying: true,
      now: new Date(tStudy1 + 300),
    });
    expect(rDup.activeSeconds).toBe(35);

    // 5 minutes idle gap while studying -> capped at +60s (total 95s -> 1 min)
    const tStudy2 = tStudy1 + 300_000;
    const r4 = await communityMod.recordStudyHeartbeat({
      userId: user2.id,
      ip: "127.0.0.1",
      examTypeId: "IELTS",
      isStudying: true,
      now: new Date(tStudy2),
    });
    expect(r4.activeSeconds).toBe(95);
    expect(r4.todayMinutes).toBe(1);

    // Another 35 seconds -> 130s -> 2 mins
    const r5 = await communityMod.recordStudyHeartbeat({
      userId: user2.id,
      ip: "127.0.0.1",
      examTypeId: "IELTS",
      isStudying: true,
      now: new Date(tStudy2 + 35_000),
    });
    expect(r5.activeSeconds).toBe(130);
    expect(r5.todayMinutes).toBe(2);
  });

  it("enforces privacy toggle immediately and blocks unauthenticated map queries", async () => {
    const u1Caller = communityRouter.createCaller({
      session: { user: { id: user1.id }, expiresAt: new Date() },
      auth: null,
      ip: "120.24.78.68",
    });
    const u2Caller = communityRouter.createCaller({
      session: { user: { id: user2.id }, expiresAt: new Date() },
      auth: null,
      ip: "114.114.114.114",
    });
    const guestCaller = communityRouter.createCaller({
      session: null,
      auth: null,
      ip: "114.114.114.114",
    });

    await expect(guestCaller.getLiveMap()).rejects.toThrow("Authentication required");
    await expect(
      guestCaller.heartbeat({ isStudying: true }),
    ).rejects.toThrow("Authentication required");

    await u1Caller.updateLocation({ mode: "manual", city: "深圳市", region: "广东省" });
    await u2Caller.updateLocation({ mode: "manual", city: "南京市", region: "江苏省" });
    await u1Caller.heartbeat({ examTypeId: "IELTS", isStudying: true });
    await u2Caller.heartbeat({ examTypeId: "JLPT", isStudying: true });

    let live = await u1Caller.getLiveMap();
    expect(live.onlineCount).toBe(2);
    expect(live.learners.map((l: any) => l.userId)).toContain(user2.id);

    // Public summary exposes counts only, never user names or IDs
    const summary = await guestCaller.getPublicSummary();
    expect(summary.onlineCount).toBe(2);
    expect(JSON.stringify(summary)).not.toContain(user1.name);
    expect(JSON.stringify(summary)).not.toContain("120.24.78.68");

    // User 2 turns on stealth mode (hidden from map, anonymous count kept)
    await u2Caller.updatePrivacy({ showOnStudyMap: false, countInAnonymousTotal: true });

    live = await u1Caller.getLiveMap();
    expect(live.learners.map((l: any) => l.userId)).not.toContain(user2.id);
    expect(live.cityClusters.some((c: any) => c.city.includes("南京"))).toBe(false);
    expect(live.publicOnlineCount).toBe(1);

    // User 2 heartbeats while stealth -> remains hidden from public list, still accrues own log
    await u2Caller.heartbeat({ examTypeId: "JLPT", isStudying: true });
    live = await u1Caller.getLiveMap();
    expect(live.learners.map((l: any) => l.userId)).not.toContain(user2.id);
    expect(live.onlineCount).toBe(2); // 1 public + 1 anonymous hidden

    // Turn off anonymous total as well
    await u2Caller.updatePrivacy({ showOnStudyMap: false, countInAnonymousTotal: false });
    await u2Caller.heartbeat({ examTypeId: "JLPT", isStudying: true });
    live = await u1Caller.getLiveMap();
    expect(live.onlineCount).toBe(1);
  });

  it("resets daily study minutes at Beijing midnight, defaults to unset city without IP guessing, and falls back when Redis is absent", async () => {
    // 2026-12-06 23:58:00 CST (15:58:00Z)
    const beforeMidnight = new Date("2026-12-06T15:58:00Z");
    await communityMod.recordStudyHeartbeat({
      userId: user1.id,
      ip: "120.24.78.68",
      examTypeId: "IELTS",
      isStudying: true,
      now: beforeMidnight,
    });
    const sameDayNext = await communityMod.recordStudyHeartbeat({
      userId: user1.id,
      ip: "120.24.78.68",
      examTypeId: "IELTS",
      isStudying: true,
      now: new Date(beforeMidnight.getTime() + 45_000),
    });
    expect(sameDayNext.activeSeconds).toBe(45);

    // 2026-12-07 00:05:00 CST (16:05:00Z) -> new Beijing study date starts cleanly at 0s and stays unset
    const afterMidnight = new Date("2026-12-06T16:05:00Z");
    const nextDayLog = await communityMod.recordStudyHeartbeat({
      userId: user1.id,
      ip: "120.24.78.68",
      examTypeId: "TOEFL",
      isStudying: true,
      now: afterMidnight,
    });
    expect(nextDayLog.activeSeconds).toBe(0);
    expect(nextDayLog.city).toBe("未设置城市");
    expect(nextDayLog.locationSource).toBe("unset");

    // Second user without manual location also shows 未设置城市
    await communityMod.recordStudyHeartbeat({
      userId: user2.id,
      ip: "114.114.114.114",
      examTypeId: "HSK",
      isStudying: true,
      now: afterMidnight,
    });
    const mapData = await communityMod.buildLiveCommunityMapData({
      viewerUserId: user1.id,
      now: afterMidnight,
    });
    const unsetCluster = mapData.cityClusters.find((c) => c.city === "未设置城市");
    expect(unsetCluster).toBeDefined();
    expect(unsetCluster!.lat).toBeNull();
    expect(unsetCluster!.lng).toBeNull();
    expect(unsetCluster!.onlineCount).toBe(2);

    // Simulate Redis absent -> cleanly degrades to memory_fallback
    presenceStoreMod.setPresenceRedisClientForTest(null);
    presenceStoreMod.resetPresenceMemoryStoreForTest();
    const fallbackHb = await communityMod.recordStudyHeartbeat({
      userId: user3.id,
      ip: "223.5.5.5",
      examTypeId: "JLPT",
      isStudying: true,
      now: afterMidnight,
    });
    expect(fallbackHb.engine).toBe("memory_fallback");
    const fallbackSnap = await presenceStoreMod.readPresenceSnapshot(afterMidnight.getTime());
    expect(fallbackSnap.engine).toBe("memory_fallback");
    expect(fallbackSnap.publicOnlineUsers.some((u) => u.userId === user3.id)).toBe(true);
  });

  it("supports preset pick and custom manual city input for Jiangxi and clearing back to unset", async () => {
    const u1Caller = communityRouter.createCaller({
      session: { user: { id: user1.id }, expiresAt: new Date() },
      auth: null,
      ip: "127.0.0.1",
    });

    // Rejects unknown city without valid region
    await expect(
      u1Caller.updateLocation({ mode: "manual", city: "不存在的城市XYZ" }),
    ).rejects.toThrow("Please select a valid region or enter a city name");

    // Quick pick Jiangxi Nanchang
    const res = await u1Caller.updateLocation({ mode: "manual", city: "南昌市", region: "江西省" });
    expect(res.city).toBe("南昌市");
    expect(res.province).toBe("江西省");

    let live = await u1Caller.getLiveMap();
    const ncCluster = live.cityClusters.find((c: any) => c.city === "南昌市");
    expect(ncCluster).toBeDefined();
    expect(ncCluster!.lat).toBeCloseTo(28.68, 1);
    expect(ncCluster!.lng).toBeCloseTo(115.86, 1);
    expect(live.myStatus?.locationSource).toBe("manual");

    // Custom manual city under Jiangxi (e.g. county/town)
    const customRes = await u1Caller.updateLocation({
      mode: "manual",
      region: "江西省",
      city: "婺源县",
    });
    expect(customRes.city).toBe("婺源县");
    expect(customRes.province).toBe("江西省");
    live = await u1Caller.getLiveMap();
    const customCluster = live.cityClusters.find((c: any) => c.city === "婺源县");
    expect(customCluster).toBeDefined();
    expect(customCluster!.lat).toBeCloseTo(28.68, 1);
    expect(customCluster!.lng).toBeCloseTo(115.86, 1);

    // Verify all 11 Jiangxi prefecture-level cities are available
    const options = await u1Caller.getLocationOptions();
    const jxGroup = options.groups.find((g: any) => g.group === "江西省");
    expect(jxGroup).toBeDefined();
    expect(jxGroup.items).toHaveLength(11);

    // Clear location -> back to unset
    const cleared = await u1Caller.updateLocation({ mode: "clear" });
    expect(cleared.locationSource).toBe("unset");
    expect(cleared.city).toBe("未设置城市");
  });
});
