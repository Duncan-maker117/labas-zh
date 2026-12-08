/** Official skill scopes mapped to the response formats this application can practice.
 * Keep stored exam/section/format IDs stable; these are practice shapes, not full official papers.
 * Reviewed 2026-10-25. Sources are exposed in the UI and recorded in the acceptance log.
 */
import {
  EXAM_TOPICS,
  buildExamQuestionCountPresets,
  computeWeightedSectionSplit,
  estimateExamPracticeMinutes,
  getDifficultyBand,
  getExamDifficultyBands,
  getExamTopics,
  type DifficultyBand,
  type ExamTopicSpec,
  type QuestionCountPreset,
} from "./exam-presets";

export {
  EXAM_TOPICS,
  getDifficultyBand,
  getExamDifficultyBands,
  getExamTopics,
  type DifficultyBand,
  type ExamTopicSpec,
  type QuestionCountPreset,
};

export interface ExamSectionSpec {
  id: string;
  name: string;
  formats: readonly string[];
  content: string;
  labels?: Record<string, string>;
  /** Official full-section question/task count in the real exam paper. */
  officialQuestionCount: number;
  /** Official allotted duration in minutes for this section. */
  officialMinutes: number;
  /** True when the section consists mainly of open-ended writing/speaking tasks. */
  subjective?: boolean;
}
export interface ExamProfile {
  id: string;
  name: string;
  sections: readonly ExamSectionSpec[];
}
export interface ExamSpec {
  note: string;
  sources: readonly string[];
  profiles: readonly ExamProfile[];
}

interface SectionMeta {
  officialQuestionCount: number;
  officialMinutes: number;
  subjective?: boolean;
}

const section = (
  id: string,
  formats: string[],
  content: string,
  meta: SectionMeta,
  labels?: Record<string, string>,
  name?: string,
): ExamSectionSpec => ({
  id,
  name: name ?? ({ READING: "Reading", LISTENING: "Listening", WRITING: "Writing", SPEAKING: "Speaking" }[id] ?? id),
  formats,
  content,
  labels,
  officialQuestionCount: meta.officialQuestionCount,
  officialMinutes: meta.officialMinutes,
  ...(meta.subjective ? { subjective: true } : {}),
});

const JLPT_SECTION_COUNTS: Record<string, { readingQ: number; readingMin: number; listeningQ: number; listeningMin: number }> = {
  N5: { readingQ: 52, readingMin: 60, listeningQ: 24, listeningMin: 30 },
  N4: { readingQ: 60, readingMin: 80, listeningQ: 28, listeningMin: 35 },
  N3: { readingQ: 70, readingMin: 100, listeningQ: 28, listeningMin: 40 },
  N2: { readingQ: 75, readingMin: 105, listeningQ: 32, listeningMin: 50 },
  N1: { readingQ: 70, readingMin: 110, listeningQ: 36, listeningMin: 60 },
};

const HSK_SECTION_COUNTS: Record<string, { readingQ: number; readingMin: number; listeningQ: number; listeningMin: number; writingQ?: number; writingMin?: number }> = {
  "1": { readingQ: 20, readingMin: 17, listeningQ: 20, listeningMin: 15 },
  "2": { readingQ: 25, readingMin: 22, listeningQ: 35, listeningMin: 25 },
  "3": { readingQ: 30, readingMin: 30, listeningQ: 40, listeningMin: 35, writingQ: 10, writingMin: 15 },
  "4": { readingQ: 40, readingMin: 40, listeningQ: 45, listeningMin: 30, writingQ: 10, writingMin: 25 },
  "5": { readingQ: 45, readingMin: 45, listeningQ: 45, listeningMin: 30, writingQ: 10, writingMin: 40 },
  "6": { readingQ: 50, readingMin: 50, listeningQ: 50, listeningMin: 35, writingQ: 1, writingMin: 45 },
};

