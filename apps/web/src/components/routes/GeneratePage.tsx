import {
  computeExamSectionSplit,
  getDifficultyBand,
  getExamDifficultyBands,
  getExamFormats,
  getExamProfile,
  getExamQuestionCountPresets,
  getExamSections,
  getExamTopics,
  getOfficialTotalQuestionCount,
} from "@labas/ai/exam-catalog";
import { ExamScope } from "@/components/exam/ExamScope";
import { formatLabel, sectionLabel } from "@/lib/format";
import { defaultSectionFormat, supportsSectionFormat } from "@labas/ai/practice-policy";
import { AiServiceCard } from "@/components/generate/AiServiceCard";
import { UpgradeDialog, isQuotaErrorMessage, stripQuotaCode } from "@/components/billing/UpgradeDialog";
import { aiServiceCopy, aiServiceError } from "@/lib/ai-service-copy";
import {
  generationTokenBudget,
  platformMaxQuestionsForUser,
} from "@labas/api/lib/generation-policy";
import { LocalizedValue } from "@/components/ui/LocalizedText";
import { useState, useEffect, useMemo, useRef } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, useSearch } from "@tanstack/react-router";
import { trpc } from "@/utils/trpc";
import { useApiKeys } from "@/hooks/use-api-key";
import { useGenerationJobs } from "@/hooks/use-generation-jobs";
import { trackUmamiEvent, AnalyticsEvent } from "@/lib/umami";
import { Button } from "@labas/ui/components/button";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { TestBlueprintCard } from "@/components/generate/TestBlueprintCard";
import { ResultSection } from "@/components/generate/ResultSection";
import { PageTour, TourHelpButton } from "@/components/TourGuide";
import { EXAM_TYPES, SECTIONS, FORMATS } from "@/lib/generate-constants";
import "flag-icons/css/flag-icons.min.css";
import type { Step } from "react-joyride";
import { useLocale } from "@/lib/locale";
import { useStudyActivityStore } from "@/stores/study-activity";

const MAX_PARALLEL = 3;
const BYOK_MAX_QUESTIONS = 120;

function getDefaultOfficialFormats(
  examType: string,
  sections: readonly string[],
  examProfile?: string,
): string[] {
  const collected: string[] = [];
  for (const sec of sections) {
    const allowed = getExamFormats(examType, sec, examProfile);
    if (allowed.length === 0) {
      collected.push(defaultSectionFormat(sec, examType, examProfile));
    } else {
      for (const fmt of allowed) {
        if (!collected.includes(fmt)) collected.push(fmt);
      }
    }
  }
  return collected;
}

