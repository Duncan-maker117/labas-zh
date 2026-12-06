import { z } from "zod";
import { and, desc, eq, gte, inArray } from "drizzle-orm";
import { router, protectedProcedure, publicProcedure } from "../index";
import {
  db,
  user,
  userSubscription,
  userStudyPresencePref,
  dailyStudyLog,
} from "@labas/db";
import { getBeijingDateKey } from "../lib/entitlement";
import { resolveGeoFromIp, type ResolvedGeoLocation } from "../lib/geo-ip";
import {
  CITY_PRESET_GROUPS,
  REGION_OPTIONS,
  resolveManualCityWithRegion,
  resolvePresetCityOption,
} from "../lib/city-coords";
import {
  readPresenceSnapshot,
  removePublicPresence,
  upsertPresence,
  type OnlineLearnerRecord,
} from "../lib/presence-store";
import { throwBadRequest } from "../lib/errors";

export interface CommunityLearnerItem {
  userId: string;
  name: string;
  image: string | null;
  isMember: boolean;
  city: string;
  province: string;
  countryCode: string;
  countryName: string;
  isLocalDev: boolean;
  examTypeId: string | null;
  sectionTypeId: string | null;
  activityLabel: string;
  progressSummary: string | null;
  todayMinutes: number;
  isOnline: boolean;
  lastActiveAt: string;
}

export interface CityClusterItem {
  key: string;
  city: string;
  province: string;
  countryCode: string;
  countryName: string;
  lat: number | null;
  lng: number | null;
  isLocalDev: boolean;
  onlineCount: number;
  todayCount: number;
  topExamTypes: string[];
  sampleAvatars: Array<{ name: string; image: string | null }>;
}

const KNOWN_EXAM_LABELS: Record<string, string> = {
  IELTS: "IELTS 雅思",
  TOEFL: "TOEFL 托福",
  JLPT: "JLPT 日语",
  HSK: "HSK 汉语",
  GOETHE: "歌德德语",
  TOPIK: "TOPIK 韩语",
  TOAFL: "TOAFL 阿拉伯语",
  DELE: "DELE 西班牙语",
  CPNS: "CPNS",
};

const KNOWN_SECTION_LABELS: Record<string, string> = {
  READING: "阅读",
  WRITING: "写作",
  LISTENING: "听力",
  SPEAKING: "口语",
  TIU: "综合能力",
  TWK: "人文历史",
  TKP: "情境判断",
};

function sanitizeText(val: string | undefined | null, maxLen = 80): string | null {
  if (!val) return null;
  const cleaned = val.trim().slice(0, maxLen);
  return cleaned || null;
}

function buildDefaultActivityLabel(
  examTypeId: string | null,
  sectionTypeId: string | null,
  isStudying: boolean,
): string {
  const examLabel = examTypeId ? (KNOWN_EXAM_LABELS[examTypeId] ?? examTypeId) : null;
  const sectionLabel = sectionTypeId
    ? (KNOWN_SECTION_LABELS[sectionTypeId] ?? sectionTypeId)
    : null;
  if (examLabel && sectionLabel) {
    return `${examLabel} · ${sectionLabel}`;
  }
  if (examLabel) {
    return isStudying ? `${examLabel} 练习中` : `备考 ${examLabel}`;
  }
  return isStudying ? "专注刷题中" : "在线自习";
}

async function getUserPrivacyPref(userId: string) {
  const [pref] = await db
    .select()
    .from(userStudyPresencePref)
    .where(eq(userStudyPresencePref.userId, userId))
    .limit(1);
  return {
    showOnStudyMap: pref?.showOnStudyMap ?? true,
    countInAnonymousTotal: pref?.countInAnonymousTotal ?? true,
    preferredCity: pref?.preferredCity ?? null,
    preferredProvince: pref?.preferredProvince ?? null,
    preferredCountryCode: pref?.preferredCountryCode ?? null,
    preferredCountryName: pref?.preferredCountryName ?? null,
  };
}

