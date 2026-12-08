import type { ExamSectionSpec } from "./exam-catalog";

export interface ExamTopicSpec {
  id: string;
  labelZh: string;
  labelEn: string;
  promptTopic: string;
}

export interface DifficultyBand {
  level: 1 | 2 | 3 | 4 | 5;
  tierZh: string;
  tierEn: string;
  /** Official score or level band label shown to Chinese learners. */
  rangeZh: string;
  /** Official score or level band label shown to English/Indonesian learners. */
  rangeEn: string;
  /** Short hint for Chinese learners. */
  descZh: string;
  /** Target proficiency instruction injected into AI generation prompts. */
  promptGuide: string;
}

export interface QuestionCountPreset {
  value: number;
  descZh: string;
  descEn: string;
  isOfficialFull?: boolean;
}

export const EXAM_TOPICS: Record<string, readonly ExamTopicSpec[]> = {
  IELTS: [
    { id: "ielts_science_env", labelZh: "自然科学与生态", labelEn: "Natural Science & Ecology", promptTopic: "Natural Science, Ecology & Environment" },
    { id: "ielts_tech_ai", labelZh: "科技与人工智能", labelEn: "Technology & AI", promptTopic: "Technology, Innovation & Artificial Intelligence" },
    { id: "ielts_education", labelZh: "教育与学术研究", labelEn: "Education & Research", promptTopic: "Education, Learning & Academic Research" },
    { id: "ielts_society", labelZh: "社会发展与人口", labelEn: "Society & Demographics", promptTopic: "Society, Urbanization & Demographics" },
    { id: "ielts_history", labelZh: "历史与考古发现", labelEn: "History & Archaeology", promptTopic: "History, Heritage & Archaeology" },
    { id: "ielts_business", labelZh: "经济与商业管理", labelEn: "Economics & Business", promptTopic: "Economics, Workplace & Business Management" },
    { id: "ielts_health", labelZh: "医学健康与心理", labelEn: "Health & Psychology", promptTopic: "Public Health, Medicine & Psychology" },
    { id: "ielts_arts", labelZh: "艺术建筑与文化", labelEn: "Arts & Architecture", promptTopic: "Arts, Architecture & Cultural Studies" },
    { id: "ielts_daily", labelZh: "日常生活与个人经历", labelEn: "Daily Life & Personal Experience", promptTopic: "Daily Life, Travel & Personal Experience" },
  ],
  TOEFL: [
    { id: "toefl_campus", labelZh: "校园通知与日常沟通", labelEn: "Campus & Daily Communication", promptTopic: "University Campus Life, Notices & Daily Communication" },
    { id: "toefl_biology", labelZh: "生物与环境科学", labelEn: "Biology & Ecology", promptTopic: "Biology, Zoology & Environmental Science" },
    { id: "toefl_history", labelZh: "历史与人类学", labelEn: "History & Anthropology", promptTopic: "World History, Archaeology & Anthropology" },
    { id: "toefl_earth", labelZh: "天文与地球科学", labelEn: "Astronomy & Earth Science", promptTopic: "Astronomy, Geology & Earth Science" },
    { id: "toefl_arts", labelZh: "艺术史与文学", labelEn: "Art History & Literature", promptTopic: "Art History, Music & Literature" },
    { id: "toefl_psychology", labelZh: "心理学与社会学", labelEn: "Psychology & Sociology", promptTopic: "Cognitive Psychology & Social Sciences" },
    { id: "toefl_business", labelZh: "商业经济与职场", labelEn: "Business & Workplace", promptTopic: "Economics, Business & Workplace Communication" },
    { id: "toefl_tech", labelZh: "科技与工程应用", labelEn: "Technology & Engineering", promptTopic: "Technology, Computing & Applied Engineering" },
  ],
  JLPT: [
    { id: "jlpt_daily", labelZh: "日常生活与出行消费", labelEn: "Daily Life & Shopping", promptTopic: "Japanese Daily Life, Shopping & Transportation" },
    { id: "jlpt_workplace", labelZh: "校园与职场敬语沟通", labelEn: "Campus & Workplace Keigo", promptTopic: "Japanese School, Office & Honorific Communication" },
    { id: "jlpt_notices", labelZh: "通知邮件与实用广告", labelEn: "Notices, Emails & Ads", promptTopic: "Practical Notices, Business Emails, Flyers & Instructions" },
    { id: "jlpt_culture", labelZh: "日本社会与文化习俗", labelEn: "Japanese Society & Culture", promptTopic: "Japanese Society, Traditions & Modern Culture" },
    { id: "jlpt_essays", labelZh: "评论随笔与观点论述", labelEn: "Essays & Critical Commentary", promptTopic: "Japanese Essays, Opinion Columns & Logical Arguments" },
    { id: "jlpt_tech_env", labelZh: "科技环保与当代议题", labelEn: "Science & Environment", promptTopic: "Science, Environment & Contemporary Issues in Japan" },
    { id: "jlpt_relations", labelZh: "人际关系与礼仪心理", labelEn: "Interpersonal & Etiquette", promptTopic: "Interpersonal Relationships, Social Etiquette & Psychology" },
  ],
  HSK: [
    { id: "hsk_daily", labelZh: "日常生活与家庭", labelEn: "Daily Life & Family", promptTopic: "Chinese Daily Life, Family & Routine Conversations" },
    { id: "hsk_campus", labelZh: "校园学习与考试", labelEn: "Campus & Study", promptTopic: "School Life, Study Habits & Campus Activities" },
    { id: "hsk_workplace", labelZh: "职场沟通与商务", labelEn: "Workplace & Business", promptTopic: "Workplace Communication, Career & Business" },
    { id: "hsk_culture", labelZh: "中国文化与传统习俗", labelEn: "Chinese Culture & Customs", promptTopic: "Chinese Culture, Festivals, Idioms & Traditional Customs" },
    { id: "hsk_travel", labelZh: "旅游交通与饮食", labelEn: "Travel, Transport & Food", promptTopic: "Travel, Transportation, Geography & Chinese Cuisine" },
    { id: "hsk_society", labelZh: "社会热点与科技生活", labelEn: "Society & Digital Life", promptTopic: "Modern Society, Digital Economy & Technology in Daily Life" },
    { id: "hsk_health", labelZh: "健康运动与环境保护", labelEn: "Health & Environment", promptTopic: "Health, Sports, Lifestyle & Environmental Protection" },
  ],
  GOETHE: [
    { id: "goethe_daily", labelZh: "日常生活与居住出行", labelEn: "Daily Life & Housing", promptTopic: "German Daily Life, Housing, Mobility & Errands" },
    { id: "goethe_work", labelZh: "职场求职与工作文化", labelEn: "Career & Workplace", promptTopic: "Job Applications, German Workplace & Professional Life" },
    { id: "goethe_edu", labelZh: "教育培训与校园", labelEn: "Education & Training", promptTopic: "Education, Vocational Training & University Life" },
    { id: "goethe_health", labelZh: "健康医疗与消费权益", labelEn: "Health & Consumer Life", promptTopic: "Health, Healthcare, Nutrition & Consumer Rights" },
    { id: "goethe_media", labelZh: "媒体与数字化生活", labelEn: "Media & Digital Life", promptTopic: "Media, Digitalization, Communication & Technology" },
    { id: "goethe_society", labelZh: "社会文化与环境保护", labelEn: "Society & Environment", promptTopic: "German Society, Culture, Sustainability & Environment" },
  ],
  TOPIK: [
    { id: "topik_daily", labelZh: "韩国日常生活与消费", labelEn: "Korean Daily Life", promptTopic: "Korean Daily Life, Shopping, Services & Lifestyle" },
    { id: "topik_work", labelZh: "校园与职场生活", labelEn: "Campus & Workplace", promptTopic: "Korean University, Office Culture & Career" },
    { id: "topik_notice", labelZh: "公告指南与实用信息", labelEn: "Notices & Practical Info", promptTopic: "Public Announcements, Guides, Advertisements & Graphs" },
    { id: "topik_culture", labelZh: "韩国文化与社会现象", labelEn: "Korean Culture & Society", promptTopic: "Korean Culture, Traditions & Contemporary Social Trends" },
    { id: "topik_news", labelZh: "新闻时事与经济科技", labelEn: "News, Economy & Tech", promptTopic: "News Articles, Economy, Science & Technology" },
    { id: "topik_health", labelZh: "心理健康与环境保护", labelEn: "Psychology & Environment", promptTopic: "Health, Psychology, Interpersonal Relations & Environment" },
  ],
  TOAFL: [
    { id: "toafl_lang", labelZh: "阿拉伯语言与文学", labelEn: "Arabic Language & Literature", promptTopic: "Modern Standard Arabic Language, Rhetoric & Literature" },
    { id: "toafl_history", labelZh: "历史文明与文化遗产", labelEn: "History & Civilization", promptTopic: "Arab & Islamic History, Civilization & Cultural Heritage" },
    { id: "toafl_edu", labelZh: "教育与学术研究", labelEn: "Education & Academia", promptTopic: "Education, Academic Discourse & Research in the Arab World" },
    { id: "toafl_daily", labelZh: "日常对话与校园生活", labelEn: "Daily & Campus Life", promptTopic: "Everyday Formal Dialogue & University Campus Life" },
    { id: "toafl_society", labelZh: "当代社会经济与科技", labelEn: "Society, Economy & Tech", promptTopic: "Contemporary Middle East Society, Economy & Science" },
    { id: "toafl_etiquette", labelZh: "社会礼仪与跨文化交流", labelEn: "Etiquette & Culture", promptTopic: "Social Etiquette, Ethics & Cross-Cultural Communication" },
  ],
  DELE: [
    { id: "dele_daily", labelZh: "西语日常与城市出行", labelEn: "Daily Life & Travel", promptTopic: "Hispanic Daily Life, City Transport & Travel" },
    { id: "dele_work", labelZh: "学习工作与租房生活", labelEn: "Work, Study & Housing", promptTopic: "Work, University Studies, Housing & Practical Transactions" },
    { id: "dele_health", labelZh: "饮食健康与休闲文化", labelEn: "Food, Health & Leisure", promptTopic: "Gastronomy, Health, Sports & Leisure Activities" },
    { id: "dele_culture", labelZh: "文化艺术与媒体资讯", labelEn: "Culture, Arts & Media", promptTopic: "Hispanic Arts, Literature, Cinema & News Media" },
    { id: "dele_society", labelZh: "社会议题与生态环境", labelEn: "Society & Environment", promptTopic: "Social Issues, Sustainability & Environment" },
    { id: "dele_tech", labelZh: "科技与现代生活方式", labelEn: "Science & Modern Life", promptTopic: "Science, Digital Habits & Modern Lifestyle" },
  ],
};