const GOETHE_SECTION_COUNTS: Record<string, { readingQ: number; readingMin: number; listeningQ: number; listeningMin: number; writingQ: number; writingMin: number; speakingQ: number; speakingMin: number }> = {
  A1: { readingQ: 15, readingMin: 25, listeningQ: 15, listeningMin: 20, writingQ: 2, writingMin: 20, speakingQ: 3, speakingMin: 15 },
  A2: { readingQ: 20, readingMin: 30, listeningQ: 20, listeningMin: 30, writingQ: 2, writingMin: 30, speakingQ: 3, speakingMin: 15 },
  B1: { readingQ: 30, readingMin: 65, listeningQ: 30, listeningMin: 40, writingQ: 3, writingMin: 60, speakingQ: 3, speakingMin: 15 },
  B2: { readingQ: 30, readingMin: 65, listeningQ: 30, listeningMin: 40, writingQ: 2, writingMin: 75, speakingQ: 2, speakingMin: 15 },
  C1: { readingQ: 30, readingMin: 65, listeningQ: 30, listeningMin: 40, writingQ: 2, writingMin: 75, speakingQ: 2, speakingMin: 20 },
  C2: { readingQ: 30, readingMin: 80, listeningQ: 30, listeningMin: 35, writingQ: 2, writingMin: 80, speakingQ: 2, speakingMin: 15 },
};

const DELE_SECTION_COUNTS: Record<string, { readingQ: number; readingMin: number; listeningQ: number; listeningMin: number; writingQ: number; writingMin: number; speakingQ: number; speakingMin: number }> = {
  A1: { readingQ: 25, readingMin: 45, listeningQ: 25, listeningMin: 25, writingQ: 2, writingMin: 25, speakingQ: 3, speakingMin: 15 },
  A2: { readingQ: 25, readingMin: 60, listeningQ: 25, listeningMin: 40, writingQ: 2, writingMin: 45, speakingQ: 3, speakingMin: 15 },
  B1: { readingQ: 30, readingMin: 70, listeningQ: 30, listeningMin: 40, writingQ: 2, writingMin: 60, speakingQ: 4, speakingMin: 15 },
  B2: { readingQ: 36, readingMin: 70, listeningQ: 30, listeningMin: 40, writingQ: 2, writingMin: 80, speakingQ: 3, speakingMin: 20 },
  C1: { readingQ: 40, readingMin: 90, listeningQ: 30, listeningMin: 50, writingQ: 2, writingMin: 80, speakingQ: 3, speakingMin: 20 },
  C2: { readingQ: 36, readingMin: 105, listeningQ: 30, listeningMin: 45, writingQ: 3, writingMin: 150, speakingQ: 3, speakingMin: 20 },
};

