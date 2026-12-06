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
import { Label } from "@labas/ui/components/label";
import { Button } from "@labas/ui/components/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@labas/ui/components/select";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

interface LocationPickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentCity?: string | null;
  locationSource?: "manual" | "unset";
}

export function LocationPickerDialog({
  open,
  onOpenChange,
  currentCity,
  locationSource,
}: LocationPickerDialogProps) {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"pick" | "custom">("pick");
  const [search, setSearch] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("江西省");
  const [customCity, setCustomCity] = useState("");

  const optionsQuery = useQuery({
    ...trpc.community.getLocationOptions.queryOptions(),
    enabled: open,
  });

  const updateLocationMutation = useMutation({
    ...trpc.community.updateLocation.mutationOptions(),
    onSuccess: async (res) => {
      toast.success(
        res.locationSource === "unset"
          ? "已清除所在城市"
          : `已设置所在城市：${res.province && res.province !== res.city ? `${res.province} · ` : ""}${res.city}`,
      );
      await queryClient.invalidateQueries({ queryKey: [["community"]] });
      onOpenChange(false);
    },
    onError: (err) => {
      toast.error(err.message || "更新所在城市失败，请稍后重试");
    },
  });

  const filteredGroups = useMemo(() => {
    const groups = optionsQuery.data?.groups ?? [];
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
  }, [optionsQuery.data?.groups, search]);

  const regions = optionsQuery.data?.regions ?? [];

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customCity.trim();
    if (!trimmed) {
      toast.error("请填写你的城市或地区名称");
      return;
    }
    updateLocationMutation.mutate({
      mode: "manual",
      region: selectedRegion,
      city: trimmed,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[var(--pure-white)] border-2 border-[var(--oat-border)] rounded-[var(--radius-xl)] max-w-xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="font-headline text-xl text-[var(--clay-black)] flex items-center gap-2">
            <MaterialIcon name="location_on" className="text-[var(--matcha-600)]" />
            设置我的所在城市
          </DialogTitle>
          <DialogDescription className="text-xs text-[var(--warm-charcoal)]">
            学习地图仅展示你本人主动选择或填写的城市，系统不会通过 IP 自动猜位置或暴露精确地址。
          </DialogDescription>
        </DialogHeader>

        {/* 模式切换 */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="inline-flex rounded-full bg-[var(--oat-light)] p-1 text-xs">
            <button
              type="button"
              onClick={() => setTab("pick")}
              className={`px-3 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                tab === "pick"
                  ? "bg-[var(--clay-black)] text-white"
                  : "text-[var(--warm-charcoal)] hover:text-[var(--clay-black)]"
              }`}
            >
              快速点选省市
            </button>
            <button
              type="button"
              onClick={() => setTab("custom")}
              className={`px-3 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                tab === "custom"
                  ? "bg-[var(--clay-black)] text-white"
                  : "text-[var(--warm-charcoal)] hover:text-[var(--clay-black)]"
              }`}
            >
              手动填写城市名称
            </button>
          </div>

          {locationSource === "manual" && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={updateLocationMutation.isPending}
              onClick={() => updateLocationMutation.mutate({ mode: "clear" })}
              className="h-8 px-2.5 text-xs text-[var(--warm-charcoal)] hover:text-[var(--pomegranate-600)]"
            >
              清除已设城市
            </Button>
          )}
        </div>

        {tab === "pick" ? (
          <>
            <div className="py-2">
              <Input
                aria-label="搜索省份或城市"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜索省份或城市，例如：江西、南昌、赣州、上海..."
                className="bg-[var(--warm-cream)] border-2 border-[var(--oat-border)] rounded-[var(--radius-lg)]"
              />
            </div>

            <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-4 py-1">
              {optionsQuery.isLoading ? (
                <div className="py-12 text-center text-sm text-[var(--warm-charcoal)]">
                  正在加载城市列表…
                </div>
              ) : filteredGroups.length === 0 ? (
                <div className="py-10 text-center text-sm text-[var(--warm-charcoal)]">
                  列表里没找到该城市？可以切换到上方「手动填写城市名称」直接输入。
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
                                region: item.province,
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
          </>
        ) : (
          <form onSubmit={handleSaveCustom} className="flex flex-col gap-4 py-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="region-select">所属省份 / 国家地区</Label>
              <Select
                value={selectedRegion}
                onValueChange={(val) => {
                  if (val) setSelectedRegion(val);
                }}
              >
                <SelectTrigger
                  id="region-select"
                  className="bg-[var(--warm-cream)] border-2 border-[var(--oat-border)] rounded-[var(--radius-lg)]"
                >
                  <SelectValue placeholder="选择所在省份或国家" />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  <SelectGroup>
                    {regions.map((region) => (
                      <SelectItem key={region.label} value={region.label}>
                        {region.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="custom-city-input">所在城市 / 区县名称</Label>
              <Input
                id="custom-city-input"
                value={customCity}
                onChange={(e) => setCustomCity(e.target.value)}
                maxLength={32}
                placeholder="例如：南昌市、赣州、景德镇、婺源县..."
                className="bg-[var(--warm-cream)] border-2 border-[var(--oat-border)] rounded-[var(--radius-lg)]"
              />
              <p className="text-[11px] text-[var(--warm-charcoal)]">
                提示：保存后将使用所填城市或所属省份行政中心位置在地图中点亮，不采集精确位置。
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="rounded-[var(--radius-lg)]"
              >
                取消
              </Button>
              <Button
                type="submit"
                disabled={updateLocationMutation.isPending || !customCity.trim()}
                className="bg-[var(--clay-black)] text-[var(--pure-white)] hover:bg-[var(--warm-charcoal)] rounded-[var(--radius-lg)]"
              >
                {updateLocationMutation.isPending ? "保存中..." : "保存并显示在地图"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
