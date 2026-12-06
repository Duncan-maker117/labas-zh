import { useEffect, useRef } from "react";
import { useLocation } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { authClient } from "@/lib/auth-client";
import { trpcClient } from "@/utils/trpc";
import { useStudyActivityStore } from "@/stores/study-activity";

const HEARTBEAT_INTERVAL_MS = 35_000;
const MIN_TRIGGER_GAP_MS = 5_000;

function inferRouteContext(pathname: string): {
  defaultActivityLabel: string;
  routeCountsAsStudy: boolean;
} {
  if (pathname.includes("/take") || pathname.includes("/attempt/")) {
    return { defaultActivityLabel: "正在套题实战", routeCountsAsStudy: true };
  }
  if (pathname.startsWith("/generate")) {
    return { defaultActivityLabel: "AI 专项出题", routeCountsAsStudy: true };
  }
  if (pathname.startsWith("/community")) {
    return { defaultActivityLabel: "浏览学习广场", routeCountsAsStudy: false };
  }
  if (pathname.startsWith("/packages") || pathname.startsWith("/package/")) {
    return { defaultActivityLabel: "挑选练习套题", routeCountsAsStudy: false };
  }
  if (pathname.startsWith("/bank")) {
    return { defaultActivityLabel: "整理个人题库", routeCountsAsStudy: false };
  }
  if (pathname.startsWith("/analytics") || pathname.startsWith("/history")) {
    return { defaultActivityLabel: "复盘学习数据", routeCountsAsStudy: false };
  }
  return { defaultActivityLabel: "在线备考", routeCountsAsStudy: false };
}

/**
 * Mounts a lightweight 35s study heartbeat when authenticated.
 * Automatically pauses focus duration accrual when the tab goes into background.
 */
export function useStudyHeartbeat(enabled: boolean) {
  const { data: session } = authClient.useSession();
  const userId = session?.user?.id;
  const location = useLocation();
  const queryClient = useQueryClient();
  const lastSentAtRef = useRef(0);
  const inFlightRef = useRef(false);

  const examTypeId = useStudyActivityStore((s) => s.examTypeId);
  const sectionTypeId = useStudyActivityStore((s) => s.sectionTypeId);
  const activityLabel = useStudyActivityStore((s) => s.activityLabel);
  const progressSummary = useStudyActivityStore((s) => s.progressSummary);
  const storeIsStudying = useStudyActivityStore((s) => s.isStudying);
  const focusTimerEnabled = useStudyActivityStore((s) => s.focusTimerEnabled);

  useEffect(() => {
    if (!enabled || !userId) return;

    let cancelled = false;

    const sendHeartbeat = async (forceZeroAccrual = false) => {
      if (cancelled || inFlightRef.current) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") {
        return;
      }

      const now = Date.now();
      if (now - lastSentAtRef.current < MIN_TRIGGER_GAP_MS) return;

      const routeInfo = inferRouteContext(location.pathname);
      const isStudying = forceZeroAccrual
        ? false
        : storeIsStudying || focusTimerEnabled || routeInfo.routeCountsAsStudy;

      inFlightRef.current = true;
      lastSentAtRef.current = now;
      try {
        await trpcClient.community.heartbeat.mutate({
          examTypeId: examTypeId ?? undefined,
          sectionTypeId: sectionTypeId ?? undefined,
          activityLabel: activityLabel ?? routeInfo.defaultActivityLabel,
          progressSummary:
            progressSummary ?? (focusTimerEnabled ? "自习室专注计时中" : undefined),
          isStudying,
        });
        if (location.pathname.startsWith("/community") || location.pathname === "/dashboard") {
          void queryClient.invalidateQueries({ queryKey: [["community"]] });
        }
      } catch {
        // Silent failure: presence heartbeat must never interrupt active studying
      } finally {
        inFlightRef.current = false;
      }
    };

    // Initial heartbeat when entering or switching page
    void sendHeartbeat(false);

    const intervalId = window.setInterval(() => {
      void sendHeartbeat(false);
    }, HEARTBEAT_INTERVAL_MS);

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        // Re-anchor clock with isStudying=false first so hidden background time isn't credited.
        lastSentAtRef.current = 0;
        void sendHeartbeat(true);
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [
    enabled,
    userId,
    location.pathname,
    examTypeId,
    sectionTypeId,
    activityLabel,
    progressSummary,
    storeIsStudying,
    focusTimerEnabled,
    queryClient,
  ]);
}
