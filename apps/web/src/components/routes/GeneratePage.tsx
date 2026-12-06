import { getExamProfile, getExamSections } from "@labas/ai/exam-catalog";
import { ExamScope } from "@/components/exam/ExamScope";
import { formatLabel } from "@/lib/format";
import { defaultSectionFormat, supportsSectionFormat } from "@labas/ai/practice-policy";
import { AiServiceCard } from "@/components/generate/AiServiceCard";
import { UpgradeDialog, isQuotaErrorMessage, stripQuotaCode } from "@/components/billing/UpgradeDialog";
import { aiServiceCopy, aiServiceError } from "@/lib/ai-service-copy";
import { generationTokenBudget, PLATFORM_MAX_QUESTIONS } from "@labas/api/lib/generation-policy";
import { LocalizedValue } from "@/components/ui/LocalizedText";
import { useState, useEffect, useRef } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, useSearch } from "@tanstack/react-router";
import { authClient } from "@/lib/auth-client";
import { trpc } from "@/utils/trpc";
import { useApiKeys } from "@/hooks/use-api-key";
import { useGenerationJobs, type CompletedResult } from "@/hooks/use-generation-jobs";
import { trackUmamiEvent, AnalyticsEvent } from "@/lib/umami";
import { Button } from "@labas/ui/components/button";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { TestBlueprintCard } from "@/components/generate/TestBlueprintCard";
import { ResultSection } from "@/components/generate/ResultSection";
import { PageTour, TourHelpButton } from "@/components/TourGuide";
import {
  EXAM_TYPES,
  SECTIONS,
  FORMATS,
  TOPICS,
  DIFFICULTIES,
  QUESTION_COUNT_PRESETS,
} from "@/lib/generate-constants";
import "flag-icons/css/flag-icons.min.css";
import type { Step } from "react-joyride";
import { useLocale } from "@/lib/locale";
import { useStudyActivityStore } from "@/stores/study-activity";

const MAX_PARALLEL = 3;


