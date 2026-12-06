import { Link } from "@tanstack/react-router";
import { Avatar } from "@/components/ui/Avatar";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { Button } from "@labas/ui/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "@labas/ui/components/card";

export interface LearnerItem {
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

interface LearnerListPanelProps {
  learners: LearnerItem[];
  currentUserId?: string;
  selectedCity: string | null;
  onClearCity: () => void;
  onlyOnline: boolean;
  onToggleOnlyOnline: (onlyOnline: boolean) => void;
  isLoading: boolean;
}

function formatRelativeTime(iso: string): string {
  const diffMin = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60_000));
  if (diffMin < 2) return "刚刚活跃";
  if (diffMin < 60) return `${diffMin} 分钟前`;
  const hours = Math.floor(diffMin / 60);
  return `${hours} 小时前`;
}

export function LearnerListPanel({
  learners,
  currentUserId,
  selectedCity,
  onClearCity,
  onlyOnline,
  onToggleOnlyOnline,
  isLoading,
}: LearnerListPanelProps) {
  const filtered = onlyOnline ? learners.filter((l) => l.isOnline) : learners;

  return (
    <Card className="clay-shadow bg-[var(--pure-white)] border-2 border-[var(--oat-border)] rounded-[var(--radius-xl)] flex flex-col h-full">
      <CardHeader className="pb-3 border-b border-[var(--oat-border)]">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="font-headline text-lg text-[var(--clay-black)] flex items-center gap-2">
            <MaterialIcon name="groups" className="text-xl text-[var(--matcha-600)]" />
            学友实时动态
          </CardTitle>
          <div className="inline-flex rounded-full bg-[var(--oat-light)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => onToggleOnlyOnline(false)}
              className={`px-2.5 py-1 rounded-full font-medium transition-colors cursor-pointer ${
                !onlyOnline
                  ? "bg-[var(--pure-white)] text-[var(--clay-black)] shadow-xs"
                  : "text-[var(--warm-charcoal)] hover:text-[var(--clay-black)]"
              }`}
            >
              全部
            </button>
            <button
              type="button"
              onClick={() => onToggleOnlyOnline(true)}
              className={`px-2.5 py-1 rounded-full font-medium transition-colors cursor-pointer ${
                onlyOnline
                  ? "bg-[var(--matcha-300)] text-[var(--matcha-800)] font-semibold"
                  : "text-[var(--warm-charcoal)] hover:text-[var(--clay-black)]"
              }`}
            >
              仅在线
            </button>
          </div>
        </div>

        {selectedCity && (
          <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-[var(--oat-light)]">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--matcha-800)] bg-[var(--matcha-100)] px-2.5 py-1 rounded-full">
              <MaterialIcon name="location_on" className="text-sm" />
              当前筛选：{selectedCity}
            </span>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={onClearCity}
              className="h-7 px-2 text-xs text-[var(--warm-charcoal)] hover:text-[var(--clay-black)]"
            >
              清除筛选
            </Button>
          </div>
        )}
      </CardHeader>

      <CardContent className="p-4 flex-1 overflow-y-auto max-h-[540px]">
        {isLoading ? (
          <div className="flex flex-col gap-3">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="h-20 rounded-[var(--radius-lg)] bg-[var(--oat-light)] animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-center px-4">
            <div className="size-14 rounded-full bg-[var(--oat-light)] flex items-center justify-center mb-3">
              <MaterialIcon name="school" className="text-2xl text-[var(--warm-silver)]" />
            </div>
            <p className="text-sm font-semibold text-[var(--clay-black)] mb-1">
              {selectedCity
                ? `${selectedCity} 暂无公开${onlyOnline ? "在线" : "活跃"}学友`
                : onlyOnline
                  ? "当前暂无公开实时在线学友"
                  : "今天还没有公开学习记录"}
            </p>
            <p className="text-xs text-[var(--warm-charcoal)] max-w-xs">
              所有学友均为真实用户，开启「公开学习状态」并开始做题或自习，即可点亮你所在的城市。
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filtered.map((learner) => {
              const isMe = learner.userId === currentUserId;
              const cityDisplay =
                learner.city === "未设置城市"
                  ? "未设置城市"
                  : learner.isLocalDev
                    ? "本地开发环境"
                    : learner.countryCode === "CN"
                      ? learner.city
                      : `${learner.countryName} · ${learner.city}`;

              return (
                <Link
                  key={learner.userId}
                  to="/profile/$userId"
                  params={{ userId: learner.userId }}
                  className="block group rounded-[var(--radius-lg)] border-2 border-[var(--oat-border)] bg-[var(--warm-cream)]/60 p-3.5 transition-all hover:border-[var(--matcha-400)] hover:bg-[var(--pure-white)]"
                >
                  <div className="flex items-start gap-3">
                    <div className="relative shrink-0">
                      <Avatar
                        src={learner.image}
                        name={learner.name}
                        size="md"
                      />
                      <span
                        title={learner.isOnline ? "实时在线" : "今日活跃"}
                        className={`absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full border-2 border-[var(--pure-white)] ${
                          learner.isOnline
                            ? "bg-[var(--matcha-600)]"
                            : "bg-[var(--warm-silver)]"
                        }`}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-sm font-bold text-[var(--clay-black)] truncate group-hover:text-[var(--matcha-800)]">
                            {learner.name}
                          </span>
                          {isMe && (
                            <span className="px-1.5 py-0.5 rounded bg-[var(--slushie-500)]/20 text-[var(--slushie-800)] text-[10px] font-bold shrink-0">
                              我
                            </span>
                          )}
                          {learner.isMember && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[var(--lemon-400)]/40 text-[var(--lemon-800)] text-[10px] font-bold shrink-0">
                              <MaterialIcon name="workspace_premium" className="text-[11px]" />
                              会员
                            </span>
                          )}
                        </div>
                        <span
                          className={`text-[11px] font-semibold shrink-0 ${
                            learner.isOnline
                              ? "text-[var(--matcha-700)]"
                              : "text-[var(--warm-silver)]"
                          }`}
                        >
                          {learner.isOnline ? "在线中" : formatRelativeTime(learner.lastActiveAt)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--warm-charcoal)] mb-1.5">
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[var(--warm-charcoal)] bg-[var(--oat-light)] px-2 py-0.5 rounded-full">
                          <MaterialIcon name="location_on" className="text-[12px]" />
                          {cityDisplay}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--matcha-800)] bg-[var(--matcha-100)] px-2 py-0.5 rounded-full">
                          {learner.activityLabel}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--warm-charcoal)]">
                        <span className="truncate">
                          {learner.progressSummary ?? "认真备考中"}
                        </span>
                        <span className="font-semibold text-[var(--clay-black)] shrink-0">
                          今日 {learner.todayMinutes} 分钟
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
