import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { BrandLogo } from "@/components/BrandLogo";

function PreviewWindowFrame({
  title,
  urlPath,
  children,
}: {
  title: string;
  urlPath: string;
  children: React.ReactNode;
}) {
  return (
    <div className="w-full h-full bg-[var(--warm-cream)] text-left flex flex-col overflow-hidden select-none">
      {/* Mini app browser bar */}
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[var(--pure-white)] border-b border-[var(--oat-border)]">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1 shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--pomegranate-400)]/70" />
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--lemon-400)]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--matcha-500)]" />
          </div>
          <BrandLogo className="h-5 w-[72px] ml-1 shrink-0" />
          <span className="text-[11px] font-semibold text-[var(--clay-black)] truncate hidden sm:inline">
            {title}
          </span>
        </div>
        <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[var(--oat-light)] text-[var(--warm-charcoal)] truncate">
          {urlPath}
        </span>
      </div>
      <div className="flex-1 p-3 sm:p-4 overflow-hidden">{children}</div>
    </div>
  );
}

/** Real /generate AI exam builder UI preview */
export function GenerateUiPreview() {
  return (
    <PreviewWindowFrame title="AI 出题 · 真实考纲组卷" urlPath="/generate">
      <div className="grid grid-cols-12 gap-3 h-full">
        <div className="col-span-12 md:col-span-8 flex flex-col gap-2.5">
          {/* Exam selector chips */}
          <div className="bg-[var(--pure-white)] rounded-xl border border-[var(--oat-border)] p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-[var(--clay-black)]">1. 选择考试与科目</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--matcha-300)]/50 text-[var(--matcha-800)] font-semibold">
                单科专项 · 100% 匹配
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {["IELTS Academic", "TOEFL iBT", "JLPT N2", "HSK 4", "TOPIK II"].map((e, idx) => (
                <span
                  key={e}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border ${
                    idx === 0
                      ? "bg-[var(--clay-black)] text-[var(--pure-white)] border-[var(--clay-black)]"
                      : "bg-[var(--warm-cream)] text-[var(--warm-charcoal)] border-[var(--oat-border)]"
                  }`}
                >
                  {e}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { name: "阅读 · 真题 40 题", active: true },
                { name: "听力 · 真题 40 题", active: false },
                { name: "写作 · 真题 2 题", active: false },
                { name: "口语 · 真题 3 题", active: false },
              ].map((sec) => (
                <span
                  key={sec.name}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-medium border ${
                    sec.active
                      ? "bg-[var(--matcha-300)] text-[var(--matcha-800)] border-[var(--matcha-500)] font-bold"
                      : "bg-[var(--pure-white)] text-[var(--warm-charcoal)] border-[var(--oat-border)]"
                  }`}
                >
                  {sec.name}
                </span>
              ))}
            </div>
          </div>

          {/* Difficulty score bands & count presets */}
          <div className="grid grid-cols-2 gap-2.5 flex-1">
            <div className="bg-[var(--pure-white)] rounded-xl border border-[var(--oat-border)] p-3">
              <span className="text-[11px] font-bold text-[var(--clay-black)] block mb-2">
                2. 官方分数段难度
              </span>
              <div className="space-y-1.5">
                {[
                  { tier: "中级", score: "6.0–7.0 分", active: false },
                  { tier: "高级", score: "7.0–8.0 分", active: true },
                  { tier: "专家级", score: "8.0–9.0 分", active: false },
                ].map((b) => (
                  <div
                    key={b.tier}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[10px] border ${
                      b.active
                        ? "bg-[var(--clay-black)] text-[var(--pure-white)] border-[var(--clay-black)]"
                        : "bg-[var(--warm-cream)] text-[var(--clay-black)] border-[var(--oat-border)]"
                    }`}
                  >
                    <span className="font-semibold">{b.tier}</span>
                    <span className={b.active ? "text-[var(--matcha-300)] font-bold" : "text-[var(--matcha-800)]"}>
                      {b.score}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-[var(--pure-white)] rounded-xl border border-[var(--oat-border)] p-3">
              <span className="text-[11px] font-bold text-[var(--clay-black)] block mb-2">
                3. 真实题量预设
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { q: "5 题", desc: "快速热身" },
                  { q: "13 题", desc: "单篇精练" },
                  { q: "20 题", desc: "半套模考" },
                  { q: "40 题", desc: "完整单科真题", active: true },
                ].map((p) => (
                  <div
                    key={p.q}
                    className={`p-2 rounded-lg border text-center ${
                      p.active
                        ? "bg-[var(--clay-black)] text-[var(--pure-white)] border-[var(--clay-black)]"
                        : "bg-[var(--warm-cream)] text-[var(--clay-black)] border-[var(--oat-border)]"
                    }`}
                  >
                    <div className="text-[11px] font-bold">{p.q}</div>
                    <div className={`text-[9px] ${p.active ? "text-white/75" : "text-[var(--warm-charcoal)]"}`}>
                      {p.desc}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Blueprint Card */}
        <div className="hidden md:flex col-span-4 bg-[var(--pure-white)] rounded-xl border border-[var(--oat-border)] p-3 flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--clay-black)] pb-2 border-b border-[var(--oat-border)]">
              <MaterialIcon name="analytics" className="text-sm text-[var(--matcha-600)]" />
              出题方案
            </div>
            <div className="mt-2.5 space-y-2 text-[10px]">
              <div className="flex justify-between">
                <span className="text-[var(--warm-charcoal)]">考试</span>
                <span className="font-bold text-[var(--clay-black)]">IELTS Academic</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--warm-charcoal)]">科目</span>
                <span className="font-bold text-[var(--clay-black)]">阅读</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--warm-charcoal)]">目标分</span>
                <span className="font-bold text-[var(--matcha-800)]">7.0–8.0 分</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--warm-charcoal)]">预计耗时</span>
                <span className="font-bold text-[var(--clay-black)]">约 60 分钟</span>
              </div>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 pt-2 border-t border-[var(--oat-border)]">
            <img src="/brand/duncan-idea.png" alt="Duncan" className="w-9 h-9 object-contain shrink-0" />
            <div className="flex-1 rounded-lg bg-[var(--clay-black)] text-[var(--pure-white)] py-2 text-center text-[11px] font-bold">
              生成并开始
            </div>
          </div>
        </div>
      </div>
    </PreviewWindowFrame>
  );
}

/** Real /bank & /packages question bank & set builder UI preview */
export function BankUiPreview() {
  return (
    <PreviewWindowFrame title="题库与组卷中心" urlPath="/bank?tab=public">
      <div className="flex flex-col gap-2.5 h-full">
        {/* Filter bar */}
        <div className="flex items-center justify-between gap-2 bg-[var(--pure-white)] rounded-xl border border-[var(--oat-border)] px-3 py-2">
          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-lg bg-[var(--clay-black)] text-[var(--pure-white)] text-[10px] font-bold">
              公开题库
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[var(--oat-light)] text-[var(--warm-charcoal)] text-[10px]">
              我的题目
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-[var(--warm-charcoal)]">
            <span className="px-2 py-0.5 rounded-full bg-[var(--matcha-300)]/40 text-[var(--matcha-800)] font-semibold">
              IELTS · 阅读
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[var(--oat-light)]">已选 13 题</span>
          </div>
        </div>

        {/* Question list cards */}
        <div className="space-y-2 flex-1">
          {[
            {
              tag: "判断 / 未提及",
              badge: "公开",
              title: "Urban Microclimates & Vertical Forests in Modern Architecture",
              meta: "IELTS Academic · 6.5–7.5 分 · 已入套题",
            },
            {
              tag: "单项选择",
              badge: "精选",
              title: "The Cognitive Impact of Bilingualism on Executive Control",
              meta: "TOEFL iBT · 91–108 分 · 含详细中文解析",
            },
            {
              tag: "语法 / 语境填空",
              badge: "公开",
              title: "敬語とビジネスメールの適切な表現（职场敬语书信）",
              meta: "JLPT N2 · 116–138/180 分 · 词汇与文法",
            },
          ].map((item, i) => (
            <div
              key={i}
              className="bg-[var(--pure-white)] rounded-xl border border-[var(--oat-border)] p-2.5 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="px-2 py-0.5 rounded-full bg-[var(--slushie-500)]/15 text-[var(--slushie-800)] text-[9px] font-bold">
                    {item.tag}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[var(--matcha-300)] text-[var(--matcha-800)] text-[9px] font-bold">
                    {item.badge}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-[var(--clay-black)] truncate">{item.title}</p>
                <p className="text-[9px] text-[var(--warm-charcoal)] truncate">{item.meta}</p>
              </div>
              <span className="shrink-0 w-7 h-7 rounded-lg bg-[var(--matcha-300)]/40 text-[var(--matcha-800)] flex items-center justify-center">
                <MaterialIcon name="add_circle" className="text-sm" />
              </span>
            </div>
          ))}
        </div>
      </div>
    </PreviewWindowFrame>
  );
}

/** Real /package/$id/take timed exam UI preview */
export function MockExamUiPreview() {
  return (
    <PreviewWindowFrame title="沉浸式模拟考场" urlPath="/package/mock/attempt">
      <div className="flex flex-col gap-2.5 h-full">
        {/* Top Exam Timer Header */}
        <div className="flex items-center justify-between bg-[var(--pure-white)] rounded-xl border border-[var(--oat-border)] px-3 py-2">
          <span className="text-[11px] font-bold text-[var(--clay-black)] truncate">
            IELTS Academic · 阅读专项模考 (第 4 / 13 题)
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--matcha-300)] text-[var(--matcha-800)] text-[10px] font-mono font-bold">
            <MaterialIcon name="timer" className="text-xs" />
            18:42
          </span>
        </div>

        {/* Split Passage + Question Area */}
        <div className="grid grid-cols-12 gap-2.5 flex-1 min-h-0">
          <div className="col-span-6 bg-[var(--pure-white)] rounded-xl border border-[var(--oat-border)] p-3 overflow-hidden">
            <p className="text-[10px] font-bold text-[var(--matcha-800)] mb-1">Reading Passage</p>
            <p className="text-[10px] leading-relaxed text-[var(--clay-black)]">
              Coastal kelp forests absorb carbon dioxide up to twenty times faster than terrestrial forests, yet warming ocean currents have reduced canopy density across temperate reefs...
            </p>
            <p className="text-[9px] leading-relaxed text-[var(--warm-charcoal)] mt-1.5">
              Researchers in Tasmania deployed cold-water spore banks to restore heat-tolerant strains along degraded shorelines.
            </p>
          </div>
          <div className="col-span-6 bg-[var(--pure-white)] rounded-xl border border-[var(--oat-border)] p-3 flex flex-col justify-between">
            <div>
              <p className="text-[10px] font-bold text-[var(--clay-black)] mb-1.5">
                Q4. What is the primary purpose of the Tasmanian spore banks?
              </p>
              <div className="space-y-1">
                {[
                  "A. To harvest kelp for commercial biofuel",
                  "B. To reintroduce heat-resilient kelp strains",
                  "C. To measure deep-sea current velocity",
                ].map((opt, idx) => (
                  <div
                    key={opt}
                    className={`px-2 py-1 rounded-lg border text-[9px] ${
                      idx === 1
                        ? "bg-[var(--matcha-300)]/45 border-[var(--matcha-600)] text-[var(--matcha-800)] font-bold"
                        : "bg-[var(--warm-cream)] border-[var(--oat-border)] text-[var(--warm-charcoal)]"
                    }`}
                  >
                    {opt}
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between pt-1.5 border-t border-[var(--oat-border)] text-[9px] text-[var(--warm-charcoal)]">
              <span>自动保存作答</span>
              <span className="px-2 py-0.5 rounded bg-[var(--clay-black)] text-[var(--pure-white)] font-semibold">
                下一题 →
              </span>
            </div>
          </div>
        </div>
      </div>
    </PreviewWindowFrame>
  );
}

/** Compact real UI snapshots for the 6-card grid */
export function MiniFeatureSnapshot({ kind }: { kind: "ai" | "bank" | "exam" | "analytics" | "vocab" | "community" }) {
  if (kind === "ai") {
    return (
      <div className="w-full h-full rounded-2xl bg-[var(--warm-cream)] border border-[var(--oat-border)] p-3 flex flex-col justify-between text-left">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--clay-black)] text-[var(--pure-white)]">
            IELTS · 阅读
          </span>
          <span className="text-[10px] font-bold text-[var(--matcha-800)]">7.0–8.0 分</span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 my-2">
          {["5 题热身", "20 题半套", "40 题整卷"].map((label, idx) => (
            <div
              key={label}
              className={`rounded-lg p-1.5 text-center text-[10px] font-semibold border ${
                idx === 2
                  ? "bg-[var(--matcha-300)] text-[var(--matcha-800)] border-[var(--matcha-500)]"
                  : "bg-[var(--pure-white)] text-[var(--warm-charcoal)] border-[var(--oat-border)]"
              }`}
            >
              {label}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between bg-[var(--pure-white)] rounded-lg px-2.5 py-1.5 border border-[var(--oat-border)]">
          <span className="text-[10px] text-[var(--warm-charcoal)]">判断 / 匹配 / 填空已配齐</span>
          <img src="/brand/duncan-idea.png" alt="" className="w-7 h-7 object-contain" />
        </div>
      </div>
    );
  }

  if (kind === "bank") {
    return (
      <div className="w-full h-full rounded-2xl bg-[var(--warm-cream)] border border-[var(--oat-border)] p-3 flex flex-col justify-between text-left">
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-bold text-[var(--clay-black)]">公开题库 & 套题</span>
          <span className="px-2 py-0.5 rounded-full bg-[var(--matcha-300)] text-[var(--matcha-800)] font-semibold">
            会员无限刷
          </span>
        </div>
        <div className="space-y-1.5 my-1.5">
          {["托福 TPO 学术阅读专项 · 14 题", "JLPT N2 听力高频对话 · 20 题"].map((t) => (
            <div key={t} className="bg-[var(--pure-white)] rounded-lg px-2.5 py-1.5 border border-[var(--oat-border)] text-[10px] font-medium text-[var(--clay-black)] truncate">
              {t}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between text-[10px] text-[var(--matcha-800)] font-semibold">
          <span>支持自建组合练习套题</span>
          <MaterialIcon name="library_add_check" className="text-sm" />
        </div>
      </div>
    );
  }

  if (kind === "exam") {
    return (
      <div className="w-full h-full rounded-2xl bg-[var(--warm-cream)] border border-[var(--oat-border)] p-3 flex flex-col justify-between text-left">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-[var(--clay-black)]">全真限时模考</span>
          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[var(--slushie-500)]/20 text-[var(--slushie-800)]">
            42:15
          </span>
        </div>
        <div className="bg-[var(--pure-white)] rounded-lg p-2 border border-[var(--oat-border)] text-[10px] space-y-1 my-1.5">
          <div className="font-semibold text-[var(--clay-black)]">Q8. Author's Attitude (YES / NO / NG)</div>
          <div className="flex gap-1.5">
            {["YES", "NO", "NOT GIVEN"].map((ans, idx) => (
              <span
                key={ans}
                className={`px-2 py-0.5 rounded border text-[9px] font-bold ${
                  idx === 0
                    ? "bg-[var(--matcha-300)] border-[var(--matcha-600)] text-[var(--matcha-800)]"
                    : "bg-[var(--warm-cream)] border-[var(--oat-border)] text-[var(--warm-charcoal)]"
                }`}
              >
                {ans}
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between text-[10px] text-[var(--warm-charcoal)]">
          <span>交卷即出客观题分与解析</span>
          <img src="/brand/duncan-think.png" alt="" className="w-7 h-7 object-contain" />
        </div>
      </div>
    );
  }

  if (kind === "analytics") {
    return (
      <div className="w-full h-full rounded-2xl bg-[var(--warm-cream)] border border-[var(--oat-border)] p-3 flex flex-col justify-between text-left">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-[var(--clay-black)]">正确率与薄弱追踪</span>
          <span className="text-xs font-extrabold text-[var(--matcha-700)]">84% 正确率</span>
        </div>
        <div className="space-y-1.5 my-1.5">
          {[
            { label: "IELTS 阅读 · 细节理解", pct: "88%" },
            { label: "IELTS 听力 · 地图填空", pct: "72%" },
            { label: "TOPIK II · 写作图表", pct: "79%" },
          ].map((row) => (
            <div key={row.label} className="space-y-0.5">
              <div className="flex justify-between text-[9px] text-[var(--warm-charcoal)]">
                <span>{row.label}</span>
                <span className="font-bold text-[var(--clay-black)]">{row.pct}</span>
              </div>
              <div className="h-1.5 rounded-full bg-[var(--oat-border)] overflow-hidden">
                <div className="h-full rounded-full bg-[var(--matcha-500)]" style={{ width: row.pct }} />
              </div>
            </div>
          ))}
        </div>
        <div className="text-[10px] text-[var(--matcha-800)] font-semibold">自动汇总历史错题与用时</div>
      </div>
    );
  }

  if (kind === "vocab") {
    return (
      <div className="w-full h-full rounded-2xl bg-[var(--warm-cream)] border border-[var(--oat-border)] p-3 flex flex-col justify-between text-left">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-[var(--clay-black)]">语境词汇 & 作文口语批改</span>
          <img src="/brand/duncan-like.png" alt="" className="w-7 h-7 object-contain" />
        </div>
        <div className="bg-[var(--pure-white)] rounded-lg p-2 border border-[var(--oat-border)] text-[10px] space-y-1 my-1.5">
          <div className="font-bold text-[var(--matcha-800)]">AI 写作逐维评分 · Band 7.5</div>
          <p className="text-[9px] text-[var(--warm-charcoal)] line-clamp-2">
            任务回应完整，句式衔接自然；建议将“very important”升级为“pivotal / indispensable”。
          </p>
        </div>
        <div className="text-[10px] text-[var(--warm-charcoal)]">附参考高分范文与简体中文解析</div>
      </div>
    );
  }

  return (
    <div className="w-full h-full rounded-2xl bg-[var(--warm-cream)] border border-[var(--oat-border)] p-3 flex flex-col justify-between text-left">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold text-[var(--clay-black)]">学习广场 · 双地图实时学友</span>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--matcha-300)] text-[var(--matcha-800)] font-bold">
          中国 / 世界地图
        </span>
      </div>
      <div className="space-y-1.5 my-1.5">
        {[
          { city: "江西 · 南昌", status: "IELTS 阅读专项 · 今日 48 分钟" },
          { city: "浙江 · 杭州", status: "JLPT N2 · 今日 65 分钟" },
        ].map((u) => (
          <div key={u.city} className="bg-[var(--pure-white)] rounded-lg px-2.5 py-1.5 border border-[var(--oat-border)] flex items-center justify-between text-[9px]">
            <span className="font-bold text-[var(--clay-black)]">{u.city}</span>
            <span className="text-[var(--warm-charcoal)]">{u.status}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between text-[10px] text-[var(--warm-charcoal)]">
        <span>支持手动选城与一键隐身</span>
        <img src="/brand/duncan-host.png" alt="" className="w-7 h-7 object-contain rounded-full bg-[var(--matcha-100)]" />
      </div>
    </div>
  );
}
