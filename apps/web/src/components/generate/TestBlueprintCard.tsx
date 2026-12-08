import { estimatePracticeMinutes, getExamProfile } from "@labas/ai/exam-catalog";
import { sectionLabel } from "@/lib/format";
import { Button } from "@labas/ui/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "@labas/ui/components/card";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { EXAM_TYPES } from "@/lib/generate-constants";
import { useLocale } from "@/lib/locale";

interface TestBlueprintCardProps {
  examType: string;
  examProfile?: string;
  selectedSections: string[];
  sectionSplits?: Array<{ section: string; count: number }> | null;
  selectedFormats: string[];
  isCustomFormats: boolean;
  difficultyTitle: string;
  difficultyRange: string;
  topicSummary: string;
  questionCount: number;
  officialTotalQuestions: number;
  mode: "quick" | "agentic";
  setMode: (mode: "quick" | "agentic") => void;
  activeCount: number;
  maxParallel: number;
  generatePending: boolean;
  hasKey: boolean;
  error: string | null;
  onGenerate: () => void;
}

export function TestBlueprintCard({
  examType,
  examProfile,
  selectedSections,
  sectionSplits,
  selectedFormats,
  isCustomFormats,
  difficultyTitle,
  difficultyRange,
  topicSummary,
  questionCount,
  officialTotalQuestions,
  mode,
  setMode,
  activeCount,
  maxParallel,
  generatePending,
  hasKey,
  error,
  onGenerate,
  onDismissError,
}: TestBlueprintCardProps & { onDismissError?: () => void }) {
  const { ui, locale } = useLocale();
  const examName = EXAM_TYPES.find((t) => t.id === examType)?.name ?? examType;
  const profileObj = getExamProfile(examType, examProfile);
  const displayExam =
    profileObj && profileObj.name !== examName
      ? `${examName} · ${ui(profileObj.name)}`
      : examName;

  const sectionNames = selectedSections
    .map((id) => sectionLabel(id, ui, { examType, examProfile }))
    .filter(Boolean);

  const estimatedMinutes = estimatePracticeMinutes(examType, selectedSections, questionCount, examProfile);

  return (
    <div className="lg:col-span-4 sticky top-8">
      <Card className="bg-[var(--pure-white)] border-2 border-[var(--oat-border)] clay-shadow rounded-[var(--radius-xl)]">
        <CardHeader>
          <div className="flex items-center gap-3">
            <MaterialIcon name="analytics" className="text-[var(--matcha-600)]" />
            <CardTitle className="font-headline text-xl text-[var(--clay-black)]">{ui("Test Blueprint")}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-start gap-3 pb-3 border-b border-[var(--oat-border)]">
            <span className="text-[var(--warm-charcoal)] shrink-0">{ui("Ujian")}</span>
            <span className="font-bold text-[var(--clay-black)] text-right">{displayExam}</span>
          </div>

          <div className="flex justify-between items-start gap-3 pb-3 border-b border-[var(--oat-border)]">
            <span className="text-[var(--warm-charcoal)] shrink-0">{ui("Section")}</span>
            <div className="text-right">
              <div className="font-bold text-[var(--clay-black)]">{sectionNames.join(" + ")}</div>
              {sectionSplits && sectionSplits.length > 1 && (
                <div className="text-xs text-[var(--warm-charcoal)] mt-1">
                  {sectionSplits
                    .map((s) => `${sectionLabel(s.section, ui, { examType, examProfile })} ${s.count}`)
                    .join(" · ")}
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-between items-start gap-3 pb-3 border-b border-[var(--oat-border)]">
            <span className="text-[var(--warm-charcoal)] shrink-0">{ui("Jumlah Soal")}</span>
            <div className="text-right">
              <div className="font-bold text-[var(--clay-black)]">
                {questionCount} {ui("Soal")}
              </div>
              <div className="text-xs text-[var(--warm-charcoal)] mt-0.5">
                {locale === "zh-CN"
                  ? `官方真题标准 ${officialTotalQuestions} 题`
                  : `Official paper: ${officialTotalQuestions}`}
              </div>
            </div>
          </div>

          <div className="flex justify-between items-start gap-3 pb-3 border-b border-[var(--oat-border)]">
            <span className="text-[var(--warm-charcoal)] shrink-0">{ui("Tingkat Kesulitan")}</span>
            <div className="text-right">
              <div className="font-bold text-[var(--clay-black)]">{difficultyTitle}</div>
              <div className="text-xs text-[var(--matcha-800)] font-medium mt-0.5">{difficultyRange}</div>
            </div>
          </div>

          <div className="flex justify-between items-start gap-3 pb-3 border-b border-[var(--oat-border)]">
            <span className="text-[var(--warm-charcoal)] shrink-0">{ui("Topik")}</span>
            <span className="font-semibold text-sm text-[var(--clay-black)] text-right max-w-[180px] truncate" title={topicSummary}>
              {topicSummary}
            </span>
          </div>

          <div className="flex justify-between items-center gap-3 pb-3 border-b border-[var(--oat-border)]">
            <span className="text-[var(--warm-charcoal)] shrink-0">{ui("Format")}</span>
            <span className="font-bold text-sm text-[var(--clay-black)] text-right">
              {isCustomFormats
                ? locale === "zh-CN"
                  ? `自定义 ${selectedFormats.length} 种题型`
                  : `${selectedFormats.length} ${ui("Jenis")}`
                : locale === "zh-CN"
                  ? `真题自动配齐（${selectedFormats.length} 种）`
                  : `Auto-matched (${selectedFormats.length})`}
            </span>
          </div>

          <div className="flex justify-between items-center pb-3 border-b border-[var(--oat-border)]">
            <span className="text-[var(--warm-charcoal)]">{ui("Estimasi Durasi")}</span>
            <span className="font-bold text-[var(--clay-black)]">
              {locale === "zh-CN" ? `约 ${estimatedMinutes} 分钟` : `~${estimatedMinutes} ${ui("Menit")}`}
            </span>
          </div>

          {/* Mode Toggle */}
          <div className="flex gap-1 p-1 rounded-[var(--radius-lg)] bg-[var(--oat-light)]">
            <button
              type="button"
              onClick={() => setMode("quick")}
              className={`flex-1 py-2.5 px-3 rounded-[var(--radius-md)] text-sm font-semibold transition-all flex items-center justify-center gap-2 min-h-[44px] ${
                mode === "quick"
                  ? "bg-[var(--pure-white)] text-[var(--clay-black)] clay-shadow"
                  : "text-[var(--warm-charcoal)] hover:text-[var(--clay-black)]"
              }`}
            >
              <MaterialIcon name="flash_on" className="text-sm" />{ui("Quick")}
            </button>
            <button
              type="button"
              onClick={() => setMode("agentic")}
              className={`flex-1 py-2.5 px-3 rounded-[var(--radius-md)] text-sm font-semibold transition-all flex items-center justify-center gap-2 min-h-[44px] ${
                mode === "agentic"
                  ? "bg-[var(--pure-white)] text-[var(--clay-black)] clay-shadow"
                  : "text-[var(--warm-charcoal)] hover:text-[var(--clay-black)]"
              }`}
            >
              <MaterialIcon name="psychology" className="text-sm" />{ui("Agentic")}
            </button>
          </div>

          {mode === "agentic" && (
            <div className="p-3 rounded-[var(--radius-md)] bg-[var(--badge-blue-bg)] border-2 border-[var(--badge-blue-bg)] text-xs text-[var(--badge-blue-text)]">
              <div className="flex items-center gap-2 mb-1">
                <MaterialIcon name="info" className="text-sm" />
                <span className="font-semibold">{ui("Mode Agentic")}</span>
              </div>
              <p>{ui("Multi-step validation: passage → validate → questions → self-check → quality score. Lebih lambat tapi kualitas lebih terjamin.")}</p>
            </div>
          )}

          {/* Primary CTA */}
          <Button
            className="w-full py-5 rounded-[var(--radius-lg)] bg-[var(--clay-black)] text-[var(--pure-white)] font-bold text-lg flex items-center justify-center gap-3 clay-shadow clay-hover hover:bg-[var(--warm-charcoal)] transition-all active:scale-95 h-auto min-h-[56px]"
            onClick={onGenerate}
            disabled={activeCount >= maxParallel || generatePending || selectedFormats.length === 0 || !hasKey}
          >
            <MaterialIcon name="auto_awesome" className="group-hover:rotate-12 transition-transform" />
            {activeCount >= maxParallel
              ? locale === "zh-CN" ? `最多同时生成 ${maxParallel} 项` : locale === "en-US" ? `Maximum ${maxParallel} parallel` : `Maks ${maxParallel} Paralel`
              : activeCount > 0
                ? mode === "agentic"
                  ? locale === "zh-CN" ? "正在分步生成…" : locale === "en-US" ? "Generating step by step…" : "Agentic..."
                  : ui("Generating...")
                : ui("Generate & Launch")}
          </Button>

          {error && (
            <div className="p-4 rounded-[var(--radius-md)] bg-[var(--pomegranate-400)]/10 text-[var(--pomegranate-400)] text-sm border-2 border-[var(--pomegranate-400)]/20">
              <div className="flex items-start gap-2">
                <MaterialIcon name="error" className="text-sm shrink-0 mt-0.5" />
                <span className="flex-1">{error}</span>
                {onDismissError && (
                  <button
                    type="button"
                    onClick={onDismissError}
                    className="shrink-0 p-1 rounded hover:bg-[var(--pomegranate-400)]/10 transition-colors"
                    aria-label={ui("Tutup error")}
                  >
                    <MaterialIcon name="close" className="text-sm" />
                  </button>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