function resolveEffectiveLocation(
  pref: {
    preferredCity: string | null;
    preferredProvince: string | null;
    preferredCountryCode: string | null;
    preferredCountryName: string | null;
  },
): ResolvedGeoLocation & { locationSource: "manual" | "unset" } {
  if (pref.preferredCity) {
    const resolved =
      resolveManualCityWithRegion(pref.preferredCity, pref.preferredProvince ?? pref.preferredCountryName) ??
      resolvePresetCityOption(pref.preferredCity);
    if (resolved) {
      return {
        countryCode: resolved.countryCode,
        countryName: resolved.countryName,
        province: resolved.province,
        city: resolved.city,
        lat: resolved.lat,
        lng: resolved.lng,
        isLocalDev: false,
        locationSource: "manual",
      };
    }
  }
  return {
    countryCode: "UNSET",
    countryName: "未设置",
    province: "",
    city: "未设置城市",
    lat: null,
    lng: null,
    isLocalDev: false,
    locationSource: "unset",
  };
}

async function hasActiveMembership(userId: string, now: Date): Promise<boolean> {
  const [sub] = await db
    .select({
      status: userSubscription.status,
      endsAt: userSubscription.endsAt,
    })
    .from(userSubscription)
    .where(eq(userSubscription.userId, userId))
    .limit(1);
  return Boolean(sub && sub.status === "active" && new Date(sub.endsAt) > now);
}

