import IORedis from "ioredis";
import { env } from "@labas/env/server";
import { logger } from "../logger";

export const PRESENCE_TTL_SECONDS = 90;
export const PRESENCE_TTL_MS = PRESENCE_TTL_SECONDS * 1000;

export const ONLINE_ZSET_KEY = "study:online:zset";
export const HIDDEN_ZSET_KEY = "study:online:hidden:zset";
export const ONLINE_USER_KEY_PREFIX = "study:online:user:";

export interface OnlineLearnerRecord {
  userId: string;
  name: string;
  image: string | null;
  isMember: boolean;
  countryCode: string;
  countryName: string;
  province: string;
  city: string;
  lat: number | null;
  lng: number | null;
  isLocalDev: boolean;
  examTypeId: string | null;
  sectionTypeId: string | null;
  activityLabel: string;
  progressSummary: string | null;
  todayMinutes: number;
  updatedAt: number;
}

export interface PresenceSnapshot {
  publicOnlineUsers: OnlineLearnerRecord[];
  publicOnlineCount: number;
  hiddenOnlineCount: number;
  totalOnlineCount: number;
  engine: "redis" | "memory_fallback";
}

export interface RedisLike {
  status?: string;
  connect?: () => Promise<void>;
  zadd: (key: string, score: number | string, member: string) => Promise<unknown>;
  zrem: (key: string, ...members: string[]) => Promise<unknown>;
  zremrangebyscore: (key: string, min: number | string, max: number | string) => Promise<unknown>;
  zrevrange: (key: string, start: number, stop: number) => Promise<string[]>;
  zcard: (key: string) => Promise<number>;
  hset: (key: string, data: Record<string, string>) => Promise<unknown>;
  hgetall: (key: string) => Promise<Record<string, string>>;
  expire: (key: string, seconds: number) => Promise<unknown>;
  del: (...keys: string[]) => Promise<unknown>;
}

let customRedisClient: RedisLike | null = null;
let sharedRedisClient: IORedis | null = null;
let lastRedisFailureAt = 0;
let loggedFallbackWarn = false;

const REDIS_RETRY_COOLDOWN_MS = 30_000;

// In-memory fallback used only when Redis is unreachable in local dev or unmocked tests.
const memPublicZset = new Map<string, number>();
const memHiddenZset = new Map<string, number>();
const memUsers = new Map<string, { record: OnlineLearnerRecord; expiresAt: number }>();

export function setPresenceRedisClientForTest(client: RedisLike | null): void {
  customRedisClient = client;
  lastRedisFailureAt = 0;
}

export function resetPresenceMemoryStoreForTest(): void {
  memPublicZset.clear();
  memHiddenZset.clear();
  memUsers.clear();
}

function getRedisClient(): RedisLike | null {
  if (customRedisClient) return customRedisClient;

  const now = Date.now();
  if (lastRedisFailureAt > 0 && now - lastRedisFailureAt < REDIS_RETRY_COOLDOWN_MS) {
    return null;
  }

  if (!sharedRedisClient) {
    try {
      sharedRedisClient = new IORedis(env.REDIS_URL, {
        lazyConnect: true,
        connectTimeout: 800,
        maxRetriesPerRequest: 1,
        enableOfflineQueue: false,
        retryStrategy: () => null,
      });
      sharedRedisClient.on("error", () => {
        // Handled cleanly via fallback path
      });
    } catch {
      lastRedisFailureAt = now;
      return null;
    }
  }

  return sharedRedisClient as unknown as RedisLike;
}

async function ensureConnected(client: RedisLike): Promise<boolean> {
  if (customRedisClient) return true;
  if (client.status === "ready") return true;
  if (client.status === "connecting" || client.status === "reconnecting") {
    return false;
  }
  try {
    if (typeof client.connect === "function") {
      await client.connect();
    }
    return client.status === "ready" || client.status === undefined;
  } catch {
    return false;
  }
}

