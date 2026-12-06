import { useEffect, useMemo, useRef, useState } from "react";
import * as echarts from "echarts/core";
import { GeoComponent, TooltipComponent } from "echarts/components";
import { EffectScatterChart, ScatterChart } from "echarts/charts";
import { CanvasRenderer } from "echarts/renderers";
import { Button } from "@labas/ui/components/button";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { WORLD_COUNTRY_NAME_ZH } from "./world-name-map";

echarts.use([
  GeoComponent,
  TooltipComponent,
  EffectScatterChart,
  ScatterChart,
  CanvasRenderer,
]);

export type MapScope = "china" | "world";
export type PresenceDisplayMode = "online_only" | "include_today";

export interface MapCityCluster {
  key: string;
  city: string;
  province: string;
  countryCode: string;
  countryName: string;
  lat: number;
  lng: number;
  isLocalDev: boolean;
  onlineCount: number;
  todayCount: number;
  topExamTypes: string[];
}

interface StudyWorldMapProps {
  scope: MapScope;
  displayMode: PresenceDisplayMode;
  clusters: MapCityCluster[];
  selectedCity: string | null;
  onSelectCity: (city: string | null) => void;
}

const registeredMaps = new Set<string>();

type GeoJsonFeature = {
  type: string;
  properties?: Record<string, unknown>;
  geometry?: unknown;
};

type GeoJsonFeatureCollection = {
  type: "FeatureCollection";
  features: GeoJsonFeature[];
};