export async function recordStudyHeartbeat(params: {
  userId: string;
  ip: string | undefined;
  examTypeId?: string;
  sectionTypeId?: string;
  activityLabel?: string;
  progressSummary?: string;
  isStudying: boolean;
  now?: Date;
}) {
  const now = params.now ?? new Date();
  const nowMs = now.getTime();
  const studyDate = getBeijingDateKey(now);

  const [u] = await db
    .select({
      id: user.id,
      name: user.name,
      image: user.image,
      suspended: user.suspended,
    })
    .from(user)
    .where(eq(user.id, params.userId))
    .limit(1);

  if (!u || u.suspended) {
    throwBadRequest("User account unavailable");
  }

  const [pref, isMember, existingLogs] = await Promise.all([
    getUserPrivacyPref(params.userId),
    hasActiveMembership(params.userId, now),
    db
      .select()
      .from(dailyStudyLog)
      .where(
        and(
          eq(dailyStudyLog.userId, params.userId),
          eq(dailyStudyLog.studyDate, studyDate),
        ),
      )
      .limit(1),
  ]);

  const existing = existingLogs[0];
  const geo = resolveEffectiveLocation(pref);

  const incomingExam = sanitizeText(params.examTypeId, 32);
  const incomingSection = sanitizeText(params.sectionTypeId, 32);
  const resolvedExam = incomingExam ?? existing?.lastExamTypeId ?? null;
  const resolvedSection = incomingSection ?? existing?.lastSectionTypeId ?? null;

  const incomingActivity = sanitizeText(params.activityLabel, 80);
  const resolvedActivity =
    incomingActivity ??
    (incomingExam || incomingSection
      ? buildDefaultActivityLabel(resolvedExam, resolvedSection, params.isStudying)
      : existing?.lastActivityLabel ??
        buildDefaultActivityLabel(resolvedExam, resolvedSection, params.isStudying));

  const resolvedProgress =
    sanitizeText(params.progressSummary, 80) ??
    (params.isStudying ? existing?.lastProgressSummary ?? null : null);

  let nextActiveSeconds = existing?.activeSeconds ?? 0;
  let nextHeartbeatAt = now;

  if (existing) {
    const prevMs = new Date(existing.lastHeartbeatAt).getTime();
    const rawElapsedSec = Math.floor((nowMs - prevMs) / 1000);
    if (params.isStudying) {
      if (rawElapsedSec >= 1) {
        // Anti-cheat cap: single heartbeat can credit at most 60 focused seconds.
        nextActiveSeconds += Math.min(rawElapsedSec, 60);
      } else {
        // Sub-second duplicate heartbeat does not advance clock or double-count.
        nextHeartbeatAt = new Date(existing.lastHeartbeatAt);
      }
    }
  }

  if (existing) {
    await db
      .update(dailyStudyLog)
      .set({
        activeSeconds: nextActiveSeconds,
        lastExamTypeId: resolvedExam,
        lastSectionTypeId: resolvedSection,
        lastActivityLabel: resolvedActivity,
        lastProgressSummary: resolvedProgress,
        lastCity: geo.city,
        lastProvince: geo.province,
        lastCountryCode: geo.countryCode,
        lastCountryName: geo.countryName,
        lastLat: geo.lat,
        lastLng: geo.lng,
        isLocalDev: geo.isLocalDev,
        lastHeartbeatAt: nextHeartbeatAt,
      })
      .where(eq(dailyStudyLog.id, existing.id));
  } else {
    await db
      .insert(dailyStudyLog)
      .values({
        userId: params.userId,
        studyDate,
        activeSeconds: nextActiveSeconds,
        lastExamTypeId: resolvedExam,
        lastSectionTypeId: resolvedSection,
        lastActivityLabel: resolvedActivity,
        lastProgressSummary: resolvedProgress,
        lastCity: geo.city,
        lastProvince: geo.province,
        lastCountryCode: geo.countryCode,
        lastCountryName: geo.countryName,
        lastLat: geo.lat,
        lastLng: geo.lng,
        isLocalDev: geo.isLocalDev,
        lastHeartbeatAt: nextHeartbeatAt,
      })
      .onConflictDoNothing();
  }

  const todayMinutes = Math.floor(nextActiveSeconds / 60);

  const onlineRecord: OnlineLearnerRecord = {
    userId: u.id,
    name: u.name,
    image: u.image,
    isMember,
    countryCode: geo.countryCode,
    countryName: geo.countryName,
    province: geo.province,
    city: geo.city,
    lat: geo.lat,
    lng: geo.lng,
    isLocalDev: geo.isLocalDev,
    examTypeId: resolvedExam,
    sectionTypeId: resolvedSection,
    activityLabel: resolvedActivity,
    progressSummary: resolvedProgress,
    todayMinutes,
    updatedAt: nowMs,
  };

  const engine = await upsertPresence({
    record: onlineRecord,
    showOnStudyMap: pref.showOnStudyMap,
    countInAnonymousTotal: pref.countInAnonymousTotal,
    nowMs,
  });

  return {
    todayMinutes,
    activeSeconds: nextActiveSeconds,
    city: geo.city,
    province: geo.province,
    countryCode: geo.countryCode,
    countryName: geo.countryName,
    isLocalDev: geo.isLocalDev,
    locationSource: geo.locationSource,
    showOnStudyMap: pref.showOnStudyMap,
    countInAnonymousTotal: pref.countInAnonymousTotal,
    engine,
  };
}