function markRedisUnavailable(err: unknown): void {
  lastRedisFailureAt = Date.now();
  if (!loggedFallbackWarn) {
    loggedFallbackWarn = true;
    logger.warn("[PRESENCE] Redis unavailable, falling back to in-memory presence store", {
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

function serializeHash(record: OnlineLearnerRecord): Record<string, string> {
  return {
    userId: record.userId,
    name: record.name,
    image: record.image ?? "",
    isMember: record.isMember ? "1" : "0",
    countryCode: record.countryCode,
    countryName: record.countryName,
    province: record.province,
    city: record.city,
    lat: record.lat === null ? "" : String(record.lat),
    lng: record.lng === null ? "" : String(record.lng),
    isLocalDev: record.isLocalDev ? "1" : "0",
    examTypeId: record.examTypeId ?? "",
    sectionTypeId: record.sectionTypeId ?? "",
    activityLabel: record.activityLabel,
    progressSummary: record.progressSummary ?? "",
    todayMinutes: String(record.todayMinutes),
    updatedAt: String(record.updatedAt),
  };
}

function parseHash(raw: Record<string, string> | null | undefined): OnlineLearnerRecord | null {
  if (!raw || !raw.userId || !raw.name) return null;
  const rawLat = raw.lat ? Number.parseFloat(raw.lat) : Number.NaN;
  const rawLng = raw.lng ? Number.parseFloat(raw.lng) : Number.NaN;
  const lat = Number.isFinite(rawLat) ? rawLat : null;
  const lng = Number.isFinite(rawLng) ? rawLng : null;
  const todayMinutes = Number.parseInt(raw.todayMinutes ?? "0", 10);
  const updatedAt = Number.parseInt(raw.updatedAt ?? "0", 10);
  return {
    userId: raw.userId,
    name: raw.name,
    image: raw.image || null,
    isMember: raw.isMember === "1",
    countryCode: raw.countryCode || "UNKNOWN",
    countryName: raw.countryName || "其他地区",
    province: raw.province || "",
    city: raw.city || "其他地区",
    lat,
    lng,
    isLocalDev: raw.isLocalDev === "1",
    examTypeId: raw.examTypeId || null,
    sectionTypeId: raw.sectionTypeId || null,
    activityLabel: raw.activityLabel || "在线学习",
    progressSummary: raw.progressSummary || null,
    todayMinutes: Number.isFinite(todayMinutes) ? todayMinutes : 0,
    updatedAt: Number.isFinite(updatedAt) ? updatedAt : Date.now(),
  };
}

function userKey(userId: string): string {
  return `${ONLINE_USER_KEY_PREFIX}${userId}`;
}

export async function upsertPresence(params: {
  record: OnlineLearnerRecord;
  showOnStudyMap: boolean;
  countInAnonymousTotal: boolean;
  nowMs?: number;
}): Promise<"redis" | "memory_fallback"> {
  const nowMs = params.nowMs ?? Date.now();
  const cutoff = nowMs - PRESENCE_TTL_MS;
  const redis = getRedisClient();

  if (redis && (await ensureConnected(redis))) {
    try {
      await redis.zremrangebyscore(ONLINE_ZSET_KEY, "-inf", cutoff);
      await redis.zremrangebyscore(HIDDEN_ZSET_KEY, "-inf", cutoff);

      if (params.showOnStudyMap) {
        await redis.zrem(HIDDEN_ZSET_KEY, params.record.userId);
        await redis.zadd(ONLINE_ZSET_KEY, nowMs, params.record.userId);
        await redis.hset(userKey(params.record.userId), serializeHash(params.record));
        await redis.expire(userKey(params.record.userId), PRESENCE_TTL_SECONDS);
      } else {
        await redis.zrem(ONLINE_ZSET_KEY, params.record.userId);
        await redis.del(userKey(params.record.userId));
        if (params.countInAnonymousTotal) {
          await redis.zadd(HIDDEN_ZSET_KEY, nowMs, params.record.userId);
        } else {
          await redis.zrem(HIDDEN_ZSET_KEY, params.record.userId);
        }
      }
      return "redis";
    } catch (err) {
      markRedisUnavailable(err);
    }
  }

  pruneMemoryStore(nowMs);
  if (params.showOnStudyMap) {
    memHiddenZset.delete(params.record.userId);
    memPublicZset.set(params.record.userId, nowMs);
    memUsers.set(params.record.userId, {
      record: params.record,
      expiresAt: nowMs + PRESENCE_TTL_MS,
    });
  } else {
    memPublicZset.delete(params.record.userId);
    memUsers.delete(params.record.userId);
    if (params.countInAnonymousTotal) {
      memHiddenZset.set(params.record.userId, nowMs);
    } else {
      memHiddenZset.delete(params.record.userId);
    }
  }
  return "memory_fallback";
}

export async function removePublicPresence(params: {
  userId: string;
  countInAnonymousTotal?: boolean;
  nowMs?: number;
}): Promise<void> {
  const nowMs = params.nowMs ?? Date.now();
  const redis = getRedisClient();

  if (redis && (await ensureConnected(redis))) {
    try {
      await redis.zrem(ONLINE_ZSET_KEY, params.userId);
      await redis.del(userKey(params.userId));
      if (params.countInAnonymousTotal === false) {
        await redis.zrem(HIDDEN_ZSET_KEY, params.userId);
      }
      return;
    } catch (err) {
      markRedisUnavailable(err);
    }
  }

  memPublicZset.delete(params.userId);
  memUsers.delete(params.userId);
  if (params.countInAnonymousTotal === false) {
    memHiddenZset.delete(params.userId);
  }
  pruneMemoryStore(nowMs);
}

function pruneMemoryStore(nowMs: number): void {
  const cutoff = nowMs - PRESENCE_TTL_MS;
  for (const [uid, ts] of memPublicZset) {
    if (ts <= cutoff) memPublicZset.delete(uid);
  }
  for (const [uid, ts] of memHiddenZset) {
    if (ts <= cutoff) memHiddenZset.delete(uid);
  }
  for (const [uid, entry] of memUsers) {
    if (entry.expiresAt <= nowMs) memUsers.delete(uid);
  }
}

export async function readPresenceSnapshot(nowMs = Date.now()): Promise<PresenceSnapshot> {
  const cutoff = nowMs - PRESENCE_TTL_MS;
  const redis = getRedisClient();

  if (redis && (await ensureConnected(redis))) {
    try {
      await redis.zremrangebyscore(ONLINE_ZSET_KEY, "-inf", cutoff);
      await redis.zremrangebyscore(HIDDEN_ZSET_KEY, "-inf", cutoff);

      const [userIds, publicCount, hiddenCount] = await Promise.all([
        redis.zrevrange(ONLINE_ZSET_KEY, 0, 199),
        redis.zcard(ONLINE_ZSET_KEY),
        redis.zcard(HIDDEN_ZSET_KEY),
      ]);

      const records = await Promise.all(
        userIds.map(async (uid) => {
          const raw = await redis.hgetall(userKey(uid));
          return parseHash(raw);
        }),
      );

      const publicOnlineUsers = records.filter(
        (item): item is OnlineLearnerRecord => item !== null,
      );

      return {
        publicOnlineUsers,
        publicOnlineCount: Number(publicCount) || publicOnlineUsers.length,
        hiddenOnlineCount: Number(hiddenCount) || 0,
        totalOnlineCount:
          (Number(publicCount) || publicOnlineUsers.length) +
          (Number(hiddenCount) || 0),
        engine: "redis",
      };
    } catch (err) {
      markRedisUnavailable(err);
    }
  }

  pruneMemoryStore(nowMs);
  const sortedIds = Array.from(memPublicZset.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 200)
    .map(([uid]) => uid);

  const publicOnlineUsers = sortedIds
    .map((uid) => memUsers.get(uid)?.record ?? null)
    .filter((item): item is OnlineLearnerRecord => item !== null);

  return {
    publicOnlineUsers,
    publicOnlineCount: memPublicZset.size,
    hiddenOnlineCount: memHiddenZset.size,
    totalOnlineCount: memPublicZset.size + memHiddenZset.size,
    engine: "memory_fallback",
  };
}
