export const PLATFORM_USER_DAILY_LIMIT = 100_000;
export const PLATFORM_DAILY_LIMIT = 1_000_000;
export const PLATFORM_MAX_QUESTIONS = 20;
export const PLATFORM_MEMBER_MAX_QUESTIONS = 40;

export const PLAN_MAX_QUESTIONS_BY_CODE: Record<string, number> = {
  monthly: 40,
  half_year: 60,
  yearly: 80,
};

export const PLAN_DAILY_BUDGET_MULTIPLIER: Record<string, number> = {
  monthly: 2,
  half_year: 4,
  yearly: 8,
};

export function platformMaxQuestionsForUser(
  isMember: boolean,
  planCode?: string | null,
  overrideMax?: number | null,
): number {
  if (!isMember) return PLATFORM_MAX_QUESTIONS;
  if (typeof overrideMax === "number" && overrideMax >= PLATFORM_MAX_QUESTIONS) {
    return overrideMax;
  }
  if (planCode && planCode in PLAN_MAX_QUESTIONS_BY_CODE) {
    return PLAN_MAX_QUESTIONS_BY_CODE[planCode]!;
  }
  return PLATFORM_MEMBER_MAX_QUESTIONS;
}

/** Shared admission estimate; the provider budget applies to the whole task. */
export function generationTokenBudget(input: { mode: "quick" | "agentic"; questionCount: number }) {
  return input.mode === "agentic" ? 12000 + input.questionCount * 6000 : 8000 + input.questionCount * 4000;
}
