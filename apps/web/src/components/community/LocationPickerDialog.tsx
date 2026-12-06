import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { trpc } from "@/utils/trpc";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@labas/ui/components/dialog";
import { Input } from "@labas/ui/components/input";
import { Button } from "@labas/ui/components/button";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

interface LocationPickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentCity?: string | null;
  locationSource?: "manual" | "ip";
  isLocalDev?: boolean;
}

export function LocationPickerDialog({
  open,
  onOpenChange,
  currentCity,
  locationSource,
  isLocalDev,
}: LocationPickerDialogProps) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");

  const optionsQuery = useQuery({
    ...trpc.community.getLocationOptions.queryOptions(),
    enabled: open,
  });

  const updateLocationMutation = useMutation({
    ...trpc.community.updateLocation.mutationOptions(),
    onSuccess: async (res) => {
      toast.success(
        res.isLocalDev
          ? "已恢复自动 IP 识别（当前为本地内网环境）"
          : `已将学习广场所在城市设为：${res.province && res.province !== res.city ? `${res.province} · ` : ""}${res.city}`,
      );
      await queryClient.invalidateQueries({ queryKey: [["community"]] });
      onOpenChange(false);
    },
    onError: () => {
      toast.error("更新所在城市失败，请稍后重试");
    },
  });

  const filteredGroups = useMemo(() => {
    const groups = optionsQuery.data ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return groups;

    return groups
      .map((g) => {
        const groupMatch = g.group.toLowerCase().includes(q);
        const items = groupMatch
          ? g.items
          : g.items.filter(
              (item) =>
                item.city.toLowerCase().includes(q) ||
                item.province.toLowerCase().includes(q) ||
                item.countryName.toLowerCase().includes(q),
            );
        return { ...g, items };
      })
      .filter((g) => g.items.length > 0);
  }, [optionsQuery.data, search]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[var(--pure-white)] border-2 border-[var(--oat-border)] rounded-[var(--radius-xl)] max-w-xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="font-headline text-xl text-[var(--clay-black)] flex items-center gap-2">
            <MaterialIcon name="location_on" className="text-[var(--matcha-600)]" />
            校准所在城市
          </DialogTitle>
          <DialogDescription className="text-xs text-[var(--warm-charcoal)]">
            {isLocalDev
              ? "当前为本地 localhost 访问，无法从 127.0.0.1 自动识别省市。选择你的常驻城市即可在地图对应位置点亮坐标；仅使用城市行政中心点，绝不暴露精确地址。"
              : "如果公网 IP 跨省漂移或希望指定常驻城市，可在此手动选择；只保存城市行政中心坐标。"}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 py-2">
          <Input
            aria-label="搜索省份或城市"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索省份或城市，例如：江西、南昌、赣州、上海..."
            className="flex-1 bg-[var(--warm-cream)] border-2 border-[var(--oat-border)] rounded-[var(--radius-lg)]"
          />
          {locationSource === "manual" && (
            <Button
              type="button"
              variant="outline"
              disabled={updateLocationMutation.isPending}
              onClick={() => updateLocationMutation.mutate({ mode: "auto" })}
              className="shrink-0 rounded-[var(--radius-lg)] border-2 border-[var(--oat-border)] text-xs"
            >
              <MaterialIcon name="my_location" className="text-sm mr-1" />
              恢复自动 IP 识别
            </Button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-4 py-2">
          {optionsQuery.isLoading ? (
            <div className="py-12 text-center text-sm text-[var(--warm-charcoal)]">
              正在加载城市列表…
            </div>
          ) : filteredGroups.length === 0 ? (
            <div className="py-10 text-center text-sm text-[var(--warm-charcoal)]">
              未找到匹配的城市，请换个关键词（如省名或地级市名）。
            </div>
          ) : (
            filteredGroups.map((group) => (
              <div key={group.group} className="flex flex-col gap-2">
                <p className="text-xs font-bold text-[var(--warm-charcoal)] px-1">
                  {group.group}
                </p>
                <div className="flex flex-wrap gap-2">
                  {group.items.map((item) => {
                    const active =
                      locationSource === "manual" && currentCity === item.city;
                    return (
                      <button
                        key={`${item.countryCode}-${item.city}`}
                        type="button"
                        disabled={updateLocationMutation.isPending}
                        onClick={() =>
                          updateLocationMutation.mutate({
                            mode: "manual",
                            city: item.city,
                          })
                        }
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? "bg-[var(--matcha-300)] border-[var(--matcha-600)] text-[var(--matcha-800)]"
                            : "bg-[var(--warm-cream)] border-[var(--oat-border)] text-[var(--clay-black)] hover:border-[var(--matcha-400)] hover:bg-[var(--matcha-50)]"
                        }`}
                      >
                        {item.city}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