const DEFAULT_TOPICS: readonly ExamTopicSpec[] = EXAM_TOPICS.IELTS!;

export function getExamTopics(examType: string): readonly ExamTopicSpec[] {
  return EXAM_TOPICS[examType] ?? DEFAULT_TOPICS;
}

const JLPT_PASS_MARKS: Record<string, { levelName: string; passMark: number }> = {
  jlpt_n5: { levelName: "N5", passMark: 80 },
  jlpt_n4: { levelName: "N4", passMark: 90 },
  jlpt_n3: { levelName: "N3", passMark: 95 },
  jlpt_n2: { levelName: "N2", passMark: 90 },
  jlpt_n1: { levelName: "N1", passMark: 100 },
};

function makeCefrBands(levelTag: string, examName: string): readonly DifficultyBand[] {
  return [
    {
      level: 1,
      tierZh: "入门",
      tierEn: "Beginner",
      rangeZh: `${levelTag} 基础打底（<60/100分）`,
      rangeEn: `${levelTag} Foundation (<60/100)`,
      descZh: "夯实核心词汇与基础句型",
      promptGuide: `${examName} ${levelTag} foundational level (sub-passing warmup, target <60/100): high-frequency core vocabulary, clear sentence structure, straightforward distractors`,
    },
    {
      level: 2,
      tierZh: "初级",
      tierEn: "Elementary",
      rangeZh: `${levelTag} 合格线（60–69/100分）`,
      rangeEn: `${levelTag} Pass (60–69/100)`,
      descZh: "达到官方 60 分及格要求",
      promptGuide: `${examName} ${levelTag} official pass threshold (60–69/100): standard exam-level vocabulary and clear comprehension cues`,
    },
    {
      level: 3,
      tierZh: "中级",
      tierEn: "Intermediate",
      rangeZh: `${levelTag} 良好（70–79/100分）`,
      rangeEn: `${levelTag} Good (70–79/100)`,
      descZh: "稳妥通过并强化同义改写",
      promptGuide: `${examName} ${levelTag} solid performance (70–79/100): authentic paraphrasing and moderate inference`,
    },
    {
      level: 4,
      tierZh: "高级",
      tierEn: "Advanced",
      rangeZh: `${levelTag} 优秀（80–89/100分）`,
      rangeEn: `${levelTag} Very Good (80–89/100)`,
      descZh: "复杂语境推理与辨析",
      promptGuide: `${examName} ${levelTag} high-scoring band (80–89/100): nuanced distractors, subtle attitude/implicit meaning, rich idiomatic expressions`,
    },
    {
      level: 5,
      tierZh: "专家级",
      tierEn: "Expert",
      rangeZh: `${levelTag} 卓越（90–100/100分）`,
      rangeEn: `${levelTag} Distinction (90–100/100)`,
      descZh: "冲击高分与满分细节陷阱",
      promptGuide: `${examName} ${levelTag} top distinction band (90–100/100): maximal official difficulty within ${levelTag}, precise logical traps and high lexical density`,
    },
  ];
}