export function RouteComponent() {
  const { locale, ui } = useLocale();
  const { configs, hasConfigs } = useApiKeys();

  const [selectedKeyId, setSelectedKeyId] = useState<string>(
    configs[0]?.id ?? "",
  );

  useEffect(() => {
    if (configs.length > 0 && !configs.find((c) => c.id === selectedKeyId)) {
      setSelectedKeyId(configs[0].id);
    }
  }, [configs, selectedKeyId]);

  const selectedConfig = configs.find((c) => c.id === selectedKeyId);
  const [useFreeCredits, setUseFreeCredits] = useState(true);
  const aiText = aiServiceCopy(locale);

  const myCredit = useQuery(
    { ...trpc.admin.getMyCredit.queryOptions(), refetchInterval: (query) => (query.state.data?.reservedAllowance ?? 0) > 0 ? 3000 : false },
  );
  const billingStatus = useQuery(trpc.billing.getStatus.queryOptions());
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState<string | null>(null);
  const hasFreeCredits = myCredit.data?.freeCreditsEnabled === true;
  const tokenBalance = myCredit.data?.tokenBalance ?? 0;

  const {
    activeCount,
    completedResults,
    isGenerating,
    error,
    addJob,
    resetAll,
    dismissResult,
    setError,
  } = useGenerationJobs();

  useEffect(() => { void myCredit.refetch(); }, [activeCount]);

  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const prevResultsLengthRef = useRef(0);

  // Auto-scroll to results when they appear
  const resultsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (completedResults.length > 0 && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [completedResults.length]);

  useEffect(() => {
    const prev = prevResultsLengthRef.current;
    prevResultsLengthRef.current = completedResults.length;

    if (completedResults.length === 0) {
      setActiveTabIdx(0);
      return;
    }

    if (completedResults.length > prev) {
      setActiveTabIdx(completedResults.length - 1);
      return;
    }

    if (activeTabIdx >= completedResults.length) {
      setActiveTabIdx(completedResults.length - 1);
    }
  }, [completedResults.length]);

  const routeSearch = useSearch({ strict: false }) as Record<string, unknown>;
  const requestedExamType = routeSearch.examType as string;
  const defaultExamType = EXAM_TYPES.some((exam) => exam.id === requestedExamType && exam.id !== "CPNS")
    ? requestedExamType
    : "IELTS";
  const defaultProfile = getExamProfile(defaultExamType, routeSearch.examProfile as string | undefined)?.id;
  const defaultSection = getExamSections(defaultExamType, defaultProfile).some((item) => item.id === routeSearch.section) ? routeSearch.section as string : getExamSections(defaultExamType, defaultProfile)[0]?.id ?? "READING";

  const [examType, setExamType] = useState(defaultExamType);
  const [examProfile, setExamProfile] = useState(defaultProfile);
  const [selectedSections, setSelectedSections] = useState<string[]>([defaultSection]);
  const [selectedFormats, setSelectedFormats] = useState<string[]>([defaultSectionFormat(defaultSection, defaultExamType, defaultProfile)]);
  const [difficulty, setDifficulty] = useState(2);
  const [selectedTopics, setSelectedTopics] = useState<string[]>(["Science & Tech"]);
  const [questionCount, setQuestionCount] = useState(5);
  const [weaknessAlign, setWeaknessAlign] = useState(75);
  const [mode, setMode] = useState<"quick" | "agentic">("quick");
  const setStudyActivity = useStudyActivityStore((s) => s.setActivity);
  const clearStudyActivity = useStudyActivityStore((s) => s.clearActivity);

  useEffect(() => {
    const primarySection = selectedSections[0] ?? null;
    setStudyActivity({
      examTypeId: examType,
      sectionTypeId: primarySection,
      activityLabel: isGenerating ? `${examType} · AI 出题中` : `${examType} · AI 专项训练`,
      progressSummary: `计划生成 ${questionCount} 题`,
      isStudying: true,
    });
  }, [examType, selectedSections, questionCount, isGenerating, setStudyActivity]);

  useEffect(() => {
    return () => {
      clearStudyActivity();
    };
  }, [clearStudyActivity]);

  useEffect(() => {
    setSelectedFormats((prev) => {
      const valid = prev.filter((f) =>
        FORMATS.find((fmt) => fmt.id === f)?.allowedExams.includes(examType) && selectedSections.some((section) => supportsSectionFormat(section, f, examType, examProfile)),
      );
      for (const section of selectedSections) {
        if (!valid.some((format) => supportsSectionFormat(section, format, examType, examProfile))) valid.push(defaultSectionFormat(section, examType, examProfile));
      }
      return valid;
    });
    setQuestionCount((count) => Math.max(count, selectedSections.length));
  }, [examType, examProfile, selectedSections]);

  const changeExam = (nextExam: string, nextProfile = getExamProfile(nextExam)?.id) => {
    const allowed = getExamSections(nextExam, nextProfile);
    setExamType(nextExam); setExamProfile(nextProfile);
    setSelectedSections((previous) => {
      const valid = previous.filter((id) => allowed.some((item) => item.id === id));
      return valid.length ? valid : [allowed[0]?.id ?? "READING"];
    });
  };

  const generate = useMutation({
    ...trpc.ai.generate.mutationOptions(),
    onSuccess: (data) => {
      addJob(data.jobId);
      void myCredit.refetch();
      void billingStatus.refetch();
      setError(null);
    },
    onError: (err) => {
      if (isQuotaErrorMessage(err.message)) {
        setUpgradeReason(err.message);
        setUpgradeOpen(true);
        setError(stripQuotaCode(err.message));
        return;
      }
      setError(ui(aiServiceError(err.message, locale)));
    },
  });

  const toggleSection = (id: string) => {
    setSelectedSections((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev;
        return prev.filter((s) => s !== id);
      }
      return [...prev, id];
    });
  };

  const toggleFormat = (id: string) => {
    setSelectedFormats((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id],
    );
  };

  const toggleTopic = (topic: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic],
    );
  };

  const requiredAllowance = generationTokenBudget({ mode, questionCount });
  const platformIssue = myCredit.isError ? aiText.loadError
    : !myCredit.data ? null
    : !hasFreeCredits ? aiText.unavailable
    : !myCredit.data.platformAiReady ? aiText.notConfigured
    : questionCount > PLATFORM_MAX_QUESTIONS ? aiText.tooMany
    : tokenBalance < requiredAllowance ? aiText.insufficient : null;
  const canUseAi = useFreeCredits
    ? !myCredit.isPending && !platformIssue && (myCredit.data?.reservedAllowance ?? 0) === 0
    : !!selectedConfig;

  const handleGenerate = () => {
    if (useFreeCredits && !canUseAi) { setError(platformIssue ?? aiText.loading); return; }
    if (!useFreeCredits && (!hasConfigs || !selectedConfig)) {
      setError(aiText.missingKey);
      return;
    }
    if (selectedSections.length === 0) {
      setError(ui("Pilih minimal 1 section."));
      return;
    }
    if (selectedFormats.length === 0) {
      setError(ui("Pilih minimal 1 format soal."));
      return;
    }

    if (questionCount < selectedSections.length || selectedSections.some((section) => !selectedFormats.some((format) => supportsSectionFormat(section, format, examType, examProfile)))) {
      setError(ui("请为每个科目选择对应题型，并保证题量不少于科目数。"));
      return;
    }

    const apiKeyConfig = useFreeCredits
      ? undefined
      : {
          baseUrl: selectedConfig!.baseUrl,
          apiKey: selectedConfig!.apiKey,
          model: selectedConfig!.modelName,
          maxTokens: selectedConfig!.maxTokens ?? 16384,
        };

    const eventName = mode === "agentic" ? AnalyticsEvent.AI_GENERATE_AGENTIC : AnalyticsEvent.AI_GENERATE_QUICK;
    trackUmamiEvent(eventName, {
      exam_type: examType,
      mode,
      sections: selectedSections,
      formats: selectedFormats,
      question_count: questionCount,
      topics: selectedTopics,
      difficulty: difficulty + 1,
      use_free_credits: useFreeCredits,
    });

    type GenerateMutateInput = Parameters<typeof generate.mutate>[0];
    generate.mutate({
      examType,
      examProfile,
      section: selectedSections[0],
      selectedSections,
      formats: selectedFormats,
      difficulty: difficulty + 1,
      topics: selectedTopics,
      questionCount,
      mode,
      apiKeyConfig,
    } as GenerateMutateInput);
  };

  const sectionSplits = (() => {
    if (selectedSections.length <= 1) return null;
    const base = Math.floor(questionCount / selectedSections.length);
    const rem = questionCount % selectedSections.length;
    return selectedSections.map((s, i) => ({ section: s, count: base + (i < rem ? 1 : 0) }));
  })();

  const activeResult = completedResults[activeTabIdx] ?? null;

  return (
    <div className="min-h-screen pt-8 pb-32 px-6 md:px-12 lg:px-16 max-w-7xl mx-auto bg-[var(--warm-cream)]">
      {/* Header */}
      <section className="flex flex-col gap-2 relative mb-10">
        <div className="absolute -left-8 -top-8 w-64 h-64 ai-glow pointer-events-none opacity-50" />
        <h1 className="text-4xl md:text-5xl font-headline font-extrabold text-[var(--clay-black)] tracking-tight">{ui("AI Exam Generator")}</h1>
        <p className="text-lg text-[var(--warm-charcoal)] max-w-2xl leading-relaxed">{ui("Generate soal latihan dengan AI. Pilih exam, section, format, dan topik — sisanya AI yang kerjakan.")}</p>
        <div className="mt-4 flex flex-wrap gap-3 text-sm text-[var(--warm-charcoal)]">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--matcha-300)]/30 text-[var(--matcha-800)] font-medium">
            <MaterialIcon name="looks_one" className="text-sm" />
            {ui("Pilih exam & section")}
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--slushie-500)]/20 text-[var(--slushie-800)] font-medium">
            <MaterialIcon name="looks_two" className="text-sm" />
            {ui("Atur jumlah & format")}
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--lemon-400)]/30 text-[var(--lemon-800)] font-medium">
            <MaterialIcon name="looks_3" className="text-sm" />
            {ui("Generate & simpan")}
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--clay-black)]/10 text-[var(--clay-black)] font-medium">
            <MaterialIcon name="looks_4" className="text-sm" />{ui("Buat paket dari Bank Soal")}</span>
        </div>
      </section>

      {billingStatus.data && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-xl)] border-2 border-[var(--oat-border)] bg-[var(--pure-white)] px-5 py-3.5 clay-shadow">
          <div className="flex flex-wrap items-center gap-3 text-sm text-[var(--clay-black)]">
            <MaterialIcon name="auto_awesome" className="text-[var(--matcha-600)]" />
            <span>
              今日平台 AI 剩余次数：
              <strong className="text-[var(--matcha-700)]">
                {billingStatus.data.aiRemaining} / {billingStatus.data.aiLimit} 次
              </strong>
              （包含 AI 生成题目与作文/口语批改，每日 0 点重置）
            </span>
          </div>
          <Link to="/pricing" className="text-xs font-bold text-[var(--matcha-700)] hover:underline">
            {billingStatus.data.isMember ? "查看会员权益 →" : "升级会员提升次数 →"}
          </Link>
        </div>
      )}

      <AiServiceCard
        usePlatform={useFreeCredits}
        onUsePlatformChange={setUseFreeCredits}
        configs={configs}
        selectedKeyId={selectedKeyId}
        onSelectKey={setSelectedKeyId}
        balance={tokenBalance}
        reserved={myCredit.data?.reservedAllowance ?? 0}
        requiredAllowance={requiredAllowance}
        issue={platformIssue}
        isLoading={myCredit.isPending}
        onRetry={() => { void myCredit.refetch(); }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Configuration Panel */}
        <div className="lg:col-span-8 flex flex-col gap-10">

          {/* Exam Type */}
          <div data-tour="generate-exam-type" className="flex flex-col gap-4">
            <label className="font-headline text-xl font-bold text-[var(--clay-black)]">{ui("Jenis Ujian")}</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {EXAM_TYPES.filter((t) => t.id !== "CPNS").map((t) => (
                <button
                  key={t.id}
                  onClick={() => changeExam(t.id)}
                  className={`flex items-center gap-3 py-4 px-4 rounded-[var(--radius-lg)] border-2 transition-all text-sm font-semibold clay-hover min-h-[56px] ${
                    examType === t.id
                      ? "bg-[var(--clay-black)] text-[var(--pure-white)] clay-shadow border-[var(--clay-black)]"
                      : "bg-[var(--pure-white)] text-[var(--warm-charcoal)] hover:bg-[var(--oat-light)] border-[var(--oat-border)]"
                  }`}
                >
                  <span className={`fi fi-${t.code} w-6 h-4 rounded-sm shadow-sm shrink-0`} />
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          <ExamScope examType={examType} profile={examProfile} onProfileChange={(profile) => changeExam(examType, profile)} sections={selectedSections} />

          {/* Section Selection — Multi-select */}
          <div data-tour="generate-section" className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <label className="font-headline text-xl font-bold text-[var(--clay-black)]">{ui("Section")}</label>
              <span className="text-xs text-[var(--warm-charcoal)]">
                {selectedSections.length} {ui("dipilih")}
              </span>
            </div>
            <div className="flex flex-wrap gap-3">
              {getExamSections(examType, examProfile).map((s) => {
                const isSelected = selectedSections.includes(s.id);
                return (
                  <button
                    key={s.id}
                    onClick={() => toggleSection(s.id)}
                    className={`flex items-center gap-2.5 px-5 py-3 rounded-[var(--radius-lg)] border-2 transition-all text-sm font-semibold clay-hover min-h-[52px] ${
                      isSelected
                        ? "bg-[var(--clay-black)] text-[var(--pure-white)] clay-shadow border-[var(--clay-black)]"
                        : "bg-[var(--pure-white)] text-[var(--warm-charcoal)] hover:bg-[var(--oat-light)] border-[var(--oat-border)]"
                    }`}
                  >
                    <MaterialIcon
                      name={isSelected ? "check_circle" : SECTIONS.find((item) => item.id === s.id)?.icon ?? "menu_book"}
                      className={`text-base shrink-0 ${isSelected ? "text-[var(--matcha-400)]" : ""}`}
                    />
                    {ui(s.name)}
                  </button>
                );
              })}
            </div>
            {selectedSections.length > 1 && (
              <p className="text-xs text-[var(--matcha-800)] bg-[var(--matcha-300)]/30 px-3 py-2 rounded-[var(--radius-md)]">
                <MaterialIcon name="tips_and_updates" className="text-xs mr-1 inline" />
                {locale === "zh-CN" ? `已选择 ${selectedSections.length} 个科目，题目会分配到每个所选科目。` : locale === "en-US" ? `${selectedSections.length} sections selected. Questions are distributed across every selected section.` : `${selectedSections.length} section dipilih. Soal dibagi ke setiap section.`}
              </p>
            )}
          </div>

          {/* Question Count */}
          <div data-tour="generate-count" className="flex flex-col gap-4">
            <label className="font-headline text-xl font-bold text-[var(--clay-black)]">{ui("Jumlah Soal")}<span className="ml-2 text-sm font-normal text-[var(--warm-charcoal)]">{questionCount} {ui("soal")}</span>
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {QUESTION_COUNT_PRESETS.map((p) => {
                const isDisabled = false;
                return (
                <button
                  key={p.value}
                  onClick={() => setQuestionCount(p.value)}
                  disabled={isDisabled}
                  className={`py-4 px-2 rounded-[var(--radius-lg)] text-sm font-semibold transition-all clay-hover flex flex-col items-center gap-1 min-h-[72px] ${
                    isDisabled
                      ? "bg-[var(--oat-light)] text-[var(--warm-silver)] cursor-not-allowed opacity-50 border-2 border-[var(--oat-border)]"
                      : questionCount === p.value
                        ? "bg-[var(--clay-black)] text-[var(--pure-white)] clay-shadow"
                        : "bg-[var(--pure-white)] text-[var(--warm-charcoal)] hover:bg-[var(--oat-light)] border-2 border-[var(--oat-border)]"
                  }`}
                >
                  <span>{p.value} {ui("soal")}</span>
                  <span className={`text-xs ${questionCount === p.value ? "text-[var(--pure-white)]/70" : "text-[var(--warm-charcoal)]/70"}`}>{ui(p.desc)}</span>
                </button>
              );
              })}
            </div>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-xs font-medium text-[var(--warm-charcoal)] whitespace-nowrap">{ui("Custom:")}</span>
              <input
                type="range"
                min={selectedSections.length}
                max={40}
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="w-full h-2 bg-[var(--warm-silver)] rounded-full appearance-none cursor-pointer accent-[var(--clay-black)]"
              />
              <span className="text-xs font-bold text-[var(--clay-black)] w-6 text-right">{questionCount}</span>
            </div>

            {/* Auto Multi-Section Preview */}
            {sectionSplits && (
              <div className="mt-2 p-4 rounded-[var(--radius-lg)] bg-[var(--matcha-300)]/30 border border-[var(--matcha-400)]">
                <div className="flex items-center gap-2 mb-2 text-[var(--matcha-800)] font-semibold text-sm">
                  <MaterialIcon name="auto_awesome" className="text-xs" />{ui("Auto Multi-Section")}</div>
                <p className="text-[var(--matcha-800)]/80 text-xs mb-3">
                  {locale === "zh-CN" ? `${questionCount} 道题将分配到 ${sectionSplits.length} 个科目：` : locale === "en-US" ? `${questionCount} questions will be split across ${sectionSplits.length} sections:` : `Mode Agentic dengan ${questionCount} soal akan dibagi ke ${sectionSplits.length} section:`}
                </p>
                <div className="flex flex-wrap gap-2">
                  {sectionSplits.map((s) => {
                    const sec = getExamSections(examType, examProfile).find((sec) => sec.id === s.section);
                    return (
                      <span
                        key={s.section}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--pure-white)] text-[var(--matcha-800)] text-xs font-medium border border-[var(--matcha-400)]"
                      >
                        <MaterialIcon name={SECTIONS.find((item) => item.id === s.section)?.icon ?? "menu_book"} className="text-[10px]" />
                        {ui(sec?.name ?? s.section)}: {s.count} {ui("soal")}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Difficulty */}
          <div data-tour="generate-difficulty" className="flex flex-col gap-4">
            <label className="font-headline text-xl font-bold text-[var(--clay-black)]">{ui("Tingkat Kesulitan")}</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {DIFFICULTIES.map((d, i) => (
                <button
                  key={d}
                  onClick={() => setDifficulty(i)}
                  className={`py-4 px-2 rounded-[var(--radius-lg)] text-sm font-semibold transition-all clay-hover min-h-[56px] flex flex-col items-center ${
                    difficulty === i
                      ? "bg-[var(--clay-black)] text-[var(--pure-white)] clay-shadow"
                      : "bg-[var(--pure-white)] text-[var(--warm-charcoal)] hover:bg-[var(--oat-light)] border-2 border-[var(--oat-border)]"
                  }`}
                >
                  <span>{ui(d)}</span>
                  <span className={`text-[10px] mt-0.5 ${difficulty === i ? "text-white/60" : "text-[var(--warm-silver)]"}`}>{i + 1} / 5</span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs text-muted-foreground">{ui("用于调整所选级别内的练习难度，不是官方考试分数。")}</p>

          {/* Format Selection */}
          <div data-tour="generate-format" className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <label className="font-headline text-xl font-bold text-[var(--clay-black)]">{ui("Format Soal")}</label>
              <span className="text-xs text-[var(--warm-charcoal)]">
                {selectedFormats.length} {ui("dipilih")}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {FORMATS.filter((f) => f.allowedExams.includes(examType) && selectedSections.some((section) => supportsSectionFormat(section, f.id, examType, examProfile))).map((f) => (
                <button
                  key={f.id}
                  onClick={() => toggleFormat(f.id)}
                  className={`px-4 py-2.5 rounded-full text-sm font-medium flex items-center gap-2 cursor-pointer transition-all clay-hover min-h-[40px] ${
                    selectedFormats.includes(f.id)
                      ? "bg-[var(--matcha-300)] text-[var(--matcha-800)]"
                      : "bg-[var(--oat-light)] text-[var(--warm-charcoal)] hover:bg-[var(--matcha-300)] hover:text-[var(--matcha-800)]"
                  }`}
                >
                  {formatLabel(f.id, ui, { examType, examProfile, section: selectedSections.length === 1 ? selectedSections[0] : undefined })}
                  {selectedFormats.includes(f.id) && (
                    <MaterialIcon name="close" className="text-sm" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Topic Focus */}
          <div data-tour="generate-topic" className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <label className="font-headline text-xl font-bold text-[var(--clay-black)]">{ui("Topik")}</label>
              <span className="text-xs text-[var(--warm-charcoal)]">
                {selectedTopics.length} {ui("dipilih")}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {selectedTopics.map((topic) => (
                <span
                  key={topic}
                  onClick={() => toggleTopic(topic)}
                  className="px-4 py-2 rounded-full bg-[var(--matcha-300)] text-[var(--matcha-800)] font-medium flex items-center gap-2 cursor-pointer transition-all hover:brightness-95 clay-hover min-h-[40px]"
                >
                  {ui(topic)} <MaterialIcon name="close" className="text-sm" />
                </span>
              ))}
              {TOPICS.filter((t) => !selectedTopics.includes(t)).map((topic) => (
                <button
                  key={topic}
                  onClick={() => toggleTopic(topic)}
                  className="px-4 py-2 rounded-full bg-[var(--oat-light)] text-[var(--warm-charcoal)] font-medium hover:bg-[var(--matcha-300)] hover:text-[var(--matcha-800)] transition-all clay-hover min-h-[40px]"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          {/* Weakness Alignment */}
          <div data-tour="generate-weakness" className="flex flex-col gap-4">
            <div className="flex justify-between items-end">
              <label className="font-headline text-xl font-bold text-[var(--clay-black)]">{ui("Fokus Latihan")}</label>
              <span className="text-sm font-medium text-[var(--matcha-800)] bg-[var(--matcha-300)] px-3 py-1 rounded-full">{ui("Intelligent Focus")}</span>
            </div>
            <div className="relative py-4">
              <input
                type="range"
                min="0"
                max="100"
                value={weaknessAlign}
                onChange={(e) => setWeaknessAlign(Number(e.target.value))}
                className="w-full h-2 bg-[var(--warm-silver)] rounded-full appearance-none cursor-pointer accent-[var(--clay-black)]"
              />
              <div className="flex justify-between mt-4 text-xs font-label uppercase tracking-widest text-[var(--warm-charcoal)]">
                <span>{ui("Soal Seimbang")}</span>
                <span>{ui("Fokus Kelemahan")}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Preview Card */}
        <div data-tour="generate-blueprint" className="lg:col-span-4">
          <TestBlueprintCard
            examType={examType}
            selectedSections={selectedSections}
            examProfile={examProfile}
            selectedFormats={selectedFormats}
            questionCount={questionCount}
            weaknessAlign={weaknessAlign}
            mode={mode}
            setMode={setMode}
            activeCount={activeCount}
            maxParallel={useFreeCredits ? 1 : MAX_PARALLEL}
            generatePending={generate.isPending}
            hasKey={canUseAi}
            error={error}
            onGenerate={handleGenerate}
            onDismissError={() => setError(null)}
          />
        </div>
      </div>

      {/* Results with Tabs */}
      <div ref={resultsRef}>
        {completedResults.length > 0 && (
          <div className="mt-12">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-headline font-bold text-[var(--clay-black)]">{ui("Hasil Generate")}</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={resetAll}
                className="text-[var(--warm-charcoal)] hover:text-[var(--pomegranate-400)]"
              >
                <MaterialIcon name="delete_sweep" className="text-sm mr-1" />{ui("Bersihkan")}</Button>
            </div>

            {/* Tab Bar */}
            <div
              className="flex gap-1 mb-6 border-b border-[var(--oat-border)] overflow-x-auto"
              role="tablist"
              aria-label={ui("Hasil generate")}
              onKeyDown={(e) => {
                if (completedResults.length === 0) return;
                if (e.key === "ArrowRight") {
                  e.preventDefault();
                  setActiveTabIdx((i) => Math.min(completedResults.length - 1, i + 1));
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  setActiveTabIdx((i) => Math.max(0, i - 1));
                } else if (e.key === "Home") {
                  e.preventDefault();
                  setActiveTabIdx(0);
                } else if (e.key === "End") {
                  e.preventDefault();
                  setActiveTabIdx(completedResults.length - 1);
                }
              }}
            >
              {completedResults.map((res, idx) => {
                const questions = res.result?.questions ?? [];
                const isActive = idx === activeTabIdx;
                return (
                  <button
                    key={res.jobId}
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`generate-panel-${idx}`}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActiveTabIdx(idx)}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold rounded-t-lg transition-all whitespace-nowrap border-b-2 min-h-[44px] ${
                      isActive
                        ? "bg-[var(--pure-white)] text-[var(--clay-black)] border-[var(--clay-black)]"
                        : "text-[var(--warm-charcoal)] border-transparent hover:text-[var(--clay-black)] hover:bg-[var(--oat-light)]"
                    }`}
                  >
                    <MaterialIcon
                      name={questions.length > 0 ? "check_circle" : "sync"}
                      className={`text-sm ${isActive ? "text-[var(--matcha-400)]" : ""} ${questions.length === 0 && !isActive ? "animate-spin" : ""}`}
                    />
                    <span>
                      <LocalizedValue value={res.mode === "agentic" ? "Agentic" : "Quick"} />
                    </span>
                    <span className="text-xs text-[var(--warm-charcoal)]">
                      {questions.length} {ui("soal")}
                    </span>
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        dismissResult(res.jobId);
                      }}
                      role="button"
                      aria-label={`${ui("Tutup tab")} ${res.mode}`}
                      tabIndex={-1}
                      className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-[var(--pomegranate-400)]/10 text-[var(--warm-charcoal)] hover:text-[var(--pomegranate-400)] transition-colors cursor-pointer"
                    >
                      <MaterialIcon name="close" className="text-xs" />
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Tab Content */}
            {activeResult && (
              <div
                role="tabpanel"
                id={`generate-panel-${activeTabIdx}`}
                aria-labelledby={`generate-tab-${activeTabIdx}`}
              >
                <ResultSection
                  result={activeResult.result}
                  generatedPackageId={activeResult.generatedPackageId}
                  onClear={resetAll}
                />
              </div>
            )}
          </div>
        )}
      </div>

      <PageTour
        storageKey={GENERATE_TOUR_KEY}
        autoDelay={600}
        steps={locale === "zh-CN" ? generatePageStepsZh : locale === "en-US" ? generatePageStepsEn : generatePageSteps}
      />
      <TourHelpButton storageKey={GENERATE_TOUR_KEY} />
      <UpgradeDialog
        open={upgradeOpen}
        onOpenChange={setUpgradeOpen}
        reason={upgradeReason}
        onRedeemed={() => {
          void billingStatus.refetch();
          void myCredit.refetch();
        }}
      />
    </div>
  );
}

// ── Generate page tour ──
const GENERATE_TOUR_KEY = "labas-page-tour-generate";
const generatePageSteps: Step[] = [
  {
    target: "[data-tour='generate-exam-type']",
    title: "Jenis Ujian",
    content: "Pilih jenis ujian yang ingin kamu latih. Tersedia IELTS, TOEFL, JLPT, HSK, Goethe, TOPIK (Korea), TOAFL (Arab), dan DELE (Spanyol).",
    spotlightPadding: 8,
  },
  {
    target: "[data-tour='generate-section']",
    title: "Section",
    content: "Pilih section latihan. Setiap section yang dipilih mendapat soal dengan format yang sesuai.",
    spotlightPadding: 8,
  },
  {
    target: "[data-tour='generate-count']",
    title: "Jumlah Soal",
    content: "Atur jumlah soal yang ingin digenerate via preset atau slider. Maksimal 40 soal per generate.",
    spotlightPadding: 8,
  },
  {
    target: "[data-tour='generate-difficulty']",
    title: "Tingkat Kesulitan",
    content: "Pilih tingkat kesulitan. Label menyesuaikan dengan jenis ujian yang dipilih (misal: N5-N1 untuk JLPT, Band 4.0-8.0 untuk IELTS).",
    spotlightPadding: 8,
  },
  {
    target: "[data-tour='generate-format']",
    title: "Format Soal",
    content: "Pilih format soal (multiple choice, true/false, dll). Format tersedia tergantung exam type yang dipilih.",
    spotlightPadding: 8,
  },
  {
    target: "[data-tour='generate-topic']",
    title: "Topik",
    content: "Pilih topik yang ingin difokuskan. Bisa pilih lebih dari satu topik.",
    spotlightPadding: 8,
  },
  {
    target: "[data-tour='generate-weakness']",
    title: "Intelligent Focus",
    content: "Atur fokus pada kelemahan kamu. AI akan menarget area yang perlu ditingkatkan berdasarkan riwayat jawaban.",
    spotlightPadding: 8,
  },
  {
    target: "[data-tour='generate-blueprint']",
    title: "Test Blueprint & Generate",
    content: "Ringkasan konfigurasi kamu. Pilih mode Quick (cepat) atau Agentic (multi-tahap). Klik 'Generate & Launch' untuk memulai!",
    spotlightPadding: 8,
  },
];
const generatePageStepsZh: Step[] = generatePageSteps.map((step, index) => ({
  ...step,
  title: ["考试类型", "科目", "题目数量", "难度", "题型", "主题", "智能侧重", "出题方案与生成"][index],
  content: [
    "选择要练习的考试，包括 IELTS、TOEFL、JLPT、HSK、Goethe、TOPIK、TOAFL 和 DELE。",
    "选择一个或多个科目，每个所选科目都会获得对应题型的练习。",
    "通过预设选项或滑块设置题量，每次最多生成 40 题。",
    "选择难度；部分考试会显示对应的级别或分数。",
    "选择题型，可选项取决于考试类型。",
    "选择一个或多个练习主题。",
    "设置练习侧重。当前滑块用于出题配置预览。",
    "核对出题配置，选择快速或分步生成，然后开始。",
  ][index],
}));
const generatePageStepsEn: Step[] = generatePageSteps.map((step, index) => ({
  ...step,
  title: ["Exam Type", "Section", "Question Count", "Difficulty", "Question Format", "Topic", "Practice Focus", "Blueprint and Generate"][index],
  content: [
    "Choose the exam you want to practice.", "Choose one or more sections.",
    "Set the question count with a preset or slider, up to 40 per generation.",
    "Choose a difficulty level for the selected exam.", "Choose an available question format.",
    "Choose one or more practice topics.", "Set the practice focus for this generation.",
    "Review the configuration, choose quick or step by step generation, and start.",
  ][index],
}));