export function RouteComponent() {
  const { locale, ui } = useLocale();
  const isZh = locale === "zh-CN";
  const { configs, hasConfigs } = useApiKeys();

  const [selectedKeyId, setSelectedKeyId] = useState<string>(configs[0]?.id ?? "");

  useEffect(() => {
    if (configs.length > 0 && !configs.find((c) => c.id === selectedKeyId)) {
      setSelectedKeyId(configs[0]!.id);
    }
  }, [configs, selectedKeyId]);

  const selectedConfig = configs.find((c) => c.id === selectedKeyId);
  const [useFreeCredits, setUseFreeCredits] = useState(true);
  const aiText = aiServiceCopy(locale);

  const myCredit = useQuery({
    ...trpc.admin.getMyCredit.queryOptions(),
    refetchInterval: (query) => ((query.state.data?.reservedAllowance ?? 0) > 0 ? 3000 : false),
  });
  const billingStatus = useQuery(trpc.billing.getStatus.queryOptions());
  const isAdmin = billingStatus.data?.isAdmin === true || myCredit.data?.isAdmin === true;
  const isMember = billingStatus.data?.isMember === true;
  const maxAllowedQuestions = isAdmin
    ? BYOK_MAX_QUESTIONS
    : useFreeCredits
      ? platformMaxQuestionsForUser(
          isMember,
          billingStatus.data?.planCode,
          billingStatus.data?.aiMaxQuestionsPerTask,
        )
      : BYOK_MAX_QUESTIONS;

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

  useEffect(() => {
    void myCredit.refetch();
  }, [activeCount]);

  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const prevResultsLengthRef = useRef(0);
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
  }, [completedResults.length, activeTabIdx]);

  const routeSearch = useSearch({ strict: false }) as Record<string, unknown>;
  const requestedExamType = routeSearch.examType as string;
  const defaultExamType = EXAM_TYPES.some(
    (exam) => exam.id === requestedExamType && exam.id !== "CPNS",
  )
    ? requestedExamType
    : "IELTS";
  const defaultProfile = getExamProfile(
    defaultExamType,
    routeSearch.examProfile as string | undefined,
  )?.id;
  const defaultSection = getExamSections(defaultExamType, defaultProfile).some(
    (item) => item.id === routeSearch.section,
  )
    ? (routeSearch.section as string)
    : getExamSections(defaultExamType, defaultProfile)[0]?.id ?? "READING";

  const [examType, setExamType] = useState(defaultExamType);
  const [examProfile, setExamProfile] = useState(defaultProfile);
  const [selectedSections, setSelectedSections] = useState<string[]>([defaultSection]);
  const [customFormatsMode, setCustomFormatsMode] = useState(false);
  const [formatPanelOpen, setFormatPanelOpen] = useState(false);
  const [selectedFormats, setSelectedFormats] = useState<string[]>(() =>
    getDefaultOfficialFormats(defaultExamType, [defaultSection], defaultProfile),
  );
  const [difficulty, setDifficulty] = useState(2); // 0-indexed => 3/5 (Intermediate)
  const [autoTopics, setAutoTopics] = useState(true);
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>([]);
  const [topicTrimNotice, setTopicTrimNotice] = useState<string | null>(null);
  const [questionCount, setQuestionCount] = useState(5);
  const [mode, setMode] = useState<"quick" | "agentic">("quick");

  const setStudyActivity = useStudyActivityStore((s) => s.setActivity);
  const clearStudyActivity = useStudyActivityStore((s) => s.clearActivity);

  const availableSections = useMemo(
    () => getExamSections(examType, examProfile),
    [examType, examProfile],
  );
  const examTopics = useMemo(() => getExamTopics(examType), [examType]);
  const difficultyBands = useMemo(
    () => getExamDifficultyBands(examType, examProfile),
    [examType, examProfile],
  );
  const currentDifficultyBand = useMemo(
    () => getDifficultyBand(examType, difficulty + 1, examProfile),
    [examType, difficulty, examProfile],
  );
  const officialTotalQuestions = useMemo(
    () => getOfficialTotalQuestionCount(examType, selectedSections, examProfile),
    [examType, selectedSections, examProfile],
  );
  const questionPresets = useMemo(
    () => getExamQuestionCountPresets(examType, selectedSections, examProfile),
    [examType, selectedSections, examProfile],
  );

  // Realistic slider maximum aligned with selected sections & user's max allowance
  const sliderMax = useMemo(() => {
    const upperByExam =
      officialTotalQuestions <= 4
        ? Math.max(officialTotalQuestions * 3, 6)
        : officialTotalQuestions <= 15
          ? Math.max(officialTotalQuestions, 15)
          : Math.max(officialTotalQuestions, 40);
    return Math.max(selectedSections.length, Math.min(maxAllowedQuestions, upperByExam));
  }, [officialTotalQuestions, maxAllowedQuestions, selectedSections.length]);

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

  // Keep selected formats aligned with current exam/profile/sections.
  // In auto mode (default), always match all authentic formats for selected sections.
  useEffect(() => {
    const defaultFormats = getDefaultOfficialFormats(examType, selectedSections, examProfile);
    if (!customFormatsMode) {
      setSelectedFormats(defaultFormats);
      return;
    }
    setSelectedFormats((prev) => {
      const valid = prev.filter(
        (f) =>
          FORMATS.find((fmt) => fmt.id === f)?.allowedExams.includes(examType) &&
          selectedSections.some((sec) => supportsSectionFormat(sec, f, examType, examProfile)),
      );
      for (const sec of selectedSections) {
        if (!valid.some((fmt) => supportsSectionFormat(sec, fmt, examType, examProfile))) {
          valid.push(defaultSectionFormat(sec, examType, examProfile));
        }
      }
      return valid;
    });
  }, [examType, examProfile, selectedSections, customFormatsMode]);

  // Keep questionCount inside valid range when exam/sections/max allowance changes
  useEffect(() => {
    setQuestionCount((prev) => {
      if (prev > sliderMax) {
        return officialTotalQuestions <= sliderMax ? officialTotalQuestions : sliderMax;
      }
      if (prev < selectedSections.length) {
        return selectedSections.length;
      }
      // When switching from a tiny subjective paper (e.g. 2 essays) back to a normal objective paper
      if (officialTotalQuestions >= 16 && prev < 5 && selectedSections.length <= 5) {
        return Math.min(5, sliderMax);
      }
      return prev;
    });
  }, [sliderMax, officialTotalQuestions, selectedSections.length]);

  // Keep selected topics <= questionCount and valid for current exam
  const maxSelectableTopics = Math.min(questionCount, examTopics.length);
  useEffect(() => {
    setSelectedTopicIds((prev) => {
      const valid = prev.filter((id) => examTopics.some((t) => t.id === id));
      if (valid.length > maxSelectableTopics) {
        setTopicTrimNotice(
          isZh
            ? `题目数量已调整为 ${questionCount} 题，主题已自动保留前 ${maxSelectableTopics} 项。`
            : `Question count changed to ${questionCount}; kept the first ${maxSelectableTopics} topics.`,
        );
        return valid.slice(0, maxSelectableTopics);
      }
      return valid;
    });
  }, [examTopics, maxSelectableTopics, questionCount, isZh]);

  const changeExam = (nextExam: string, nextProfile = getExamProfile(nextExam)?.id) => {
    const allowed = getExamSections(nextExam, nextProfile);
    const switchingExamType = nextExam !== examType;
    setExamType(nextExam);
    setExamProfile(nextProfile);
    setCustomFormatsMode(false);
    setTopicTrimNotice(null);
    if (switchingExamType) {
      setAutoTopics(true);
      setSelectedTopicIds([]);
    }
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

  const focusSingleSection = (id: string) => {
    setSelectedSections([id]);
    const spec = availableSections.find((s) => s.id === id);
    if (spec && spec.officialQuestionCount <= 4) {
      setQuestionCount(Math.min(spec.officialQuestionCount, maxAllowedQuestions));
    }
  };

  const toggleFormatForSection = (sectionId: string, formatId: string) => {
    setCustomFormatsMode(true);
    setSelectedFormats((prev) => {
      const sectionFormats = prev.filter((f) =>
        supportsSectionFormat(sectionId, f, examType, examProfile),
      );
      if (prev.includes(formatId)) {
        // Ensure every selected section always keeps at least 1 format
        if (sectionFormats.length <= 1) return prev;
        return prev.filter((f) => f !== formatId);
      }
      return [...prev, formatId];
    });
  };

  const selectOnlyFormatForSection = (sectionId: string, formatId: string) => {
    setCustomFormatsMode(true);
    setSelectedFormats((prev) => {
      const others = prev.filter((f) => !supportsSectionFormat(sectionId, f, examType, examProfile));
      return others.includes(formatId) ? others : [...others, formatId];
    });
  };

  const resetSectionFormats = (sectionId: string) => {
    const officialForSection = getExamFormats(examType, sectionId, examProfile);
    setSelectedFormats((prev) => {
      const next = [...prev];
      for (const fmt of officialForSection) {
        if (!next.includes(fmt)) next.push(fmt);
      }
      return next;
    });
  };

  const toggleTopic = (topicId: string) => {
    setTopicTrimNotice(null);
    if (autoTopics) {
      setAutoTopics(false);
      setSelectedTopicIds([topicId]);
      return;
    }
    setSelectedTopicIds((prev) => {
      if (prev.includes(topicId)) {
        const next = prev.filter((t) => t !== topicId);
        if (next.length === 0) {
          setAutoTopics(true);
        }
        return next;
      }
      if (prev.length >= maxSelectableTopics) return prev;
      return [...prev, topicId];
    });
  };

  const requiredAllowance = generationTokenBudget({ mode, questionCount });
  const platformTooManyMsg = isMember ? aiText.tooManyMember : aiText.tooMany;
  const platformIssue = myCredit.isError
    ? aiText.loadError
    : !myCredit.data
      ? null
      : !hasFreeCredits
        ? aiText.unavailable
        : !myCredit.data.platformAiReady
          ? aiText.notConfigured
          : questionCount > maxAllowedQuestions
            ? platformTooManyMsg
            : !isAdmin && tokenBalance < requiredAllowance
              ? aiText.insufficient
              : null;

  const canUseAi = useFreeCredits
    ? !myCredit.isPending && !platformIssue && (isAdmin || (myCredit.data?.reservedAllowance ?? 0) === 0)
    : !!selectedConfig;

  const resolvedPromptTopics = useMemo(() => {
    if (autoTopics || selectedTopicIds.length === 0) {
      return examTopics.slice(0, Math.max(1, maxSelectableTopics)).map((t) => t.promptTopic);
    }
    return selectedTopicIds
      .slice(0, maxSelectableTopics)
      .map((id) => examTopics.find((t) => t.id === id)?.promptTopic)
      .filter((t): t is string => Boolean(t));
  }, [autoTopics, selectedTopicIds, examTopics, maxSelectableTopics]);

  const topicSummaryText = useMemo(() => {
    if (autoTopics || selectedTopicIds.length === 0) {
      return isZh ? "不限（AI 按考纲搭配）" : "Auto (Exam syllabus mix)";
    }
    const labels = selectedTopicIds
      .map((id) => {
        const item = examTopics.find((t) => t.id === id);
        return item ? (isZh ? item.labelZh : item.labelEn) : null;
      })
      .filter((x): x is string => Boolean(x));
    return labels.join("、");
  }, [autoTopics, selectedTopicIds, examTopics, isZh]);

  const handleGenerate = () => {
    if (useFreeCredits && !canUseAi) {
      setError(platformIssue ?? aiText.loading);
      return;
    }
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
    if (
      questionCount < selectedSections.length ||
      selectedSections.some(
        (sec) => !selectedFormats.some((fmt) => supportsSectionFormat(sec, fmt, examType, examProfile)),
      )
    ) {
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

    const eventName =
      mode === "agentic" ? AnalyticsEvent.AI_GENERATE_AGENTIC : AnalyticsEvent.AI_GENERATE_QUICK;
    trackUmamiEvent(eventName, {
      exam_type: examType,
      mode,
      sections: selectedSections,
      formats: selectedFormats,
      question_count: questionCount,
      topics: resolvedPromptTopics,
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
      topics: resolvedPromptTopics,
      questionCount,
      mode,
      apiKeyConfig,
    } as GenerateMutateInput);
  };

  const sectionSplits = useMemo(() => {
    if (selectedSections.length <= 1) return null;
    return computeExamSectionSplit(selectedSections, questionCount, examType, examProfile);
  }, [selectedSections, questionCount, examType, examProfile]);

  const customizableSections = useMemo(() => {
    return selectedSections.map((secId) => {
      const spec = availableSections.find((s) => s.id === secId);
      const sectionFormats = getExamFormats(examType, secId, examProfile);
      return {
        sectionId: secId,
        sectionName: sectionLabel(secId, ui, { examType, examProfile }),
        formats: sectionFormats,
        isSingleFixed: sectionFormats.length <= 1,
        content: spec?.content ?? "",
      };
    });
  }, [selectedSections, availableSections, examType, examProfile, ui]);

  const hasAnyMultiFormatSection = customizableSections.some((s) => !s.isSingleFixed);
  const activeResult = completedResults[activeTabIdx] ?? null;

  return (
    <div className="min-h-screen pt-8 pb-32 px-6 md:px-12 lg:px-16 max-w-7xl mx-auto bg-[var(--warm-cream)]">
      {/* Header */}
      <section className="flex flex-col gap-2 relative mb-10">
        <div className="absolute -left-8 -top-8 w-64 h-64 ai-glow pointer-events-none opacity-50" />
        <h1 className="text-4xl md:text-5xl font-headline font-extrabold text-[var(--clay-black)] tracking-tight">
          {ui("AI Exam Generator")}
        </h1>
        <p className="text-lg text-[var(--warm-charcoal)] max-w-2xl leading-relaxed">
          {isZh
            ? "按真实考试大纲智能组卷：选好考试、科目、题量与目标分数段即可直接开练，支持单科专项狂刷与全科模考。"
            : ui("Generate soal latihan dengan AI. Pilih exam, section, format, dan topik — sisanya AI yang kerjakan.")}
        </p>
        <div className="mt-4 flex flex-wrap gap-3 text-sm text-[var(--warm-charcoal)]">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--matcha-300)]/30 text-[var(--matcha-800)] font-medium">
            <MaterialIcon name="looks_one" className="text-sm" />
            {isZh ? "选考试与科目" : ui("Pilih exam & section")}
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--slushie-500)]/20 text-[var(--slushie-800)] font-medium">
            <MaterialIcon name="looks_two" className="text-sm" />
            {isZh ? "选真实题量与分数段" : ui("Atur jumlah & format")}
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--lemon-400)]/30 text-[var(--lemon-800)] font-medium">
            <MaterialIcon name="looks_3" className="text-sm" />
            {isZh ? "一键出题开练" : ui("Generate & simpan")}
          </span>
        </div>
      </section>

      {billingStatus.data && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-xl)] border-2 border-[var(--oat-border)] bg-[var(--pure-white)] px-5 py-3.5 clay-shadow">
          <div className="flex flex-wrap items-center gap-3 text-sm text-[var(--clay-black)]">
            <MaterialIcon name="auto_awesome" className="text-[var(--matcha-600)]" />
            <span>
              {isAdmin ? (
                <>
                  管理员全权限账号：
                  <strong className="text-[var(--matcha-700)]">
                    每日平台 AI 次数与题目数均不限（单次最高 {BYOK_MAX_QUESTIONS} 题）
                  </strong>
                </>
              ) : (
                <>
                  今日平台 AI 剩余次数：
                  <strong className="text-[var(--matcha-700)]">
                    {billingStatus.data.aiRemaining} / {billingStatus.data.aiLimit} 次
                  </strong>
                  {" · "}
                  单次最高{" "}
                  <strong className="text-[var(--matcha-700)]">
                    {platformMaxQuestionsForUser(
                      isMember,
                      billingStatus.data?.planCode,
                      billingStatus.data?.aiMaxQuestionsPerTask,
                    )} 题
                  </strong>
                  （包含 AI 生成题目与作文/口语批改，每日 0 点重置）
                </>
              )}
            </span>
          </div>
          <Link to="/pricing" className="text-xs font-bold text-[var(--matcha-700)] hover:underline">
            {isAdmin ? "管理会员与权益 →" : isMember ? "查看会员权益 →" : "升级会员解锁最高 120 题完整全科真题 →"}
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
        onRetry={() => {
          void myCredit.refetch();
        }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Configuration Panel */}
        <div className="lg:col-span-8 flex flex-col gap-9">
          {/* 1. Exam Type */}
          <div data-tour="generate-exam-type" className="flex flex-col gap-4">
            <label className="font-headline text-xl font-bold text-[var(--clay-black)]">
              {ui("Jenis Ujian")}
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {EXAM_TYPES.filter((t) => t.id !== "CPNS").map((t) => (
                <button
                  type="button"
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

          <ExamScope
            examType={examType}
            profile={examProfile}
            onProfileChange={(profile) => changeExam(examType, profile)}
            sections={selectedSections}
          />

          {/* 2. Section Selection — supports single-section deep drill & multi-section mock */}
          <div data-tour="generate-section" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <label className="font-headline text-xl font-bold text-[var(--clay-black)]">
                  {ui("Section")}
                </label>
                <span className="text-xs text-[var(--warm-charcoal)]">
                  {isZh ? "支持单科专练或多科组卷" : "Single-skill drill or multi-section"}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                {availableSections.length > 1 && selectedSections.length > 1 && (
                  <button
                    type="button"
                    onClick={() => focusSingleSection(selectedSections[0]!)}
                    className="text-[var(--matcha-800)] hover:underline font-medium"
                  >
                    {isZh ? "切回单科专练" : "Single section only"}
                  </button>
                )}
                {availableSections.length > 1 && selectedSections.length < availableSections.length && (
                  <button
                    type="button"
                    onClick={() => setSelectedSections(availableSections.map((s) => s.id))}
                    className="text-[var(--warm-charcoal)] hover:text-[var(--clay-black)] hover:underline"
                  >
                    {isZh ? "全选科目" : "Select all"}
                  </button>
                )}
                <span className="text-[var(--warm-charcoal)]">
                  {selectedSections.length} {ui("dipilih")}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {availableSections.map((s) => {
                const isSelected = selectedSections.includes(s.id);
                return (
                  <button
                    type="button"
                    key={s.id}
                    onClick={() => toggleSection(s.id)}
                    className={`flex items-center gap-2.5 px-5 py-3 rounded-[var(--radius-lg)] border-2 transition-all text-sm font-semibold clay-hover min-h-[56px] ${
                      isSelected
                        ? "bg-[var(--clay-black)] text-[var(--pure-white)] clay-shadow border-[var(--clay-black)]"
                        : "bg-[var(--pure-white)] text-[var(--warm-charcoal)] hover:bg-[var(--oat-light)] border-[var(--oat-border)]"
                    }`}
                  >
                    <MaterialIcon
                      name={
                        isSelected
                          ? "check_circle"
                          : SECTIONS.find((item) => item.id === s.id)?.icon ?? "menu_book"
                      }
                      className={`text-base shrink-0 ${isSelected ? "text-[var(--matcha-400)]" : ""}`}
                    />
                    <span className="flex flex-col items-start text-left">
                      <span>{ui(s.name)}</span>
                      <span
                        className={`text-[11px] font-normal ${
                          isSelected ? "text-[var(--pure-white)]/70" : "text-[var(--warm-charcoal)]/70"
                        }`}
                      >
                        {isZh
                          ? `真题 ${s.officialQuestionCount} 题`
                          : `Official ${s.officialQuestionCount}Q`}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedSections.length === 1 ? (
              <p className="text-xs text-[var(--matcha-800)] bg-[var(--matcha-300)]/25 px-3 py-2 rounded-[var(--radius-md)]">
                <MaterialIcon name="target" className="text-xs mr-1 inline" />
                {isZh
                  ? `当前为单科专项模式：本次生成的 ${questionCount} 道题将 100% 全部为「${sectionLabel(selectedSections[0]!, ui, { examType, examProfile })}」。`
                  : `Single-section drill: all ${questionCount} questions will focus on ${sectionLabel(selectedSections[0]!, ui, { examType, examProfile })}.`}
              </p>
            ) : (
              <p className="text-xs text-[var(--matcha-800)] bg-[var(--matcha-300)]/30 px-3 py-2 rounded-[var(--radius-md)]">
                <MaterialIcon name="tips_and_updates" className="text-xs mr-1 inline" />
                {isZh
                  ? `已选择 ${selectedSections.length} 个科目，将按真实考试各科题量比例智能分配（而非机械均分）。`
                  : `${selectedSections.length} sections selected. Questions are distributed proportionally by official exam weight.`}
              </p>
            )}
          </div>

          {/* 3. Question Count — Official Exam Presets */}
          <div data-tour="generate-count" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label className="font-headline text-xl font-bold text-[var(--clay-black)]">
                {ui("Jumlah Soal")}
                <span className="ml-2 text-sm font-normal text-[var(--warm-charcoal)]">
                  {questionCount} {ui("soal")}
                </span>
              </label>
              <span className="text-xs text-[var(--warm-charcoal)]">
                {isZh
                  ? `所选科目官方完整真题：共 ${officialTotalQuestions} 题`
                  : `Official paper total: ${officialTotalQuestions} questions`}
              </span>
            </div>

            <div
              className={`grid gap-3 ${
                questionPresets.length <= 3
                  ? "grid-cols-2 md:grid-cols-3"
                  : questionPresets.length === 5
                    ? "grid-cols-2 md:grid-cols-5"
                    : "grid-cols-2 md:grid-cols-4"
              }`}
            >
              {questionPresets.map((p) => {
                const exceedsLimit = p.value > maxAllowedQuestions;
                const needsMember =
                  exceedsLimit && useFreeCredits && !isMember && p.value <= 120;
                const isActive = questionCount === p.value && !exceedsLimit;
                return (
                  <button
                    type="button"
                    key={p.value}
                    onClick={() => {
                      if (!exceedsLimit) setQuestionCount(p.value);
                    }}
                    disabled={exceedsLimit}
                    title={
                      needsMember
                        ? "普通用户平台 AI 单次最多 20 题，开通任意会员即可使用账户内会员额度解锁全部完整真题（最高 120 题）"
                        : exceedsLimit
                          ? `超出当前单次上限（${maxAllowedQuestions} 题），可切换个人 API Key 或分次练习`
                          : undefined
                    }
                    className={`py-3.5 px-2.5 rounded-[var(--radius-lg)] text-sm font-semibold transition-all flex flex-col items-center justify-center gap-1 min-h-[80px] relative ${
                      exceedsLimit
                        ? "bg-[var(--oat-light)]/70 text-[var(--warm-charcoal)]/60 cursor-not-allowed border-2 border-dashed border-[var(--oat-border)]"
                        : isActive
                          ? "bg-[var(--clay-black)] text-[var(--pure-white)] clay-shadow clay-hover border-2 border-[var(--clay-black)]"
                          : "bg-[var(--pure-white)] text-[var(--warm-charcoal)] hover:bg-[var(--oat-light)] clay-hover border-2 border-[var(--oat-border)]"
                    }`}
                  >
                    <span className="font-bold">
                      {p.value} {ui("soal")}
                    </span>
                    <span
                      className={`text-xs text-center leading-snug ${
                        isActive ? "text-[var(--pure-white)]/80" : "text-[var(--warm-charcoal)]/75"
                      }`}
                    >
                      {isZh ? p.descZh : p.descEn}
                    </span>
                    {exceedsLimit && (
                      <span className="mt-0.5 text-[10px] px-2 py-0.5 rounded-full bg-[var(--lemon-400)]/40 text-[var(--clay-black)] font-medium">
                        {needsMember
                          ? isZh
                            ? "会员解锁"
                            : "Member"
                          : isZh
                            ? "需自备 Key"
                            : "Own API Key"}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {useFreeCredits &&
              questionPresets.some((p) => p.value > maxAllowedQuestions) && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--warm-charcoal)] bg-[var(--oat-light)]/60 px-3.5 py-2.5 rounded-[var(--radius-md)]">
                  <span>
                    {!isMember
                      ? "提示：普通用户平台 AI 单次最多 20 题；开通任意会员即可使用账户内平台 AI 额度解锁最高 120 题（覆盖雅思 85 题等完整全科真题）。"
                      : `提示：当前账号单次最高支持 ${maxAllowedQuestions} 题，直接消耗账户内平台 AI 额度；超过 120 题请拆分为多场模考。`}
                  </span>
                  {!isMember && (
                    <Link
                      to="/pricing"
                      className="font-bold text-[var(--matcha-800)] hover:underline whitespace-nowrap"
                    >
                      升级会员 →
                    </Link>
                  )}
                </div>
              )}

            <div className="flex items-center gap-3 mt-1">
              <span className="text-xs font-medium text-[var(--warm-charcoal)] whitespace-nowrap">
                {ui("Custom:")}
              </span>
              <input
                type="range"
                aria-label={isZh ? "自定义题目数量" : "Custom question count"}
                min={selectedSections.length}
                max={sliderMax}
                value={Math.min(Math.max(questionCount, selectedSections.length), sliderMax)}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="w-full h-2 bg-[var(--warm-silver)] rounded-full appearance-none cursor-pointer accent-[var(--clay-black)]"
              />
              <span className="text-xs font-bold text-[var(--clay-black)] w-10 text-right">
                {questionCount} {isZh ? "题" : ""}
              </span>
            </div>

            {/* Weighted Multi-Section Preview */}
            {sectionSplits && (
              <div className="mt-1 p-4 rounded-[var(--radius-lg)] bg-[var(--matcha-300)]/30 border border-[var(--matcha-400)]">
                <div className="flex items-center gap-2 mb-2 text-[var(--matcha-800)] font-semibold text-sm">
                  <MaterialIcon name="auto_awesome" className="text-xs" />
                  {isZh ? "按真题比例智能分配" : ui("Auto Multi-Section")}
                </div>
                <p className="text-[var(--matcha-800)]/85 text-xs mb-3">
                  {isZh
                    ? `本次共 ${questionCount} 题，将按各科真实考试题量权重分配到 ${sectionSplits.length} 个科目（写作/口语不会超出真题任务数）：`
                    : `${questionCount} questions distributed proportionally across ${sectionSplits.length} sections:`}
                </p>
                <div className="flex flex-wrap gap-2">
                  {sectionSplits.map((s) => {
                    const sec = availableSections.find((item) => item.id === s.section);
                    return (
                      <span
                        key={s.section}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--pure-white)] text-[var(--matcha-800)] text-xs font-medium border border-[var(--matcha-400)]"
                      >
                        <MaterialIcon
                          name={SECTIONS.find((item) => item.id === s.section)?.icon ?? "menu_book"}
                          className="text-[10px]"
                        />
                        {ui(sec?.name ?? s.section)}: {s.count} {ui("soal")}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 4. Difficulty — Official Exam Score / Level Bands */}
          <div data-tour="generate-difficulty" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label className="font-headline text-xl font-bold text-[var(--clay-black)]">
                {ui("Tingkat Kesulitan")}
              </label>
              <span className="text-xs font-medium text-[var(--matcha-800)]">
                {isZh
                  ? `当前目标：${currentDifficultyBand.tierZh} · ${currentDifficultyBand.rangeZh}`
                  : `Target: ${currentDifficultyBand.tierEn} · ${currentDifficultyBand.rangeEn}`}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {difficultyBands.map((band, i) => {
                const isSelected = difficulty === i;
                return (
                  <button
                    type="button"
                    key={band.level}
                    onClick={() => setDifficulty(i)}
                    className={`py-3.5 px-3.5 rounded-[var(--radius-lg)] text-sm font-semibold transition-all clay-hover min-h-[78px] flex flex-col items-center justify-center text-center gap-1 ${
                      isSelected
                        ? "bg-[var(--clay-black)] text-[var(--pure-white)] clay-shadow border-2 border-[var(--clay-black)]"
                        : "bg-[var(--pure-white)] text-[var(--warm-charcoal)] hover:bg-[var(--oat-light)] border-2 border-[var(--oat-border)]"
                    }`}
                  >
                    <span className="font-bold">{isZh ? band.tierZh : band.tierEn}</span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        isSelected
                          ? "bg-[var(--matcha-400)]/25 text-[var(--matcha-300)]"
                          : "bg-[var(--matcha-300)]/30 text-[var(--matcha-800)]"
                      }`}
                    >
                      {isZh ? band.rangeZh : band.rangeEn}
                    </span>
                    {isZh && (
                      <span
                        className={`text-[11px] font-normal leading-tight ${
                          isSelected ? "text-[var(--pure-white)]/70" : "text-[var(--warm-charcoal)]/70"
                        }`}
                      >
                        {band.descZh}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground">
              {isZh
                ? "分数区间用于对齐对应目标分段的词汇、句法与考点难度（例如雅思官方满分为 9.0 分），供练习参考。"
                : "Score/level bands calibrate vocabulary, syntax, and reasoning difficulty to your target score."}
            </p>
          </div>

          {/* 5. Exam-Authentic Topics — Strictly <= questionCount */}
          <div data-tour="generate-topic" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="font-headline text-xl font-bold text-[var(--clay-black)]">
                {isZh ? "考纲主题" : ui("Topik")}
              </label>
              <span className="text-xs text-[var(--warm-charcoal)]">
                {autoTopics
                  ? isZh
                    ? "当前：不限主题（AI 自动搭配）"
                    : "Auto syllabus mix"
                  : isZh
                    ? `已选 ${selectedTopicIds.length} / ${maxSelectableTopics}（最多不超过题目数）`
                    : `${selectedTopicIds.length} / ${maxSelectableTopics} selected (max = question count)`}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setAutoTopics(true);
                  setSelectedTopicIds([]);
                  setTopicTrimNotice(null);
                }}
                className={`px-4 py-2 rounded-full text-sm font-medium flex items-center gap-1.5 transition-all clay-hover min-h-[40px] ${
                  autoTopics
                    ? "bg-[var(--clay-black)] text-[var(--pure-white)] clay-shadow"
                    : "bg-[var(--pure-white)] text-[var(--warm-charcoal)] border border-[var(--oat-border)] hover:bg-[var(--oat-light)]"
                }`}
              >
                <MaterialIcon name="auto_awesome" className="text-sm" />
                {isZh ? "不限主题（AI 智能搭配）" : "Any topic (AI mix)"}
              </button>

              {examTopics.map((topic) => {
                const isSelected = !autoTopics && selectedTopicIds.includes(topic.id);
                const isLockedByLimit =
                  !autoTopics && !isSelected && selectedTopicIds.length >= maxSelectableTopics;
                return (
                  <button
                    type="button"
                    key={topic.id}
                    onClick={() => toggleTopic(topic.id)}
                    disabled={isLockedByLimit}
                    title={
                      isLockedByLimit
                        ? `当前共 ${questionCount} 道题，最多选择 ${maxSelectableTopics} 个主题`
                        : undefined
                    }
                    className={`px-4 py-2 rounded-full text-sm font-medium flex items-center gap-1.5 transition-all min-h-[40px] ${
                      isSelected
                        ? "bg-[var(--matcha-300)] text-[var(--matcha-800)] clay-hover"
                        : isLockedByLimit
                          ? "bg-[var(--oat-light)]/60 text-[var(--warm-silver)] cursor-not-allowed opacity-60"
                          : "bg-[var(--oat-light)] text-[var(--warm-charcoal)] hover:bg-[var(--matcha-300)] hover:text-[var(--matcha-800)] clay-hover"
                    }`}
                  >
                    <span>{isZh ? topic.labelZh : topic.labelEn}</span>
                    {isSelected && <MaterialIcon name="close" className="text-sm" />}
                  </button>
                );
              })}
            </div>

            {topicTrimNotice && (
              <p className="text-xs text-[var(--matcha-800)] bg-[var(--matcha-300)]/20 px-3 py-2 rounded-[var(--radius-md)]">
                {topicTrimNotice}
              </p>
            )}
          </div>

          {/* 6. Advanced Optional Format Customization — Collapsed by default */}
          <div
            data-tour="generate-format"
            className="rounded-[var(--radius-xl)] border-2 border-[var(--oat-border)] bg-[var(--pure-white)] overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setFormatPanelOpen((v) => !v)}
              aria-expanded={formatPanelOpen}
              className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[var(--oat-light)]/50 transition-colors"
            >
              <div className="flex flex-col gap-1">
                <span className="font-headline text-base font-bold text-[var(--clay-black)] flex items-center gap-2">
                  <MaterialIcon name="tune" className="text-base text-[var(--matcha-600)]" />
                  {isZh ? "高级自定义：题型微调（可选）" : "Advanced: Customize Question Formats"}
                </span>
                <span className="text-xs text-[var(--warm-charcoal)]">
                  {customFormatsMode
                    ? isZh
                      ? `已自定义 ${selectedFormats.length} 种题型（可随时一键恢复真题默认搭配）`
                      : `Customizing ${selectedFormats.length} formats`
                    : isZh
                      ? `默认已按真题考纲自动配齐所选科目的全部题型（共 ${selectedFormats.length} 种），无需重复勾选；如需专项只刷某一种小题型可点此展开。`
                      : `Auto-matched to official formats (${selectedFormats.length}). Expand only if you want to drill specific sub-formats.`}
                </span>
              </div>
              <MaterialIcon
                name={formatPanelOpen ? "expand_less" : "expand_more"}
                className="text-xl text-[var(--warm-charcoal)] shrink-0"
              />
            </button>

            {formatPanelOpen && (
              <div className="px-5 pb-5 pt-2 border-t border-[var(--oat-border)] flex flex-col gap-4">
                {customFormatsMode && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setCustomFormatsMode(false)}
                      className="text-xs font-semibold text-[var(--matcha-800)] hover:underline"
                    >
                      {isZh ? "恢复全部真题默认题型" : "Reset to official defaults"}
                    </button>
                  </div>
                )}

                {customizableSections.map((group) => (
                  <div
                    key={group.sectionId}
                    className="flex flex-col gap-2.5 p-3.5 rounded-[var(--radius-lg)] bg-[var(--oat-light)]/50"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[var(--clay-black)]">
                        {group.sectionName}
                      </span>
                      {!group.isSingleFixed && (
                        <button
                          type="button"
                          onClick={() => resetSectionFormats(group.sectionId)}
                          className="text-xs text-[var(--matcha-800)] hover:underline"
                        >
                          {isZh ? "全选本科目真题题型" : "Select all"}
                        </button>
                      )}
                    </div>

                    {group.isSingleFixed ? (
                      <p className="text-xs text-[var(--warm-charcoal)]">
                        {isZh
                          ? `已自动匹配固定真题题型：${group.formats
                              .map((f) =>
                                formatLabel(f, ui, {
                                  examType,
                                  examProfile,
                                  section: group.sectionId,
                                }),
                              )
                              .join("、")}（无需重复勾选）`
                          : `Fixed official format: ${group.formats
                              .map((f) =>
                                formatLabel(f, ui, {
                                  examType,
                                  examProfile,
                                  section: group.sectionId,
                                }),
                              )
                              .join(", ")}`}
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {group.formats.map((fmtId) => {
                          const isSelected = selectedFormats.includes(fmtId);
                          const sectionSelectedCount = group.formats.filter((f) =>
                            selectedFormats.includes(f),
                          ).length;
                          const label = formatLabel(fmtId, ui, {
                            examType,
                            examProfile,
                            section: group.sectionId,
                          });
                          return (
                            <div key={fmtId} className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => toggleFormatForSection(group.sectionId, fmtId)}
                                disabled={isSelected && sectionSelectedCount <= 1}
                                title={
                                  isSelected && sectionSelectedCount <= 1
                                    ? "每个科目至少保留 1 种题型"
                                    : undefined
                                }
                                className={`px-3.5 py-2 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all min-h-[36px] ${
                                  isSelected
                                    ? "bg-[var(--matcha-300)] text-[var(--matcha-800)]"
                                    : "bg-[var(--pure-white)] text-[var(--warm-charcoal)] border border-[var(--oat-border)] hover:bg-[var(--matcha-300)]/40"
                                }`}
                              >
                                {label}
                                {isSelected && sectionSelectedCount > 1 && (
                                  <MaterialIcon name="close" className="text-xs" />
                                )}
                              </button>
                              {group.formats.length > 1 &&
                                !(isSelected && sectionSelectedCount === 1) && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      selectOnlyFormatForSection(group.sectionId, fmtId)
                                    }
                                    className="text-[11px] px-2 py-1 rounded-full text-[var(--warm-charcoal)] hover:text-[var(--clay-black)] hover:bg-[var(--pure-white)] transition-colors"
                                    title={isZh ? `本科目只练「${label}」` : `Only ${label}`}
                                  >
                                    {isZh ? "仅练" : "Only"}
                                  </button>
                                )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}

                {!hasAnyMultiFormatSection && (
                  <p className="text-xs text-[var(--warm-charcoal)]">
                    {isZh
                      ? "当前所选科目均为固定真题题型，已自动为你配好，直接点击右侧「生成并开始」即可。"
                      : "All selected sections use fixed official formats and are ready to generate."}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Live Preview Card */}
        <div data-tour="generate-blueprint" className="lg:col-span-4">
          <TestBlueprintCard
            examType={examType}
            selectedSections={selectedSections}
            sectionSplits={sectionSplits}
            examProfile={examProfile}
            selectedFormats={selectedFormats}
            isCustomFormats={customFormatsMode}
            difficultyTitle={isZh ? currentDifficultyBand.tierZh : currentDifficultyBand.tierEn}
            difficultyRange={isZh ? currentDifficultyBand.rangeZh : currentDifficultyBand.rangeEn}
            topicSummary={topicSummaryText}
            questionCount={questionCount}
            officialTotalQuestions={officialTotalQuestions}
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
              <h2 className="text-2xl font-headline font-bold text-[var(--clay-black)]">
                {ui("Hasil Generate")}
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={resetAll}
                className="text-[var(--warm-charcoal)] hover:text-[var(--pomegranate-400)]"
              >
                <MaterialIcon name="delete_sweep" className="text-sm mr-1" />
                {ui("Bersihkan")}
              </Button>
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
                    type="button"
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
                      className={`text-sm ${isActive ? "text-[var(--matcha-400)]" : ""} ${
                        questions.length === 0 && !isActive ? "animate-spin" : ""
                      }`}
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
        steps={
          locale === "zh-CN"
            ? generatePageStepsZh
            : locale === "en-US"
              ? generatePageStepsEn
              : generatePageSteps
        }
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
    content:
      "Pilih jenis ujian yang ingin kamu latih. Tersedia IELTS, TOEFL, JLPT, HSK, Goethe, TOPIK (Korea), TOAFL (Arab), dan DELE (Spanyol).",
    spotlightPadding: 8,
  },
  {
    target: "[data-tour='generate-section']",
    title: "Section",
    content:
      "Pilih satu section untuk latihan fokus atau beberapa section sekaligus sesuai kebutuhan.",
    spotlightPadding: 8,
  },
  {
    target: "[data-tour='generate-count']",
    title: "Jumlah Soal",
    content:
      "Preset jumlah soal menyesuaikan struktur resmi ujian dan section yang kamu pilih.",
    spotlightPadding: 8,
  },
  {
    target: "[data-tour='generate-difficulty']",
    title: "Tingkat Kesulitan",
    content:
      "Pilih tingkat kesulitan beserta rentang skor/level resmi yang sesuai dengan ujian pilihanmu.",
    spotlightPadding: 8,
  },
  {
    target: "[data-tour='generate-topic']",
    title: "Topik",
    content:
      "Biarkan AI memilih topik otomatis, atau pilih sendiri topik ujian (jumlah topik tidak melebihi jumlah soal).",
    spotlightPadding: 8,
  },
  {
    target: "[data-tour='generate-format']",
    title: "Format Soal (Opsional)",
    content:
      "Secara default format soal sudah disesuaikan otomatis dengan ujian resmi. Buka bagian ini jika ingin melatih satu format tertentu saja.",
    spotlightPadding: 8,
  },
  {
    target: "[data-tour='generate-blueprint']",
    title: "Test Blueprint & Generate",
    content:
      "Ringkasan konfigurasi kamu. Pilih mode Quick (cepat) atau Agentic (multi-tahap), lalu mulai generate!",
    spotlightPadding: 8,
  },
];

const generatePageStepsZh: Step[] = generatePageSteps.map((step, index) => ({
  ...step,
  title: [
    "考试类型",
    "科目（支持单科专练）",
    "真实题量预设",
    "难度与目标分数段",
    "考纲主题",
    "高级自定义：题型微调",
    "出题方案与生成",
  ][index],
  content: [
    "选择要练习的考试，包括 IELTS、TOEFL、JLPT、HSK、Goethe、TOPIK、TOAFL 和 DELE。",
    "点击即可单选某科专练（如整套全练听力或阅读），也可多选按真题比例组卷。",
    "题量预设会根据真实考试卷面动态切换，例如雅思阅读 40 题、雅思写作 2 题。",
    "5 档难度直接标明对应的真实官方分数或等级区间，帮助精准对标目标分。",
    "默认由 AI 按该考试考纲自动搭配主题；手动勾选时数量不会超过题目总数。",
    "默认已按真题自动配齐题型，无需重复选；想只练某一个小题型时可展开微调。",
    "核对右侧出题方案、真实配比与预计耗时，选择快速或分步生成即可开始。",
  ][index],
}));

const generatePageStepsEn: Step[] = generatePageSteps.map((step, index) => ({
  ...step,
  title: [
    "Exam Type",
    "Section",
    "Official Question Presets",
    "Difficulty & Score Bands",
    "Exam Topics",
    "Optional Format Tuning",
    "Blueprint and Generate",
  ][index],
  content: [
    "Choose the exam you want to practice.",
    "Pick one section for focused drilling or combine multiple sections.",
    "Question presets adapt to real official paper counts for each exam and section.",
    "Difficulty tiers map directly to official score or level bands.",
    "Use automatic syllabus topics or pick specific topics (capped by question count).",
    "Formats match official tasks automatically. Expand only if you want to focus on a specific format.",
    "Review your blueprint and launch quick or step-by-step generation.",
  ][index],
}));