export const EXAM_CATALOG: Record<string, ExamSpec> = {
  TOEFL: {
    note: "TOEFL iBT: format effective from 21 January 2026. Reading, listening, writing and speaking have different tasks.",
    sources: ["https://www.ets.org/toefl/test-takers/ibt/about/content.html"],
    profiles: [{ id: "toefl_2026", name: "TOEFL iBT 2026", sections: [
      section("READING", ["multiple_choice", "fill_blank"], "Complete the Words; Read in Daily Life; Read an Academic Passage.", { officialQuestionCount: 35, officialMinutes: 30 }, { multiple_choice: "Daily-life / academic reading", fill_blank: "Complete the Words" }),
      section("LISTENING", ["multiple_choice"], "Listen and Choose a Response; Conversation; Announcement; Academic Talk.", { officialQuestionCount: 35, officialMinutes: 29 }, { multiple_choice: "Listening comprehension / choose a response" }),
      section("WRITING", ["essay", "sentence_arrangement"], "Build a Sentence; Write an Email; Write for an Academic Discussion.", { officialQuestionCount: 12, officialMinutes: 23, subjective: true }, { essay: "Email / academic discussion", sentence_arrangement: "Build a Sentence" }),
      section("SPEAKING", ["spoken_response"], "Listen and Repeat; Take an Interview. Text assessment does not measure pronunciation.", { officialQuestionCount: 11, officialMinutes: 8, subjective: true }, { spoken_response: "Repeat / interview response" }),
    ] }],
  },
  IELTS: {
    note: "IELTS Academic has four skills. Reading includes True/False/Not Given; listening uses different question types.",
    sources: ["https://ielts.org/take-a-test/test-types/ielts-academic-test", "https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-listening"],
    profiles: [{ id: "ielts_academic", name: "IELTS Academic", sections: [
      section("READING", ["multiple_choice", "true_false_not_given", "author_view", "matching_headings", "matching_information", "matching_pairs", "sentence_completion", "summary_completion", "fill_blank"], "Multiple choice; identifying information and views; matching; completion tasks.", { officialQuestionCount: 40, officialMinutes: 60 }),
      section("LISTENING", ["multiple_choice", "matching_pairs", "fill_blank", "sentence_completion"], "Multiple choice; matching; form, note and sentence completion. Image-labelling tasks need suitable visual material.", { officialQuestionCount: 40, officialMinutes: 30 }),
      section("WRITING", ["essay"], "Academic Task 1 describes visual information; Task 2 develops an argument.", { officialQuestionCount: 2, officialMinutes: 60, subjective: true }, { essay: "Academic report / argument essay" }),
      section("SPEAKING", ["spoken_response"], "Part 1 interview; Part 2 individual long turn; Part 3 discussion.", { officialQuestionCount: 3, officialMinutes: 14, subjective: true }, { spoken_response: "Interview / long turn / discussion" }),
    ] }],
  },
  JLPT: {
    note: "JLPT assesses language knowledge, reading and listening. It has no writing or speaking test. Test blocks differ by level.",
    sources: ["https://www.jlpt.jp/e/guideline/testsections.html"],
    profiles: ["N3", "N5", "N4", "N2", "N1"].map((level) => {
      const counts = JLPT_SECTION_COUNTS[level]!;
      return {
        id: `jlpt_${level.toLowerCase()}`,
        name: `JLPT ${level}`,
        sections: [
          section("READING", ["multiple_choice", "kanji_reading", "synonym", "particle_choice", "grammar_in_context", "sentence_arrangement", "cloze"], "Kanji and vocabulary; grammar choice and sentence composition; reading comprehension.", { officialQuestionCount: counts.readingQ, officialMinutes: counts.readingMin }, undefined, "Language knowledge & reading"),
          section("LISTENING", ["multiple_choice"], "Task-based comprehension, key points and quick responses; available tasks differ by level.", { officialQuestionCount: counts.listeningQ, officialMinutes: counts.listeningMin }),
        ],
      };
    }),
  },
  HSK: {
    note: "HSK 1–2: listening and reading; HSK 3–6: also writing. HSKK is a separate oral test. HSK 7–9 adds translation and is not offered as a complete paper here. HSK 3.0 is announced for 13 December 2026.",
    sources: ["https://www.chinesetest.cn/userfiles/file/HSKbyWord.pdf", "https://www.chinesetest.cn/HSK/7-9", "https://old.chinesetest.cn/gonewcontent.do?flag=kdnew&id=51336883"],
    profiles: [
      ...["3", "4", "5", "6", "1", "2"].map((level) => {
        const counts = HSK_SECTION_COUNTS[level]!;
        return {
          id: `hsk_${level}`,
          name: `HSK ${level}`,
          sections: [
            section("READING", ["multiple_choice", "matching_pairs", "fill_blank"], "Read words, sentences and passages at the selected HSK level.", { officialQuestionCount: counts.readingQ, officialMinutes: counts.readingMin }),
            section("LISTENING", ["multiple_choice"], "Listen to words, dialogues and passages at the selected HSK level.", { officialQuestionCount: counts.listeningQ, officialMinutes: counts.listeningMin }),
            ...(Number(level) >= 3 && counts.writingQ
              ? [section("WRITING", Number(level) <= 4 ? ["fill_blank", "sentence_arrangement"] : level === "5" ? ["essay", "sentence_arrangement"] : ["essay"], "Complete or arrange sentences at lower levels; produce written responses at higher levels.", { officialQuestionCount: counts.writingQ, officialMinutes: counts.writingMin ?? 25, subjective: Number(level) >= 5 })]
              : []),
          ],
        };
      }),
      {
        id: "hskk",
        name: "HSKK oral test",
        sections: [
          section("SPEAKING", ["spoken_response"], "HSKK oral practice: repetition, retelling and responses as appropriate to the chosen level.", { officialQuestionCount: 15, officialMinutes: 20, subjective: true }, { spoken_response: "HSKK oral response" }),
        ],
      },
    ],
  },
  GOETHE: {
    note: "Goethe-Zertifikat assesses reading, listening, writing and speaking. Task design and module organization differ by level.",
    sources: ["https://www.goethe.de/en/spr/prf/ueb.html"],
    profiles: ["B1", "A1", "A2", "B2", "C1", "C2"].map((level) => {
      const counts = GOETHE_SECTION_COUNTS[level]!;
      return {
        id: `goethe_${level.toLowerCase()}`,
        name: `Goethe ${level}`,
        sections: [
          section("READING", ["multiple_choice", "matching_information", "matching_pairs", "fill_blank"], "Reading comprehension and language use.", { officialQuestionCount: counts.readingQ, officialMinutes: counts.readingMin }),
          section("LISTENING", ["multiple_choice", "matching_pairs"], "Conversations, announcements and talks.", { officialQuestionCount: counts.listeningQ, officialMinutes: counts.listeningMin }),
          section("WRITING", ["essay"], "Written expression and interaction.", { officialQuestionCount: counts.writingQ, officialMinutes: counts.writingMin, subjective: true }),
          section("SPEAKING", ["spoken_response"], "Spoken expression and interaction.", { officialQuestionCount: counts.speakingQ, officialMinutes: counts.speakingMin, subjective: true }),
        ],
      };
    }),
  },
  TOPIK: {
    note: "TOPIK I has listening and reading; TOPIK II adds writing. TOPIK Speaking is a separate test.",
    sources: ["https://www.studyinkorea.go.kr/ko/plan/examAndKoreanStudy.do"],
    profiles: [
      {
        id: "topik_i",
        name: "TOPIK I",
        sections: [
          section("READING", ["multiple_choice", "grammar_in_context", "sentence_arrangement"], "Vocabulary, grammar and reading comprehension; objective questions.", { officialQuestionCount: 40, officialMinutes: 60 }),
          section("LISTENING", ["multiple_choice"], "Listen to dialogues and talks and choose the answer.", { officialQuestionCount: 30, officialMinutes: 40 }),
        ],
      },
      {
        id: "topik_ii",
        name: "TOPIK II",
        sections: [
          section("READING", ["multiple_choice", "grammar_in_context", "sentence_arrangement"], "Vocabulary, grammar and reading comprehension; objective questions.", { officialQuestionCount: 50, officialMinutes: 70 }),
          section("LISTENING", ["multiple_choice"], "Listen to dialogues and talks and choose the answer.", { officialQuestionCount: 50, officialMinutes: 60 }),
          section("WRITING", ["essay", "fill_blank"], "Complete short written texts, describe data and write an extended response.", { officialQuestionCount: 4, officialMinutes: 50, subjective: true }),
        ],
      },
      {
        id: "topik_speaking",
        name: "TOPIK Speaking",
        sections: [
          section("SPEAKING", ["spoken_response"], "Spoken expression and interaction.", { officialQuestionCount: 6, officialMinutes: 30, subjective: true }),
        ],
      },
    ],
  },
  TOAFL: {
    note: "TOAFL content varies by institution. This practice scope follows UIN Jakarta: listening, language structures and reading; it is not a universal four-skill exam.",
    sources: ["https://repository.uinjkt.ac.id/dspace/bitstream/123456789/28457/3/MUHBIB%20ABDUL%20WAHAB-FITK.pdf"],
    profiles: [{ id: "toafl_uin", name: "TOAFL · UIN Jakarta", sections: [
      section("READING", ["multiple_choice", "grammar_in_context", "sentence_completion", "error_recognition"], "Reading comprehension; sentence structures and expressions; identifying errors.", { officialQuestionCount: 90, officialMinutes: 75 }, undefined, "Reading & language structures"),
      section("LISTENING", ["multiple_choice"], "Arabic listening comprehension.", { officialQuestionCount: 50, officialMinutes: 40 }),
    ] }],
  },
  DELE: {
    note: "DELE tasks depend on level. These are reading, listening, written and oral practice skills; C1/C2 also use integrated tasks, not four identical standalone papers.",
    sources: ["https://examenes.cervantes.es/es/dele/examenes/b2", "https://berlin.cervantes.es/es/diplomas_espanol_dele/formato_niveles_examen_dele.htm"],
    profiles: ["B2", "A1", "A2", "B1", "C1", "C2"].map((level) => {
      const counts = DELE_SECTION_COUNTS[level]!;
      return {
        id: `dele_${level.toLowerCase()}`,
        name: `DELE ${level}`,
        sections: [
          section("READING", ["multiple_choice", "matching_pairs", "matching_information", "cloze"], "Reading comprehension and language use.", { officialQuestionCount: counts.readingQ, officialMinutes: counts.readingMin }),
          section("LISTENING", ["multiple_choice", "matching_pairs"], "Conversations, announcements and talks.", { officialQuestionCount: counts.listeningQ, officialMinutes: counts.listeningMin }),
          section("WRITING", ["essay"], "Written expression and interaction.", { officialQuestionCount: counts.writingQ, officialMinutes: counts.writingMin, subjective: true }),
          section("SPEAKING", ["spoken_response"], "Spoken expression and interaction.", { officialQuestionCount: counts.speakingQ, officialMinutes: counts.speakingMin, subjective: true }),
        ],
      };
    }),
  },
};

