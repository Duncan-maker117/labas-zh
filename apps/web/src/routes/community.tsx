import { Suspense, lazy } from "react";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { authClient } from "@/lib/auth-client";
import { routeShell } from "@/lib/route-shell";

const CommunityMapPage = lazy(() =>
  import("@/components/routes/CommunityMapPage").then((m) => ({
    default: m.CommunityMapPage,
  })),
);

export const Route = createFileRoute("/community")({
  staticData: routeShell.app,
  component: CommunityRoute,
  beforeLoad: async () => {
    const session = await authClient.getSession();
    if (!session.data) {
      throw redirect({ to: "/login" });
    }
    return { session };
  },
});

function CommunityRoute() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--warm-cream)] px-6 pt-8 pb-32 max-w-7xl mx-auto">
          <div className="h-10 w-56 bg-[var(--oat-light)] rounded animate-pulse mb-6" />
          <div className="h-[460px] bg-[var(--oat-light)] rounded-[var(--radius-xl)] animate-pulse" />
        </div>
      }
    >
      <CommunityMapPage />
    </Suspense>
  );
}