export function getExamDifficultyBands(examType: string, profile?: string): readonly DifficultyBand[] {
  switch (examType) {
    case "IELTS":
      return [
        {
          level: 1,
          tierZh: "入门",
          tierEn: "Beginner",
          rangeZh: "4.0–5.0 分",
          rangeEn: "Band 4.0–5.0",
          descZh: "打牢基础阅读与日常表达",
          promptGuide: "IELTS Academic Band 4.0–5.0: accessible academic/general passages, direct factual questions, clear vocabulary",
        },
        {
          level: 2,
          tierZh: "初级",
          tierEn: "Elementary",
          rangeZh: "5.0–6.0 分",
          rangeEn: "Band 5.0–6.0",
          descZh: "预科/基础留学达标水平",
          promptGuide: "IELTS Academic Band 5.0–6.0: standard academic texts with moderate paraphrasing and clear main ideas",
        },
        {
          level: 3,
          tierZh: "中级",
          tierEn: "Intermediate",
          rangeZh: "6.0–7.0 分",
          rangeEn: "Band 6.0–7.0",
          descZh: "主流留学申请达标分段",
          promptGuide: "IELTS Academic Band 6.0–7.0: authentic IELTS Academic complexity, synonym paraphrasing, True/False/Not Given nuance",
        },
        {
          level: 4,
          tierZh: "高级",
          tierEn: "Advanced",
          rangeZh: "7.0–8.0 分",
          rangeEn: "Band 7.0–8.0",
          descZh: "名校高分段与深度推理",
          promptGuide: "IELTS Academic Band 7.0–8.0: dense academic prose, implicit writer attitude, subtle distractors, complex clause structures",
        },
        {
          level: 5,
          tierZh: "专家级",
          tierEn: "Expert",
          rangeZh: "8.0–9.0 分",
          rangeEn: "Band 8.0–9.0",
          descZh: "接近母语 / 官方满分 9.0 冲刺",
          promptGuide: "IELTS Academic Band 8.0–9.0 (max official band 9.0): publication-grade academic discourse, fine semantic distinctions, rigorous logical traps",
        },
      ];
    case "TOEFL":
      return [
        {
          level: 1,
          tierZh: "入门",
          tierEn: "Beginner",
          rangeZh: "30–50 分（新制 2.0–2.5）",
          rangeEn: "30–50 (Band 2.0–2.5)",
          descZh: "基础校园场景与词汇入门",
          promptGuide: "TOEFL iBT 30–50 (2026 scale 2.0–2.5): straightforward campus notices and basic academic passages",
        },
        {
          level: 2,
          tierZh: "初级",
          tierEn: "Elementary",
          rangeZh: "51–70 分（新制 3.0–3.5）",
          rangeEn: "51–70 (Band 3.0–3.5)",
          descZh: "日常交流与基础学术理解",
          promptGuide: "TOEFL iBT 51–70 (2026 scale 3.0–3.5): clear daily-life and introductory university texts",
        },
        {
          level: 3,
          tierZh: "中级",
          tierEn: "Intermediate",
          rangeZh: "71–90 分（新制 4.0–4.5）",
          rangeEn: "71–90 (Band 4.0–4.5)",
          descZh: "海外本科常见达标线",
          promptGuide: "TOEFL iBT 71–90 (2026 scale 4.0–4.5): standard university lectures and academic reading with inference",
        },
        {
          level: 4,
          tierZh: "高级",
          tierEn: "Advanced",
          rangeZh: "91–108 分（新制 5.0–5.5）",
          rangeEn: "91–108 (Band 5.0–5.5)",
          descZh: "名校本科与研究生高分段",
          promptGuide: "TOEFL iBT 91–108 (2026 scale 5.0–5.5): rigorous academic lectures, nuanced rhetorical purpose and multi-step inference",
        },
        {
          level: 5,
          tierZh: "专家级",
          tierEn: "Expert",
          rangeZh: "109–120 分（新制 5.5–6.0）",
          rangeEn: "109–120 (Band 5.5–6.0)",
          descZh: "顶尖高校满分冲刺段",
          promptGuide: "TOEFL iBT 109–120 (2026 scale 5.5–6.0): top-tier academic rigor, subtle distractors and high lexical precision",
        },
      ];
    case "JLPT": {
      const info = JLPT_PASS_MARKS[profile ?? "jlpt_n3"] ?? JLPT_PASS_MARKS.jlpt_n3!;
      const pass = info.passMark;
      const lvl = info.levelName;
      return [
        {
          level: 1,
          tierZh: "入门",
          tierEn: "Beginner",
          rangeZh: `${lvl} 基础巩固（<${pass}/180分）`,
          rangeEn: `${lvl} Foundation (<${pass}/180)`,
          descZh: `夯实 ${lvl} 高频词汇与基础文法`,
          promptGuide: `JLPT ${lvl} foundational warmup (<${pass}/180): core ${lvl} kanji, vocabulary and grammar with clear context`,
        },
        {
          level: 2,
          tierZh: "初级",
          tierEn: "Elementary",
          rangeZh: `${lvl} 压线合格（${pass}–115/180分）`,
          rangeEn: `${lvl} Pass (${pass}–115/180)`,
          descZh: `达到 ${lvl} 官方 ${pass} 分合格线`,
          promptGuide: `JLPT ${lvl} official pass threshold (${pass}–115/180): standard ${lvl} exam items and straightforward reading/listening`,
        },
        {
          level: 3,
          tierZh: "中级",
          tierEn: "Intermediate",
          rangeZh: `${lvl} 稳妥通过（116–138/180分）`,
          rangeEn: `${lvl} Solid (116–138/180)`,
          descZh: `${lvl} 真实考场平均难度`,
          promptGuide: `JLPT ${lvl} solid pass (116–138/180): authentic ${lvl} nuance, near-synonym distinctions and multi-clause sentences`,
        },
        {
          level: 4,
          tierZh: "高级",
          tierEn: "Advanced",
          rangeZh: `${lvl} 高分进阶（139–160/180分）`,
          rangeEn: `${lvl} High Score (139–160/180)`,
          descZh: `攻克 ${lvl} 易混语法与长篇推理`,
          promptGuide: `JLPT ${lvl} high-score band (139–160/180): tricky ${lvl} grammar contrasts, implicit author intent and close distractors`,
        },
        {
          level: 5,
          tierZh: "专家级",
          tierEn: "Expert",
          rangeZh: `${lvl} 满分冲刺（161–180/180分）`,
          rangeEn: `${lvl} Near-Perfect (161–180/180)`,
          descZh: `${lvl} 压轴难题与极限辨析`,
          promptGuide: `JLPT ${lvl} top band (161–180/180): upper-edge ${lvl} vocabulary, subtle honorific/pragmatic traps and dense essays`,
        },
      ];
    }
    case "HSK": {
      if (profile === "hskk") {
        return makeCefrBands("HSKK", "HSKK");
      }
      const levelNum = Number((profile ?? "hsk_3").replace("hsk_", "")) || 3;
      const maxScore = levelNum <= 2 ? 200 : 300;
      const passScore = levelNum <= 2 ? 120 : 180;
      const tag = `HSK ${levelNum}级`;
      const b2End = levelNum <= 2 ? 139 : 209;
      const b3End = levelNum <= 2 ? 160 : 240;
      const b4End = levelNum <= 2 ? 180 : 270;
      return [
        {
          level: 1,
          tierZh: "入门",
          tierEn: "Beginner",
          rangeZh: `${tag} 基础巩固（<${passScore}/${maxScore}分）`,
          rangeEn: `HSK ${levelNum} Foundation (<${passScore}/${maxScore})`,
          descZh: "熟悉核心大纲词汇与基础句型",
          promptGuide: `HSK Level ${levelNum} foundational practice (<${passScore}/${maxScore}): core syllabus vocabulary and clear sentence structures`,
        },
        {
          level: 2,
          tierZh: "初级",
          tierEn: "Elementary",
          rangeZh: `${tag} 合格达标（${passScore}–${b2End}/${maxScore}分）`,
          rangeEn: `HSK ${levelNum} Pass (${passScore}–${b2End}/${maxScore})`,
          descZh: `达到官方 ${passScore} 分及格线`,
          promptGuide: `HSK Level ${levelNum} official passing level (${passScore}–${b2End}/${maxScore}): standard syllabus items`,
        },
        {
          level: 3,
          tierZh: "中级",
          tierEn: "Intermediate",
          rangeZh: `${tag} 熟练掌握（${b2End + 1}–${b3End}/${maxScore}分）`,
          rangeEn: `HSK ${levelNum} Solid (${b2End + 1}–${b3End}/${maxScore})`,
          descZh: "真实考场标准难度",
          promptGuide: `HSK Level ${levelNum} solid proficiency (${b2End + 1}–${b3End}/${maxScore}): natural context and near-synonym choices`,
        },
        {
          level: 4,
          tierZh: "高级",
          tierEn: "Advanced",
          rangeZh: `${tag} 高分强化（${b3End + 1}–${b4End}/${maxScore}分）`,
          rangeEn: `HSK ${levelNum} High Score (${b3End + 1}–${b4End}/${maxScore})`,
          descZh: "强化语境推理与近义词辨析",
          promptGuide: `HSK Level ${levelNum} high-score band (${b3End + 1}–${b4End}/${maxScore}): nuanced expressions, idioms and inference`,
        },
        {
          level: 5,
          tierZh: "专家级",
          tierEn: "Expert",
          rangeZh: `${tag} 满分冲刺（${b4End + 1}–${maxScore}/${maxScore}分）`,
          rangeEn: `HSK ${levelNum} Near-Perfect (${b4End + 1}–${maxScore}/${maxScore})`,
          descZh: "攻克压轴长文与细节陷阱",
          promptGuide: `HSK Level ${levelNum} near-perfect band (${b4End + 1}–${maxScore}/${maxScore}): top syllabus complexity and fine pragmatic traps`,
        },
      ];
    }
    case "GOETHE": {
      const levelTag = (profile ?? "goethe_b1").replace("goethe_", "").toUpperCase();
      return makeCefrBands(levelTag, "Goethe-Zertifikat");
    }
    case "DELE": {
      const levelTag = (profile ?? "dele_b2").replace("dele_", "").toUpperCase();
      return makeCefrBands(levelTag, "DELE");
    }
    case "TOPIK": {
      if (profile === "topik_i") {
        return [
          { level: 1, tierZh: "入门", tierEn: "Beginner", rangeZh: "<80/200 分（1级打底）", rangeEn: "<80/200 (Pre-Lv 1)", descZh: "基础韩文词汇与日常短句", promptGuide: "TOPIK I foundational (<80/200): basic vocabulary and simple daily sentences" },
          { level: 2, tierZh: "初级", tierEn: "Elementary", rangeZh: "80–139 分（TOPIK 1级）", rangeEn: "80–139 (Level 1)", descZh: "官方 1 级合格区间", promptGuide: "TOPIK I Level 1 (80–139/200): official Level 1 daily survival Korean" },
          { level: 3, tierZh: "中级", tierEn: "Intermediate", rangeZh: "140–169 分（TOPIK 2级）", rangeEn: "140–169 (Level 2)", descZh: "官方 2 级合格区间", promptGuide: "TOPIK I Level 2 (140–169/200): official Level 2 everyday communication and basic connectors" },
          { level: 4, tierZh: "高级", tierEn: "Advanced", rangeZh: "170–189 分（2级高分）", rangeEn: "170–189 (High Lv 2)", descZh: "2 级长对话与实用短文冲刺", promptGuide: "TOPIK I high Level 2 (170–189/200): longer beginner passages and subtle particle contrasts" },
          { level: 5, tierZh: "专家级", tierEn: "Expert", rangeZh: "190–200 分（近满分）", rangeEn: "190–200 (Near-Perfect)", descZh: "TOPIK I 满贯难度", promptGuide: "TOPIK I near-perfect (190–200/200): challenging end-of-paper TOPIK I items bridging toward Level 3" },
        ];
      }
      if (profile === "topik_speaking") {
        return [
          { level: 1, tierZh: "入门", tierEn: "Beginner", rangeZh: "1–2 级（0–69/200分）", rangeEn: "Lv 1–2 (0–69/200)", descZh: "基础问答与简单看图描述", promptGuide: "TOPIK Speaking Level 1–2 (0–69/200): simple personal answers and basic picture description" },
          { level: 2, tierZh: "初级", tierEn: "Elementary", rangeZh: "3 级（70–99/200分）", rangeEn: "Lv 3 (70–99/200)", descZh: "日常情境完整表达", promptGuide: "TOPIK Speaking Level 3 (70–99/200): familiar daily topics and coherent explanations" },
          { level: 3, tierZh: "中级", tierEn: "Intermediate", rangeZh: "4 级（100–129/200分）", rangeEn: "Lv 4 (100–129/200)", descZh: "社会话题与比较阐述", promptGuide: "TOPIK Speaking Level 4 (100–129/200): social topics, comparisons and polite register control" },
          { level: 4, tierZh: "高级", tierEn: "Advanced", rangeZh: "5 级（130–159/200分）", rangeEn: "Lv 5 (130–159/200)", descZh: "专业观点论证与图表分析", promptGuide: "TOPIK Speaking Level 5 (130–159/200): structured argument, data interpretation and formal expressions" },
          { level: 5, tierZh: "专家级", tierEn: "Expert", rangeZh: "6 级（160–200/200分）", rangeEn: "Lv 6 (160–200/200)", descZh: "流利思辨与母语级表达", promptGuide: "TOPIK Speaking Level 6 (160–200/200): abstract debate, sophisticated rhetoric and seamless fluency" },
        ];
      }
      return [
        { level: 1, tierZh: "入门", tierEn: "Beginner", rangeZh: "<120/300 分（3级打底）", rangeEn: "<120/300 (Pre-Lv 3)", descZh: "从初级过渡到中级长句", promptGuide: "TOPIK II foundational (<120/300): early-intermediate Korean texts and essential grammar" },
        { level: 2, tierZh: "初级", tierEn: "Elementary", rangeZh: "120–149 分（TOPIK 3级）", rangeEn: "120–149 (Level 3)", descZh: "官方 3 级合格区间", promptGuide: "TOPIK II Level 3 (120–149/300): everyday social texts, notices and standard intermediate grammar" },
        { level: 3, tierZh: "中级", tierEn: "Intermediate", rangeZh: "150–189 分（TOPIK 4级）", rangeEn: "150–189 (Level 4)", descZh: "官方 4 级（本科入学主流线）", promptGuide: "TOPIK II Level 4 (150–189/300): news summaries, workplace topics and intermediate-high nuance" },
        { level: 4, tierZh: "高级", tierEn: "Advanced", rangeZh: "190–229 分（TOPIK 5级）", rangeEn: "190–229 (Level 5)", descZh: "官方 5 级（研究生主流线）", promptGuide: "TOPIK II Level 5 (190–229/300): formal essays, editorials, Sino-Korean vocabulary and subtle inference" },
        { level: 5, tierZh: "专家级", tierEn: "Expert", rangeZh: "230–300 分（TOPIK 6级）", rangeEn: "230–300 (Level 6)", descZh: "官方最高 6 级学术思辨", promptGuide: "TOPIK II Level 6 (230–300/300): top academic/editorial Korean, complex discourse markers and precise nuance" },
      ];
    }
    case "TOAFL":
      return [
        { level: 1, tierZh: "入门", tierEn: "Beginner", rangeZh: "310–400 分", rangeEn: "310–400", descZh: "基础标准阿拉伯语结构", promptGuide: "TOAFL 310–400: foundational Modern Standard Arabic grammar and straightforward reading" },
        { level: 2, tierZh: "初级", tierEn: "Elementary", rangeZh: "401–450 分", rangeEn: "401–450", descZh: "基础达标与常见语法识别", promptGuide: "TOAFL 401–450: basic academic Arabic, core I'rab and sentence comprehension" },
        { level: 3, tierZh: "中级", tierEn: "Intermediate", rangeZh: "451–500 分", rangeEn: "451–500", descZh: "高校常见达标分数段", promptGuide: "TOAFL 451–500: intermediate university Arabic, clause agreement and inference" },
        { level: 4, tierZh: "高级", tierEn: "Advanced", rangeZh: "501–550 分", rangeEn: "501–550", descZh: "高分段语法辨错与学术阅读", promptGuide: "TOAFL 501–550: advanced academic prose, subtle I'rab errors and rhetorical structure" },
        { level: 5, tierZh: "专家级", tierEn: "Expert", rangeZh: "551–677 分", rangeEn: "551–677", descZh: "专家级学术与古典修辞冲刺", promptGuide: "TOAFL 551–677: near-native formal Arabic, dense classical/academic syntax and subtle distractors" },
      ];
    default:
      return [
        { level: 1, tierZh: "入门", tierEn: "Beginner", rangeZh: "基础 1/5", rangeEn: "Level 1/5", descZh: "入门练习", promptGuide: "Difficulty 1/5 (Beginner)" },
        { level: 2, tierZh: "初级", tierEn: "Elementary", rangeZh: "初级 2/5", rangeEn: "Level 2/5", descZh: "基础巩固", promptGuide: "Difficulty 2/5 (Elementary)" },
        { level: 3, tierZh: "中级", tierEn: "Intermediate", rangeZh: "中级 3/5", rangeEn: "Level 3/5", descZh: "标准难度", promptGuide: "Difficulty 3/5 (Intermediate)" },
        { level: 4, tierZh: "高级", tierEn: "Advanced", rangeZh: "高级 4/5", rangeEn: "Level 4/5", descZh: "进阶强化", promptGuide: "Difficulty 4/5 (Advanced)" },
        { level: 5, tierZh: "专家级", tierEn: "Expert", rangeZh: "专家 5/5", rangeEn: "Level 5/5", descZh: "高分冲刺", promptGuide: "Difficulty 5/5 (Expert)" },
      ];
  }
}