export async function buildLiveCommunityMapData(params: {
  viewerUserId?: string | null;
  viewerIp?: string;
  examTypeId?: string;
  city?: string;
  now?: Date;
}) {
  const now = params.now ?? new Date();
  const nowMs = now.getTime();
  const studyDate = getBeijingDateKey(now);

  const [snapshot, todayLogs] = await Promise.all([
    readPresenceSnapshot(nowMs),
    db
      .select({
        userId: dailyStudyLog.userId,
        activeSeconds: dailyStudyLog.activeSeconds,
        lastExamTypeId: dailyStudyLog.lastExamTypeId,
        lastSectionTypeId: dailyStudyLog.lastSectionTypeId,
        lastActivityLabel: dailyStudyLog.lastActivityLabel,
        lastProgressSummary: dailyStudyLog.lastProgressSummary,
        lastCity: dailyStudyLog.lastCity,
        lastProvince: dailyStudyLog.lastProvince,
        lastCountryCode: dailyStudyLog.lastCountryCode,
        lastCountryName: dailyStudyLog.lastCountryName,
        lastLat: dailyStudyLog.lastLat,
        lastLng: dailyStudyLog.lastLng,
        isLocalDev: dailyStudyLog.isLocalDev,
        lastHeartbeatAt: dailyStudyLog.lastHeartbeatAt,
        userName: user.name,
        userImage: user.image,
        userSuspended: user.suspended,
        showOnStudyMap: userStudyPresencePref.showOnStudyMap,
        countInAnonymousTotal: userStudyPresencePref.countInAnonymousTotal,
      })
      .from(dailyStudyLog)
      .innerJoin(user, eq(dailyStudyLog.userId, user.id))
      .leftJoin(
        userStudyPresencePref,
        eq(dailyStudyLog.userId, userStudyPresencePref.userId),
      )
      .where(eq(dailyStudyLog.studyDate, studyDate))
      .orderBy(desc(dailyStudyLog.lastHeartbeatAt))
      .limit(300),
  ]);

  const activeUserIds = Array.from(
    new Set([
      ...snapshot.publicOnlineUsers.map((u) => u.userId),
      ...todayLogs.map((row) => row.userId),
    ]),
  );

  const memberUserIds = new Set<string>();
  if (activeUserIds.length > 0) {
    const subs = await db
      .select({ userId: userSubscription.userId })
      .from(userSubscription)
      .where(
        and(
          inArray(userSubscription.userId, activeUserIds),
          eq(userSubscription.status, "active"),
          gte(userSubscription.endsAt, now),
        ),
      );
    for (const s of subs) memberUserIds.add(s.userId);
  }

  // Merge online Redis users with today's PostgreSQL logs, respecting privacy prefs.
  const hiddenSet = new Set<string>();
  const onlineByUserId = new Map<string, OnlineLearnerRecord>();
  for (const row of todayLogs) {
    if (row.userSuspended || row.showOnStudyMap === false) {
      hiddenSet.add(row.userId);
    }
  }
  for (const u of snapshot.publicOnlineUsers) {
    if (!hiddenSet.has(u.userId)) {
      onlineByUserId.set(u.userId, u);
    }
  }

  const allPublicLearners: Array<
    CommunityLearnerItem & { lat: number | null; lng: number | null }
  > = [];
  const seenPublicIds = new Set<string>();

  for (const u of onlineByUserId.values()) {
    seenPublicIds.add(u.userId);
    allPublicLearners.push({
      userId: u.userId,
      name: u.name,
      image: u.image,
      isMember: u.isMember || memberUserIds.has(u.userId),
      city: u.city,
      province: u.province,
      countryCode: u.countryCode,
      countryName: u.countryName,
      isLocalDev: u.isLocalDev,
      examTypeId: u.examTypeId,
      sectionTypeId: u.sectionTypeId,
      activityLabel: u.activityLabel,
      progressSummary: u.progressSummary,
      todayMinutes: u.todayMinutes,
      isOnline: true,
      lastActiveAt: new Date(u.updatedAt).toISOString(),
      lat: u.lat,
      lng: u.lng,
    });
  }

  for (const row of todayLogs) {
    if (row.userSuspended) continue;
    if (row.showOnStudyMap === false) continue;
    if (seenPublicIds.has(row.userId)) continue;
    seenPublicIds.add(row.userId);

    const lat = row.lastLat ?? null;
    const lng = row.lastLng ?? null;
    const city = row.lastCity ?? "未设置城市";
    allPublicLearners.push({
      userId: row.userId,
      name: row.userName,
      image: row.userImage,
      isMember: memberUserIds.has(row.userId),
      city,
      province: row.lastProvince ?? "",
      countryCode: row.lastCountryCode ?? "UNKNOWN",
      countryName: row.lastCountryName ?? "其他地区",
      isLocalDev: row.isLocalDev,
      examTypeId: row.lastExamTypeId,
      sectionTypeId: row.lastSectionTypeId,
      activityLabel:
        row.lastActivityLabel ??
        buildDefaultActivityLabel(
          row.lastExamTypeId,
          row.lastSectionTypeId,
          false,
        ),
      progressSummary: row.lastProgressSummary,
      todayMinutes: Math.floor(row.activeSeconds / 60),
      isOnline: false,
      lastActiveAt: new Date(row.lastHeartbeatAt).toISOString(),
      lat,
      lng,
    });
  }

  // Filter by examTypeId if requested
  const examFiltered = params.examTypeId
    ? allPublicLearners.filter((l) => l.examTypeId === params.examTypeId)
    : allPublicLearners;

  // Build city clusters from exam-filtered public learners (so map reflects selected exam)
  const clusterMap = new Map<
    string,
    {
      cluster: CityClusterItem;
      examCounts: Map<string, number>;
    }
  >();

  for (const learner of examFiltered) {
    const key = `${learner.countryCode}:${learner.city}`;
    let entry = clusterMap.get(key);
    if (!entry) {
      entry = {
        cluster: {
          key,
          city: learner.city,
          province: learner.province,
          countryCode: learner.countryCode,
          countryName: learner.countryName,
          lat: learner.lat,
          lng: learner.lng,
          isLocalDev: learner.isLocalDev,
          onlineCount: 0,
          todayCount: 0,
          topExamTypes: [],
          sampleAvatars: [],
        },
        examCounts: new Map(),
      };
      clusterMap.set(key, entry);
    }

    entry.cluster.todayCount += 1;
    if (learner.isOnline) {
      entry.cluster.onlineCount += 1;
    }
    if (learner.examTypeId) {
      entry.examCounts.set(
        learner.examTypeId,
        (entry.examCounts.get(learner.examTypeId) ?? 0) + 1,
      );
    }
    if (entry.cluster.sampleAvatars.length < 4) {
      entry.cluster.sampleAvatars.push({
        name: learner.name,
        image: learner.image,
      });
    }
  }

  const cityClusters: CityClusterItem[] = Array.from(clusterMap.values())
    .map(({ cluster, examCounts }) => ({
      ...cluster,
      topExamTypes: Array.from(examCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([exam]) => exam),
    }))
    .sort((a, b) => b.onlineCount - a.onlineCount || b.todayCount - a.todayCount);

  const learnerListRaw = params.city
    ? examFiltered.filter((l) => l.city === params.city)
    : examFiltered;

  // Strip lat/lng from per-learner entries so only coarse city clusters carry coordinates.
  const learners: CommunityLearnerItem[] = learnerListRaw
    .slice(0, 80)
    .map(({ lat: _lat, lng: _lng, ...rest }) => rest);

  // Aggregate anonymous global stats
  const todayActiveSet = new Set<string>();
  let totalStudySecondsToday = 0;
  for (const row of todayLogs) {
    if (row.userSuspended) continue;
    totalStudySecondsToday += row.activeSeconds;
    const isHidden = row.showOnStudyMap === false;
    if (!isHidden || row.countInAnonymousTotal !== false) {
      todayActiveSet.add(row.userId);
    }
  }
  for (const u of onlineByUserId.values()) {
    todayActiveSet.add(u.userId);
  }

  const publicOnlineCount = Array.from(onlineByUserId.values()).length;
  const totalOnlineCount = Math.max(
    publicOnlineCount + snapshot.hiddenOnlineCount,
    publicOnlineCount,
  );

  let myStatus: {
    showOnStudyMap: boolean;
    countInAnonymousTotal: boolean;
    todayMinutes: number;
    activeSeconds: number;
    city: string;
    province: string;
    countryName: string;
    isLocalDev: boolean;
    locationSource: "manual" | "unset";
    preferredCity: string | null;
  } | null = null;

  if (params.viewerUserId) {
    const [pref, myLog] = await Promise.all([
      getUserPrivacyPref(params.viewerUserId),
      db
        .select({
          activeSeconds: dailyStudyLog.activeSeconds,
          lastCity: dailyStudyLog.lastCity,
          lastProvince: dailyStudyLog.lastProvince,
          lastCountryName: dailyStudyLog.lastCountryName,
          isLocalDev: dailyStudyLog.isLocalDev,
        })
        .from(dailyStudyLog)
        .where(
          and(
            eq(dailyStudyLog.userId, params.viewerUserId),
            eq(dailyStudyLog.studyDate, studyDate),
          ),
        )
        .limit(1),
    ]);
    const myRow = myLog[0];
    const effective = resolveEffectiveLocation(pref);
    myStatus = {
      showOnStudyMap: pref.showOnStudyMap,
      countInAnonymousTotal: pref.countInAnonymousTotal,
      activeSeconds: myRow?.activeSeconds ?? 0,
      todayMinutes: Math.floor((myRow?.activeSeconds ?? 0) / 60),
      city: effective.city,
      province: effective.province,
      countryName: effective.countryName,
      isLocalDev: effective.isLocalDev,
      locationSource: effective.locationSource,
      preferredCity: pref.preferredCity,
    };
  }

  return {
    onlineCount: totalOnlineCount,
    publicOnlineCount,
    todayActiveCount: todayActiveSet.size,
    cityCount: cityClusters.length,
    onlineCityCount: cityClusters.filter((c) => c.onlineCount > 0).length,
    totalStudyMinutesToday: Math.floor(totalStudySecondsToday / 60),
    cityClusters,
    learners,
    myStatus,
    engine: snapshot.engine,
    generatedAt: now.toISOString(),
  };
}