async function ensureMapRegistered(scope: MapScope): Promise<void> {
  if (registeredMaps.has(scope)) return;

  if (scope === "china") {
    const rawModule = await import("@/assets/maps/china.json");
    const raw = (rawModule.default ?? rawModule) as unknown as GeoJsonFeatureCollection;
    const normalized: GeoJsonFeatureCollection = {
      type: "FeatureCollection",
      features: raw.features.map((feature) => {
        const props = feature.properties ?? {};
        if (props.adcode === "100000_JD" && !props.name) {
          return {
            ...feature,
            properties: {
              ...props,
              name: "南海诸岛",
            },
          };
        }
        return feature;
      }),
    };
    echarts.registerMap("china", normalized as unknown as Parameters<typeof echarts.registerMap>[1]);
    registeredMaps.add("china");
    return;
  }

  const rawModule = await import("@/assets/maps/world.json");
  const raw = (rawModule.default ?? rawModule) as unknown as GeoJsonFeatureCollection;
  echarts.registerMap("world", raw as unknown as Parameters<typeof echarts.registerMap>[1]);
  registeredMaps.add("world");
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function StudyWorldMap({
  scope,
  displayMode,
  clusters,
  selectedCity,
  onSelectCity,
}: StudyWorldMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);
  const onSelectCityRef = useRef(onSelectCity);
  onSelectCityRef.current = onSelectCity;
  const selectedCityRef = useRef(selectedCity);
  selectedCityRef.current = selectedCity;

  const [mapReady, setMapReady] = useState(() => registeredMaps.has(scope));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [resetTick, setResetTick] = useState(0);

  const visibleClusters = useMemo(() => {
    return clusters.filter((cluster) => {
      if (scope === "china" && cluster.countryCode !== "CN" && !cluster.isLocalDev) {
        return false;
      }
      if (displayMode === "online_only") {
        return cluster.onlineCount > 0;
      }
      return cluster.onlineCount > 0 || cluster.todayCount > 0;
    });
  }, [clusters, scope, displayMode]);

  useEffect(() => {
    let active = true;
    setLoadError(null);

    if (registeredMaps.has(scope)) {
      setMapReady(true);
      return;
    }

    setMapReady(false);
    ensureMapRegistered(scope)
      .then(() => {
        if (active) setMapReady(true);
      })
      .catch(() => {
        if (active) setLoadError("地图资源加载失败，请刷新重试");
      });

    return () => {
      active = false;
    };
  }, [scope]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const chart = echarts.init(el);
    chartRef.current = chart;

    const handleClick = (params: { data?: unknown }) => {
      const data = params.data as { city?: string } | undefined;
      if (!data?.city) return;
      onSelectCityRef.current(
        selectedCityRef.current === data.city ? null : data.city,
      );
    };
    chart.on("click", handleClick);

    const observer = new ResizeObserver(() => {
      chart.resize();
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      chart.off("click", handleClick);
      chart.dispose();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart || !mapReady) return;

    const onlinePoints = visibleClusters
      .filter((c) => c.onlineCount > 0)
      .map((c) => {
        const isSelected = selectedCity === c.city;
        const size = Math.min(16 + Math.sqrt(c.onlineCount) * 8, 42);
        return {
          name: c.city,
          city: c.city,
          countryName: c.countryName,
          province: c.province,
          isLocalDev: c.isLocalDev,
          onlineCount: c.onlineCount,
          todayCount: c.todayCount,
          topExamTypes: c.topExamTypes,
          value: [c.lng, c.lat, c.onlineCount],
          symbolSize: isSelected ? size + 6 : size,
          itemStyle: {
            color: isSelected
              ? "#02492a"
              : c.isLocalDev
                ? "#0089ad"
                : "#078a52",
            borderColor: "#ffffff",
            borderWidth: isSelected ? 3 : 2,
            shadowBlur: 12,
            shadowColor: c.isLocalDev
              ? "rgba(0, 137, 173, 0.45)"
              : "rgba(7, 138, 82, 0.45)",
          },
        };
      });

    const todayOnlyPoints =
      displayMode === "include_today"
        ? visibleClusters
            .filter((c) => c.onlineCount === 0 && c.todayCount > 0)
            .map((c) => {
              const isSelected = selectedCity === c.city;
              const size = Math.min(12 + Math.sqrt(c.todayCount) * 5, 28);
              return {
                name: c.city,
                city: c.city,
                countryName: c.countryName,
                province: c.province,
                isLocalDev: c.isLocalDev,
                onlineCount: 0,
                todayCount: c.todayCount,
                topExamTypes: c.topExamTypes,
                value: [c.lng, c.lat, c.todayCount],
                symbolSize: isSelected ? size + 4 : size,
                itemStyle: {
                  color: isSelected ? "#9d6a09" : "#d08a11",
                  borderColor: "#ffffff",
                  borderWidth: 2,
                },
              };
            })
        : [];

    const option: echarts.EChartsCoreOption = {
      backgroundColor: "transparent",
      tooltip: {
        trigger: "item",
        confine: true,
        backgroundColor: "rgba(255, 255, 255, 0.96)",
        borderColor: "#dad4c8",
        borderWidth: 1,
        padding: [10, 14],
        textStyle: {
          color: "#111111",
          fontSize: 12,
        },
        formatter: (rawParams: unknown) => {
          const params = rawParams as {
            componentType?: string;
            name?: string;
            data?: {
              city?: string;
              countryName?: string;
              province?: string;
              isLocalDev?: boolean;
              onlineCount?: number;
              todayCount?: number;
              topExamTypes?: string[];
            };
          };

          if (params.data?.city) {
            const d = params.data;
            const regionLabel = d.isLocalDev
              ? "本地内网调试环境"
              : [d.countryName, d.province && d.province !== d.city ? d.province : ""]
                  .filter(Boolean)
                  .join(" · ");
            const exams =
              d.topExamTypes && d.topExamTypes.length > 0
                ? `<div style="margin-top:4px;color:#55534e;">热门科目：${escapeHtml(d.topExamTypes.join(" / "))}</div>`
                : "";
            return `
              <div style="min-width:140px;">
                <div style="font-weight:700;font-size:13px;color:#000;">${escapeHtml(d.city ?? "")}</div>
                <div style="color:#777;font-size:11px;margin-bottom:6px;">${escapeHtml(regionLabel)}</div>
                <div>实时在线：<strong style="color:#078a52;">${d.onlineCount ?? 0} 人</strong></div>
                <div>今日活跃：<strong>${d.todayCount ?? 0} 人</strong></div>
                ${exams}
                <div style="margin-top:5px;color:#078a52;font-size:11px;">点击气泡筛选该城学友</div>
              </div>
            `;
          }

          if (params.componentType === "geo" && params.name && params.name !== "南海诸岛") {
            return `<span style="font-weight:600;">${escapeHtml(params.name)}</span>`;
          }
          return "";
        },
      },
      geo: {
        map: scope,
        roam: true,
        center: scope === "china" ? [104.5, 35.8] : [16, 20],
        zoom: scope === "china" ? 1.24 : 1.18,
        scaleLimit: { min: 0.9, max: 6 },
        nameMap: scope === "world" ? WORLD_COUNTRY_NAME_ZH : undefined,
        itemStyle: {
          areaColor: "#f3efe6",
          borderColor: "#cfc6b6",
          borderWidth: 0.9,
        },
        emphasis: {
          label: { show: false },
          itemStyle: {
            areaColor: "#e3f9ec",
            borderColor: "#31a96e",
          },
        },
        regions:
          scope === "china"
            ? [
                {
                  name: "南海诸岛",
                  itemStyle: {
                    areaColor: "transparent",
                    borderColor: "#9f9b93",
                    borderWidth: 1,
                  },
                  emphasis: {
                    disabled: true,
                  },
                },
              ]
            : undefined,
      },
      series: [
        {
          name: "实时在线",
          type: "effectScatter",
          coordinateSystem: "geo",
          zlevel: 3,
          rippleEffect: {
            brushType: "stroke",
            scale: 2.8,
            period: 4,
          },
          label: {
            show: true,
            position: "right",
            distance: 6,
            formatter: (raw: unknown) => {
              const p = raw as { data?: { city?: string; onlineCount?: number } };
              return p.data?.city ? `${p.data.city} · ${p.data.onlineCount ?? 0}` : "";
            },
            color: "#02492a",
            backgroundColor: "rgba(255, 255, 255, 0.9)",
            borderColor: "#84e7a5",
            borderWidth: 1,
            borderRadius: 999,
            padding: [3, 8],
            fontSize: 11,
            fontWeight: 700,
          },
          data: onlinePoints,
        },
        {
          name: "今日活跃",
          type: "scatter",
          coordinateSystem: "geo",
          zlevel: 2,
          label: {
            show: true,
            position: "right",
            distance: 5,
            formatter: (raw: unknown) => {
              const p = raw as { data?: { city?: string; todayCount?: number } };
              return p.data?.city ? `${p.data.city} (${p.data.todayCount ?? 0})` : "";
            },
            color: "#9d6a09",
            backgroundColor: "rgba(255, 255, 255, 0.85)",
            borderColor: "#f8cc65",
            borderWidth: 1,
            borderRadius: 999,
            padding: [2, 6],
            fontSize: 10,
            fontWeight: 600,
          },
          data: todayOnlyPoints,
        },
      ],
    };

    chart.setOption(option, true);
  }, [mapReady, scope, displayMode, visibleClusters, selectedCity, resetTick]);

  return (
    <div className="relative w-full h-[380px] sm:h-[440px] lg:h-[500px] rounded-[var(--radius-xl)] bg-gradient-to-b from-[#f5f8fa] to-[#faf9f7] border-2 border-[var(--oat-border)] overflow-hidden">
      <div ref={containerRef} className="w-full h-full" />

      {!mapReady && !loadError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[var(--warm-cream)]/80 backdrop-blur-xs">
          <MaterialIcon
            name="public"
            className="text-4xl text-[var(--matcha-600)] animate-pulse mb-2"
          />
          <p className="text-sm font-medium text-[var(--warm-charcoal)]">
            正在加载本地矢量地图…
          </p>
        </div>
      )}

      {loadError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[var(--warm-cream)]/90 p-6 text-center">
          <MaterialIcon name="error_outline" className="text-4xl text-[var(--pomegranate-600)] mb-2" />
          <p className="text-sm font-semibold text-[var(--clay-black)]">{loadError}</p>
        </div>
      )}

      {/* 图例与重置视角悬浮条 */}
      <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto inline-flex flex-wrap items-center gap-3 rounded-full bg-[var(--pure-white)]/92 backdrop-blur-xs border border-[var(--oat-border)] px-3 py-1.5 text-xs text-[var(--warm-charcoal)] shadow-xs">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-[var(--matcha-600)] animate-pulse" />
            实时在线城市
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-[var(--slushie-800)]" />
            本地开发环境
          </span>
          {displayMode === "include_today" && (
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-[var(--lemon-700)]" />
              今日活跃足迹
            </span>
          )}
        </div>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setResetTick((v) => v + 1)}
          aria-label="重置地图视角"
          className="pointer-events-auto h-8 rounded-full bg-[var(--pure-white)]/92 border-[var(--oat-border)] text-xs text-[var(--clay-black)] hover:bg-[var(--oat-light)]"
        >
          <MaterialIcon name="center_focus_strong" className="text-sm mr-1" />
          重置视角
        </Button>
      </div>
    </div>
  );
}
