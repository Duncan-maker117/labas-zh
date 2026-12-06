import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { trpc, trpcClient } from "@/utils/trpc";
import { useStudyActivityStore } from "@/stores/study-activity";
import { Button } from "@labas/ui/components/button";
import { Card, CardContent } from "@labas/ui/components/card";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  StudyWorldMap,
  type MapScope,
  type PresenceDisplayMode,
} from "@/components/community/StudyWorldMap";
import { LearnerListPanel } from "@/components/community/LearnerListPanel";
import { LocationPickerDialog } from "@/components/community/LocationPickerDialog";

const EXAM_FILTER_OPTIONS = [
  { id: "ALL", label: "全部考试" },
  { id: "IELTS", label: "IELTS" },
  { id: "TOEFL", label: "TOEFL" },
  { id: "JLPT", label: "JLPT 日语" },
  { id: "HSK", label: "HSK 汉语" },
  { id: "TOPIK", label: "TOPIK 韩语" },
  { id: "GOETHE", label: "歌德德语" },
];

export function CommunityMapPage() {
  const { data: session } = authClient.useSession();
  const queryClient = useQueryClient();

  const [mapScope, setMapScope] = useState<MapScope>("china");
  const [displayMode, setDisplayMode] = useState<PresenceDisplayMode>("include_today");
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [selectedExam, setSelectedExam] = useState<string>("ALL");
  const [onlyOnline, setOnlyOnline] = useState(false);
  const [locationDialogOpen, setLocationDialogOpen] = useState(false);

  const focusTimerEnabled = useStudyActivityStore((s) => s.focusTimerEnabled);
  const setFocusTimerEnabled = useStudyActivityStore((s) => s.setFocusTimerEnabled);

  const liveMapQuery = useQuery({
    ...trpc.community.getLiveMap.queryOptions({
      examTypeId: selectedExam === "ALL" ? undefined : selectedExam,
      city: selectedCity ?? undefined,
    }),
    refetchInterval: 20_000,
  });

  const data = liveMapQuery.data;
  const myStatus = data?.myStatus;

  const privacyMutation = useMutation({
    ...trpc.community.updatePrivacy.mutationOptions(),
    onSuccess: async (res) => {
      if (res.showOnStudyMap) {
        toast.success("已切换为公开学习状态，你的城市与学习动态将出现在自习室");
        // Immediately sync a fresh presence heartbeat when turning public back on
        await trpcClient.community.heartbeat
          .mutate({
            activityLabel: focusTimerEnabled ? "自习室专注计时中" : "浏览学习广场",
            isStudying: focusTimerEnabled,
          })
          .catch(() => {});
      } else {
        toast.success("已开启隐身学习，你的头像与城市已立即从公开地图隐藏");
      }
      await queryClient.invalidateQueries({ queryKey: [["community"]] });
    },
    onError: () => {
      toast.error("隐私状态更新失败，请稍后重试");
    },
  });

  const handleTogglePrivacy = () => {
    const nextPublic = !(myStatus?.showOnStudyMap ?? true);
    privacyMutation.mutate({
      showOnStudyMap: nextPublic,
      countInAnonymousTotal: true,
    });
  };

  const overseasOnlineCount = useMemo(() => {
    if (!data) return 0;
    return data.cityClusters
      .filter((c) => c.countryCode !== "CN" && !c.isLocalDev)
      .reduce((sum, c) => sum + c.onlineCount, 0);
  }, [data]);

  return (
    <div className="min-h-screen bg-[var(--warm-cream)] px-4 sm:px-6 md:px-10 lg:px-14 pb-32 pt-8 max-w-7xl mx-auto">
      {/* 顶部标题与隐私控制条 */}
      <section className="mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-[var(--warm-charcoal)] mb-2">
            <Link to="/dashboard" className="hover:text-[var(--clay-black)]">
              学习概览
            </Link>
            <MaterialIcon name="chevron_right" className="text-xs" />
            <span className="font-semibold text-[var(--clay-black)]">实时学习广场</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-headline font-extrabold text-[var(--clay-black)] tracking-tight flex items-center gap-3">
            实时学习广场
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--matcha-300)]/70 px-3 py-1 text-xs font-bold text-[var(--matcha-800)]">
              <span className="size-2 rounded-full bg-[var(--matcha-600)] animate-pulse" />
              {data?.onlineCount ?? 0} 人在线
            </span>
          </h1>
          <p className="text-sm text-[var(--warm-charcoal)] mt-1">
            发现正在备考的真实学友；位置仅在服务端离线解析至城市行政中心，绝不暴露真实 IP 与精确地址。
          </p>
        </div>

        {/* 右侧控制组：位置胶囊 + 自习计时 + 隐身开关 */}
        <div className="flex flex-wrap items-center gap-2.5">
          {myStatus && (
            <button
              type="button"
              onClick={() => setLocationDialogOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--oat-border)] bg-[var(--pure-white)] hover:border-[var(--matcha-400)] px-3.5 h-9 text-xs font-semibold text-[var(--clay-black)] transition-colors cursor-pointer"
              title="点击切换或校准所在城市"
            >
              <MaterialIcon name="location_on" className="text-sm text-[var(--matcha-600)]" />
              <span>
                {myStatus.isLocalDev ? "本地内网 · 点此设置城市" : `${myStatus.city} · 切换`}
              </span>
            </button>
          )}

          <Button
            type="button"
            size="sm"
            variant={focusTimerEnabled ? "default" : "outline"}
            onClick={() => {
              const next = !focusTimerEnabled;
              setFocusTimerEnabled(next);
              toast.success(
                next
                  ? "已开启自习专注计时（切到后台将自动暂停累计）"
                  : "已暂停自习广场计时",
              );
            }}
            className={`rounded-full text-xs h-9 px-3.5 ${
              focusTimerEnabled
                ? "bg-[var(--matcha-600)] text-white hover:bg-[var(--matcha-700)]"
                : "border-2 border-[var(--oat-border)] bg-[var(--pure-white)] text-[var(--clay-black)]"
            }`}
          >
            <MaterialIcon
              name={focusTimerEnabled ? "timer" : "play_circle"}
              className="text-sm mr-1.5"
            />
            {focusTimerEnabled ? "专注计时中" : "开启自习计时"}
          </Button>

          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={privacyMutation.isPending}
            onClick={handleTogglePrivacy}
            aria-label={myStatus?.showOnStudyMap === false ? "切为公开学习" : "一键隐身学习"}
            className={`rounded-full text-xs h-9 px-3.5 border-2 transition-colors ${
              myStatus?.showOnStudyMap === false
                ? "border-[var(--pomegranate-400)]/50 bg-[var(--pomegranate-50)] text-[var(--pomegranate-600)] hover:bg-[var(--pomegranate-100)]"
                : "border-[var(--matcha-400)] bg-[var(--matcha-50)] text-[var(--matcha-800)] hover:bg-[var(--matcha-100)]"
            }`}
          >
            <MaterialIcon
              name={myStatus?.showOnStudyMap === false ? "visibility_off" : "visibility"}
              className="text-sm mr-1.5"
            />
            {myStatus?.showOnStudyMap === false ? "隐身学习中（点此公开）" : "公开学习中（点此隐身）"}
          </Button>
        </div>
      </section>

      {/* 顶部 4 个核心统计卡 */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="clay-shadow bg-[var(--pure-white)] border-2 border-[var(--oat-border)] rounded-[var(--radius-xl)]">
          <CardContent className="p-4 sm:p-5 flex items-center gap-3">
            <div className="size-11 rounded-[var(--radius-lg)] bg-[var(--matcha-300)] flex items-center justify-center shrink-0">
              <MaterialIcon name="sensors" className="text-xl text-[var(--matcha-800)]" />
            </div>
            <div>
              <p className="text-xs text-[var(--warm-charcoal)]">当前实时在线</p>
              <p className="text-2xl font-headline font-extrabold text-[var(--clay-black)]">
                {data?.onlineCount ?? 0} <span className="text-xs font-medium">人</span>
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="clay-shadow bg-[var(--pure-white)] border-2 border-[var(--oat-border)] rounded-[var(--radius-xl)]">
          <CardContent className="p-4 sm:p-5 flex items-center gap-3">
            <div className="size-11 rounded-[var(--radius-lg)] bg-[var(--slushie-500)]/30 flex items-center justify-center shrink-0">
              <MaterialIcon name="group" className="text-xl text-[var(--slushie-800)]" />
            </div>
            <div>
              <p className="text-xs text-[var(--warm-charcoal)]">今日活跃学友</p>
              <p className="text-2xl font-headline font-extrabold text-[var(--clay-black)]">
                {data?.todayActiveCount ?? 0} <span className="text-xs font-medium">人</span>
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="clay-shadow bg-[var(--pure-white)] border-2 border-[var(--oat-border)] rounded-[var(--radius-xl)]">
          <CardContent className="p-4 sm:p-5 flex items-center gap-3">
            <div className="size-11 rounded-[var(--radius-lg)] bg-[var(--lemon-400)]/60 flex items-center justify-center shrink-0">
              <MaterialIcon name="location_city" className="text-xl text-[var(--lemon-800)]" />
            </div>
            <div>
              <p className="text-xs text-[var(--warm-charcoal)]">今日点亮城市</p>
              <p className="text-2xl font-headline font-extrabold text-[var(--clay-black)]">
                {data?.cityCount ?? 0} <span className="text-xs font-medium">城</span>
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="clay-shadow bg-[var(--pure-white)] border-2 border-[var(--oat-border)] rounded-[var(--radius-xl)]">
          <CardContent className="p-4 sm:p-5 flex items-center gap-3">
            <div className="size-11 rounded-[var(--radius-lg)] bg-[var(--ube-300)]/50 flex items-center justify-center shrink-0">
              <MaterialIcon name="schedule" className="text-xl text-[var(--ube-800)]" />
            </div>
            <div>
              <p className="text-xs text-[var(--warm-charcoal)]">我的今日专注</p>
              <p className="text-2xl font-headline font-extrabold text-[var(--clay-black)]">
                {myStatus?.todayMinutes ?? 0}{" "}
                <span className="text-xs font-medium">分钟</span>
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* 主体布局：左地图 + 右学友动态 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-4">
          <Card className="clay-shadow bg-[var(--pure-white)] border-2 border-[var(--oat-border)] rounded-[var(--radius-xl)]">
            <CardContent className="p-4 sm:p-5">
              {/* 地图工具栏：中国↔世界切换 & 展示模式 */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="inline-flex rounded-[var(--radius-lg)] bg-[var(--oat-light)] p-1 border border-[var(--oat-border)]">
                  <button
                    type="button"
                    onClick={() => setMapScope("china")}
                    className={`inline-flex items-center gap-1.5 rounded-[var(--radius-md)] px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      mapScope === "china"
                        ? "bg-[var(--clay-black)] text-[var(--pure-white)] shadow-xs"
                        : "text-[var(--warm-charcoal)] hover:text-[var(--clay-black)]"
                    }`}
                  >
                    <MaterialIcon name="map" className="text-base" />
                    中国地图
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapScope("world")}
                    className={`inline-flex items-center gap-1.5 rounded-[var(--radius-md)] px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      mapScope === "world"
                        ? "bg-[var(--clay-black)] text-[var(--pure-white)] shadow-xs"
                        : "text-[var(--warm-charcoal)] hover:text-[var(--clay-black)]"
                    }`}
                  >
                    <MaterialIcon name="public" className="text-base" />
                    世界地图
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {mapScope === "china" && overseasOnlineCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setMapScope("world")}
                      className="text-xs font-medium text-[var(--slushie-800)] bg-[var(--slushie-500)]/15 hover:bg-[var(--slushie-500)]/25 px-2.5 py-1 rounded-full cursor-pointer"
                    >
                      另有 {overseasOnlineCount} 位海外学友 · 切世界地图查看 →
                    </button>
                  )}

                  <div className="inline-flex rounded-full bg-[var(--oat-light)] p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setDisplayMode("online_only")}
                      className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                        displayMode === "online_only"
                          ? "bg-[var(--pure-white)] text-[var(--clay-black)] font-semibold shadow-xs"
                          : "text-[var(--warm-charcoal)]"
                      }`}
                    >
                      仅实时在线
                    </button>
                    <button
                      type="button"
                      onClick={() => setDisplayMode("include_today")}
                      className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                        displayMode === "include_today"
                          ? "bg-[var(--pure-white)] text-[var(--clay-black)] font-semibold shadow-xs"
                          : "text-[var(--warm-charcoal)]"
                      }`}
                    >
                      含今日足迹
                    </button>
                  </div>
                </div>
              </div>

              {/* 考试科目筛选胶囊 */}
              <div className="flex flex-wrap items-center gap-1.5 mb-4">
                {EXAM_FILTER_OPTIONS.map((exam) => {
                  const active = selectedExam === exam.id;
                  return (
                    <button
                      key={exam.id}
                      type="button"
                      onClick={() => setSelectedExam(exam.id)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                        active
                          ? "bg-[var(--matcha-300)] border-[var(--matcha-500)] text-[var(--matcha-800)]"
                          : "bg-[var(--warm-cream)] border-[var(--oat-border)] text-[var(--warm-charcoal)] hover:border-[var(--matcha-400)]"
                      }`}
                    >
                      {exam.label}
                    </button>
                  );
                })}
              </div>

              {/* 本地内网访问时友好提示校准城市，避免误以为定位在其他省份 */}
              {myStatus?.isLocalDev && (
                <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-[var(--radius-lg)] border border-[var(--slushie-500)]/40 bg-[var(--slushie-500)]/10 px-3.5 py-2.5 text-xs text-[var(--clay-black)]">
                  <span>
                    当前通过本地内网（localhost）访问，无法从 <code className="font-mono">127.0.0.1</code> 自动识别省市，因此暂不在地图版图上打点。
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setLocationDialogOpen(true)}
                    className="shrink-0 h-7 rounded-full border-[var(--slushie-800)]/40 bg-[var(--pure-white)] text-xs font-semibold text-[var(--slushie-800)] hover:bg-[var(--matcha-50)]"
                  >
                    选择我的城市（如 江西·南昌市）
                  </Button>
                </div>
              )}

              {/* 本地矢量 GeoJSON 地图 */}
              <StudyWorldMap
                scope={mapScope}
                displayMode={displayMode}
                clusters={data?.cityClusters ?? []}
                selectedCity={selectedCity}
                onSelectCity={setSelectedCity}
              />

              {/* 热门城市聚合快速跳转胶囊 */}
              {data && data.cityClusters.length > 0 && (
                <div className="mt-4 pt-3 border-t border-[var(--oat-light)]">
                  <p className="text-xs font-semibold text-[var(--warm-charcoal)] mb-2">
                    活跃城市聚合（点击气泡或下方城市标签筛选学友）：
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedCity(null)}
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                        selectedCity === null
                          ? "bg-[var(--clay-black)] text-white border-[var(--clay-black)]"
                          : "bg-[var(--warm-cream)] text-[var(--warm-charcoal)] border-[var(--oat-border)] hover:border-[var(--clay-black)]"
                      }`}
                    >
                      全部城市 ({data.todayActiveCount})
                    </button>
                    {data.cityClusters.slice(0, 12).map((cluster) => {
                      const active = selectedCity === cluster.city;
                      return (
                        <button
                          key={cluster.key}
                          type="button"
                          onClick={() =>
                            setSelectedCity(active ? null : cluster.city)
                          }
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                            active
                              ? "bg-[var(--matcha-300)] text-[var(--matcha-800)] border-[var(--matcha-600)]"
                              : "bg-[var(--pure-white)] text-[var(--clay-black)] border-[var(--oat-border)] hover:border-[var(--matcha-400)]"
                          }`}
                        >
                          {cluster.onlineCount > 0 && (
                            <span className="size-1.5 rounded-full bg-[var(--matcha-600)]" />
                          )}
                          <span>{cluster.city}</span>
                          <span className="text-[11px] opacity-80">
                            {cluster.onlineCount > 0
                              ? `${cluster.onlineCount} 在线`
                              : `${cluster.todayCount} 今日`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* 右侧学友列表 */}
        <div className="lg:col-span-5 xl:col-span-4">
          <LearnerListPanel
            learners={data?.learners ?? []}
            currentUserId={session?.user?.id}
            selectedCity={selectedCity}
            onClearCity={() => setSelectedCity(null)}
            onlyOnline={onlyOnline}
            onToggleOnlyOnline={setOnlyOnline}
            isLoading={liveMapQuery.isLoading}
          />
        </div>
      </div>
      <LocationPickerDialog
        open={locationDialogOpen}
        onOpenChange={setLocationDialogOpen}
        currentCity={myStatus?.city}
        locationSource={myStatus?.locationSource}
        isLocalDev={myStatus?.isLocalDev}
      />
    </div>
  );
}