export const communityRouter = router({
  heartbeat: protectedProcedure
    .input(
      z.object({
        examTypeId: z.string().max(32).optional(),
        sectionTypeId: z.string().max(32).optional(),
        activityLabel: z.string().max(80).optional(),
        progressSummary: z.string().max(80).optional(),
        isStudying: z.boolean().default(false),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      return recordStudyHeartbeat({
        userId: ctx.session.user.id,
        ip: ctx.ip,
        examTypeId: input.examTypeId,
        sectionTypeId: input.sectionTypeId,
        activityLabel: input.activityLabel,
        progressSummary: input.progressSummary,
        isStudying: input.isStudying,
      });
    }),

  getLiveMap: protectedProcedure
    .input(
      z
        .object({
          examTypeId: z.string().max(32).optional(),
          city: z.string().max(64).optional(),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      return buildLiveCommunityMapData({
        viewerUserId: ctx.session.user.id,
        viewerIp: ctx.ip,
        examTypeId: input?.examTypeId,
        city: input?.city,
      });
    }),

  getPublicSummary: publicProcedure.query(async () => {
    const data = await buildLiveCommunityMapData({});
    return {
      onlineCount: data.onlineCount,
      todayActiveCount: data.todayActiveCount,
      cityCount: data.cityCount,
      onlineCityCount: data.onlineCityCount,
      totalStudyMinutesToday: data.totalStudyMinutesToday,
      engine: data.engine,
    };
  }),

  getMyStatus: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.session.user.id;
    const studyDate = getBeijingDateKey();
    const [pref, myLog] = await Promise.all([
      getUserPrivacyPref(userId),
      db
        .select({
          activeSeconds: dailyStudyLog.activeSeconds,
          lastCity: dailyStudyLog.lastCity,
          lastProvince: dailyStudyLog.lastProvince,
          lastCountryName: dailyStudyLog.lastCountryName,
          isLocalDev: dailyStudyLog.isLocalDev,
          lastExamTypeId: dailyStudyLog.lastExamTypeId,
          lastActivityLabel: dailyStudyLog.lastActivityLabel,
        })
        .from(dailyStudyLog)
        .where(
          and(
            eq(dailyStudyLog.userId, userId),
            eq(dailyStudyLog.studyDate, studyDate),
          ),
        )
        .limit(1),
    ]);

    const row = myLog[0];
    const effective = resolveEffectiveLocation(pref);

    return {
      showOnStudyMap: pref.showOnStudyMap,
      countInAnonymousTotal: pref.countInAnonymousTotal,
      activeSeconds: row?.activeSeconds ?? 0,
      todayMinutes: Math.floor((row?.activeSeconds ?? 0) / 60),
      city: effective.city,
      province: effective.province,
      countryName: effective.countryName,
      isLocalDev: effective.isLocalDev,
      locationSource: effective.locationSource,
      preferredCity: pref.preferredCity,
      lastExamTypeId: row?.lastExamTypeId ?? null,
      lastActivityLabel: row?.lastActivityLabel ?? null,
    };
  }),

  getLocationOptions: protectedProcedure.query(() => {
    return {
      groups: CITY_PRESET_GROUPS.map((group) => ({
        group: group.group,
        items: group.items.map((item) => ({
          city: item.city,
          province: item.province,
          countryCode: item.countryCode,
          countryName: item.countryName,
        })),
      })),
      regions: REGION_OPTIONS.map((r) => ({
        label: r.label,
        province: r.province,
        countryCode: r.countryCode,
        countryName: r.countryName,
      })),
    };
  }),

  detectIpSuggestion: protectedProcedure.query(({ ctx }) => {
    const geo = resolveGeoFromIp(ctx.ip);
    return {
      isLocalDev: geo.isLocalDev,
      city: geo.city,
      province: geo.province,
      countryName: geo.countryName,
    };
  }),

  updateLocation: protectedProcedure
    .input(
      z.object({
        mode: z.enum(["manual", "clear"]),
        city: z.string().max(64).optional(),
        region: z.string().max(64).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;
      if (input.mode === "manual") {
        const resolved = resolveManualCityWithRegion(
          input.city ?? "",
          input.region,
        );
        if (!resolved) {
          throwBadRequest("Please select a valid region or enter a city name");
        }
        await db
          .insert(userStudyPresencePref)
          .values({
            userId,
            preferredCity: resolved.city,
            preferredProvince: resolved.province,
            preferredCountryCode: resolved.countryCode,
            preferredCountryName: resolved.countryName,
          })
          .onConflictDoUpdate({
            target: userStudyPresencePref.userId,
            set: {
              preferredCity: resolved.city,
              preferredProvince: resolved.province,
              preferredCountryCode: resolved.countryCode,
              preferredCountryName: resolved.countryName,
            },
          });
      } else {
        await db
          .insert(userStudyPresencePref)
          .values({
            userId,
            preferredCity: null,
            preferredProvince: null,
            preferredCountryCode: null,
            preferredCountryName: null,
          })
          .onConflictDoUpdate({
            target: userStudyPresencePref.userId,
            set: {
              preferredCity: null,
              preferredProvince: null,
              preferredCountryCode: null,
              preferredCountryName: null,
            },
          });
      }

      return recordStudyHeartbeat({
        userId,
        ip: ctx.ip,
        isStudying: false,
      });
    }),

  updatePrivacy: protectedProcedure
    .input(
      z.object({
        showOnStudyMap: z.boolean(),
        countInAnonymousTotal: z.boolean().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;
      const existing = await getUserPrivacyPref(userId);
      const countInAnonymousTotal =
        input.countInAnonymousTotal ?? existing.countInAnonymousTotal;

      await db
        .insert(userStudyPresencePref)
        .values({
          userId,
          showOnStudyMap: input.showOnStudyMap,
          countInAnonymousTotal,
        })
        .onConflictDoUpdate({
          target: userStudyPresencePref.userId,
          set: {
            showOnStudyMap: input.showOnStudyMap,
            countInAnonymousTotal,
          },
        });

      if (!input.showOnStudyMap) {
        await removePublicPresence({
          userId,
          countInAnonymousTotal,
        });
      }

      return {
        showOnStudyMap: input.showOnStudyMap,
        countInAnonymousTotal,
      };
    }),
});