export function getExamProfile(exam: string, profile?: string) {
  const profiles = EXAM_CATALOG[exam]?.profiles ?? [];
  return profiles.find((item) => item.id === profile) ?? profiles[0];
}
export function getExamSections(exam: string, profile?: string): readonly ExamSectionSpec[] {
  return getExamProfile(exam, profile)?.sections ?? [];
}
export function getExamFormats(exam: string, sectionId?: string, profile?: string): string[] {
  return [...new Set(getExamSections(exam, profile).filter((s) => !sectionId || s.id === sectionId).flatMap((s) => s.formats))];
}
export function getExamFormatLabel(exam: string, format: string, sectionId?: string, profile?: string) {
  return sectionId ? getExamSections(exam, profile).find((s) => s.id === sectionId)?.labels?.[format] : undefined;
}
export function getOfficialTotalQuestionCount(exam: string, selectedSections: readonly string[], profile?: string): number {
  const specs = getExamSections(exam, profile);
  const active = selectedSections.length > 0
    ? selectedSections.map((id) => specs.find((s) => s.id === id)).filter((s): s is ExamSectionSpec => Boolean(s))
    : specs;
  return active.reduce((sum, s) => sum + s.officialQuestionCount, 0) || 20;
}
export function getExamQuestionCountPresets(exam: string, selectedSections: readonly string[], profile?: string): QuestionCountPreset[] {
  return buildExamQuestionCountPresets(selectedSections, getExamSections(exam, profile));
}
export function computeExamSectionSplit(
  selectedSections: readonly string[],
  questionCount: number,
  exam?: string,
  profile?: string,
): Array<{ section: string; count: number }> {
  const specs = exam ? getExamSections(exam, profile) : undefined;
  return computeWeightedSectionSplit(selectedSections, questionCount, specs);
}
export function estimatePracticeMinutes(
  exam: string,
  selectedSections: readonly string[],
  questionCount: number,
  profile?: string,
): number {
  return estimateExamPracticeMinutes(selectedSections, questionCount, getExamSections(exam, profile));
}
export function examGenerationInstruction(exam: string, sectionId: string, profile?: string) {
  const selected = getExamProfile(exam, profile);
  const skill = selected?.sections.find((s) => s.id === sectionId);
  return skill ? `Exam profile: ${selected!.name}. Official content scope: ${skill.content} Only generate the requested response formats; these are practice tasks, not a full official or adaptive test.` : "";
}