export function getDifficultyBand(examType: string, level: number, profile?: string): DifficultyBand {
  const bands = getExamDifficultyBands(examType, profile);
  const idx = Math.max(0, Math.min(Math.round(level) - 1, bands.length - 1));
  return bands[idx]!;
}

/**
 * Splits total questionCount across selected sections proportionally to their
 * official exam question counts, capping small subjective sections (like Writing
 * 2 tasks / Speaking 3 parts) at their official count when mixed with objective
 * sections so learners never get 10 essays in a 20-question mixed test.
 */
export function computeWeightedSectionSplit(
  selectedSections: readonly string[],
  questionCount: number,
  sectionSpecs?: readonly ExamSectionSpec[],
): Array<{ section: string; count: number }> {
  const sections = selectedSections.length > 0 ? [...selectedSections] : ["READING"];
  if (sections.length <= 1) {
    return [{ section: sections[0]!, count: questionCount }];
  }

  if (!sectionSpecs || sectionSpecs.length === 0) {
    const base = Math.floor(questionCount / sections.length);
    const remainder = questionCount % sections.length;
    return sections.map((section, i) => ({
      section,
      count: base + (i < remainder ? 1 : 0),
    }));
  }

  const metas = sections.map((id) => {
    const spec = sectionSpecs.find((s) => s.id === id);
    const official = spec?.officialQuestionCount ?? 20;
    const isSmallSubjective = Boolean(spec?.subjective && official <= 6);
    return { id, official, isSmallSubjective };
  });

  const hasObjective = metas.some((m) => !m.isSmallSubjective);
  const officialTotal = metas.reduce((sum, m) => sum + m.official, 0);

  // Start with 1 question per selected section to guarantee coverage.
  const counts = new Map<string, number>();
  for (const m of metas) {
    counts.set(m.id, 1);
  }

  let remaining = Math.max(0, questionCount - metas.length);
  if (remaining === 0) {
    return metas.map((m) => ({ section: m.id, count: counts.get(m.id)! }));
  }

  // Cap small subjective sections at their official task count when mixed with
  // objective sections and total requested <= officialTotal.
  const capFor = (m: (typeof metas)[number]) =>
    hasObjective && m.isSmallSubjective && questionCount <= officialTotal
      ? m.official
      : Number.POSITIVE_INFINITY;

  // Iterative Hamilton (largest remainder) distribution respecting caps.
  while (remaining > 0) {
    const eligible = metas.filter((m) => counts.get(m.id)! < capFor(m));
    if (eligible.length === 0) {
      // Fallback: remove caps if everything hit cap (only happens if questionCount > officialTotal).
      for (let i = 0; remaining > 0; i++) {
        const target = metas[i % metas.length]!;
        counts.set(target.id, counts.get(target.id)! + 1);
        remaining--;
      }
      break;
    }

    const totalWeight = eligible.reduce((sum, m) => sum + m.official, 0);
    let distributed = 0;
    const fractions: Array<{ meta: (typeof metas)[number]; frac: number }> = [];

    for (const m of eligible) {
      const capLeft = capFor(m) - counts.get(m.id)!;
      const exact = (remaining * m.official) / totalWeight;
      const whole = Math.min(Math.floor(exact), capLeft);
      if (whole > 0) {
        counts.set(m.id, counts.get(m.id)! + whole);
        distributed += whole;
      }
      if (counts.get(m.id)! < capFor(m)) {
        fractions.push({ meta: m, frac: exact - Math.floor(exact) });
      }
    }

    remaining -= distributed;

    if (remaining > 0) {
      fractions.sort((a, b) => b.frac - a.frac || b.meta.official - a.meta.official);
      let anyAdded = false;
      for (const item of fractions) {
        if (remaining <= 0) break;
        if (counts.get(item.meta.id)! < capFor(item.meta)) {
          counts.set(item.meta.id, counts.get(item.meta.id)! + 1);
          remaining--;
          anyAdded = true;
        }
      }
      if (!anyAdded) break;
    }
  }

  return metas.map((m) => ({ section: m.id, count: counts.get(m.id)! }));
}

export function buildExamQuestionCountPresets(
  selectedSections: readonly string[],
  sectionSpecs: readonly ExamSectionSpec[],
): QuestionCountPreset[] {
  const activeSpecs = selectedSections
    .map((id) => sectionSpecs.find((s) => s.id === id))
    .filter((s): s is ExamSectionSpec => Boolean(s));

  const minCount = Math.max(1, selectedSections.length);
  const officialTotal = activeSpecs.reduce((sum, s) => sum + (s.officialQuestionCount ?? 20), 0) || 20;
  const isSingleSection = activeSpecs.length <= 1;
  const fullLabelZh = isSingleSection ? "完整单科真题" : "完整全科真题";
  const fullLabelEn = isSingleSection ? "Full section paper" : "Full multi-section paper";

  // Small subjective papers (e.g., IELTS Writing 2 tasks, Speaking 3 parts, HSK6 Writing 1, TOPIK II Writing 4)
  if (officialTotal <= 4) {
    const raw: QuestionCountPreset[] = [];
    if (officialTotal === 1) {
      raw.push(
        { value: 1, descZh: "完整真题（1 题）", descEn: "Official paper (1 task)", isOfficialFull: true },
        { value: 2, descZh: "双倍强化练习", descEn: "Double practice" },
        { value: 3, descZh: "专项连刷", descEn: "Focused drill" },
      );
    } else if (officialTotal === 2) {
      raw.push(
        { value: Math.max(minCount, 1), descZh: "单题精练", descEn: "Single task drill" },
        { value: 2, descZh: `${fullLabelZh}`, descEn: fullLabelEn, isOfficialFull: true },
        { value: 4, descZh: "双倍强化", descEn: "Double set" },
      );
    } else if (officialTotal === 3) {
      raw.push(
        { value: Math.max(minCount, 1), descZh: "单部分练手", descEn: "Quick single part" },
        { value: 3, descZh: fullLabelZh, descEn: fullLabelEn, isOfficialFull: true },
        { value: 6, descZh: "双套强化", descEn: "Double set" },
      );
    } else {
      raw.push(
        { value: Math.max(minCount, 2), descZh: "半套精练", descEn: "Half set" },
        { value: 4, descZh: fullLabelZh, descEn: fullLabelEn, isOfficialFull: true },
        { value: 8, descZh: "双套强化", descEn: "Double set" },
      );
    }
    return dedupePresets(raw, minCount);
  }

  // Medium papers (5..15, e.g., TOPIK Speaking 6, HSK 3-5 Writing 10, TOEFL Writing 12, TOEFL Speaking 11)
  if (officialTotal <= 15) {
    const quick = Math.max(minCount, Math.min(3, Math.floor(officialTotal / 3)));
    const half = Math.max(quick + 1, Math.round(officialTotal / 2));
    const list: QuestionCountPreset[] = [
      { value: quick, descZh: "快速热身", descEn: "Quick warmup" },
    ];
    if (half < officialTotal) {
      list.push({ value: half, descZh: "半套精练", descEn: "Half set" });
    }
    list.push({ value: officialTotal, descZh: fullLabelZh, descEn: fullLabelEn, isOfficialFull: true });
    return dedupePresets(list, minCount);
  }

  // Standard papers (16..40, e.g., IELTS Reading 40, IELTS Listening 40, TOEFL Reading 35, Goethe B1 30, DELE B2 36, HSK1 20)
  if (officialTotal <= 40) {
    const quick = Math.max(minCount, 5);
    const focused = Math.max(quick + 1, officialTotal >= 36 ? Math.round(officialTotal / 3) : 10);
    const half = Math.max(focused + 1, Math.min(20, Math.round(officialTotal / 2)));
    const list: QuestionCountPreset[] = [
      { value: quick, descZh: "快速热身", descEn: "Quick warmup" },
    ];
    if (focused < officialTotal) {
      list.push({ value: focused, descZh: "专项精练", descEn: "Focused practice" });
    }
    if (half > focused && half < officialTotal) {
      list.push({ value: half, descZh: "半套模考", descEn: "Half mock" });
    }
    list.push({ value: officialTotal, descZh: fullLabelZh, descEn: fullLabelEn, isOfficialFull: true });
    return dedupePresets(list, minCount);
  }

  // Large papers (>40, e.g., TOPIK II Reading 50, JLPT N2 Reading 75, IELTS 4-skill 85, TOAFL 140)
  const quick = Math.max(minCount, 5);
  const focused = Math.max(quick + 1, 10);
  const standard = Math.max(focused + 1, 20);
  const intensive = 40;
  const list: QuestionCountPreset[] = [
    { value: quick, descZh: "快速热身", descEn: "Quick warmup" },
    { value: focused, descZh: "专项精练", descEn: "Focused practice" },
    { value: standard, descZh: "阶段模考", descEn: "Stage mock" },
    { value: intensive, descZh: "高强度模考", descEn: "Intensive mock" },
  ];

  // Include exact official full paper when within backend hard limit (120).
  if (officialTotal <= 120) {
    list.push({ value: officialTotal, descZh: fullLabelZh, descEn: fullLabelEn, isOfficialFull: true });
  }
  return dedupePresets(list, minCount);
}

function dedupePresets(list: QuestionCountPreset[], minCount: number): QuestionCountPreset[] {
  const seen = new Set<number>();
  const out: QuestionCountPreset[] = [];
  for (const item of list) {
    if (item.value < minCount || seen.has(item.value)) continue;
    seen.add(item.value);
    out.push(item);
  }
  return out;
}

/**
 * Estimates realistic study duration in minutes using official section pacing
 * instead of a flat `questionCount * 2` multiplier.
 */
export function estimateExamPracticeMinutes(
  selectedSections: readonly string[],
  questionCount: number,
  sectionSpecs: readonly ExamSectionSpec[],
): number {
  const splits = computeWeightedSectionSplit(selectedSections, questionCount, sectionSpecs);
  let totalMinutes = 0;
  for (const split of splits) {
    const spec = sectionSpecs.find((s) => s.id === split.section);
    const officialQ = spec?.officialQuestionCount ?? 20;
    const officialMin = spec?.officialMinutes ?? officialQ * 1.5;
    totalMinutes += (split.count / Math.max(1, officialQ)) * officialMin;
  }
  return Math.max(3, Math.round(totalMinutes));
}
