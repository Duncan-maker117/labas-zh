import type { Question } from "@labas/ai/schemas";

export interface SeedPublicQuestion {
  examType: string;
  section: string;
  question: Question;
}

export const IELTS_TOEFL_PUBLIC_QUESTIONS: SeedPublicQuestion[] = [
  // ── IELTS Academic (15 questions across Reading, Listening, Writing, Speaking & difficulty 1..5) ──
  {
    examType: "IELTS",
    section: "LISTENING",
    question: {
      format: "multiple_choice",
      passageText:
        "Receptionist: Good morning, Riverside Community Sports Centre. How can I help? Caller: Hi, I'd like to sign up for the evening swimming class. Receptionist: Sure, our beginner adult session runs every Tuesday and Thursday from 7:30 pm. The standard monthly fee is £42, though students with a valid campus ID pay £30. Please bring your own goggles and towel.",
      questionText: "How much does a university student pay per month for the evening swimming class?",
      options: [
        { key: "A", text: "£24" },
        { key: "B", text: "£30" },
        { key: "C", text: "£42" },
        { key: "D", text: "£48" },
      ],
      correctAnswer: "B",
      explanation: "听力原文提到标准月费为 £42，但持有效校园卡的学生只需支付 £30（students with a valid campus ID pay £30），因此选 B。",
      difficulty: 1,
      skillTags: ["Listening", "Detail", "Numbers"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "IELTS",
    section: "LISTENING",
    question: {
      format: "fill_blank",
      passageText:
        "Guide: Welcome to the City Botanical Greenhouse. Before entering the Tropical Pavilion, please leave large backpacks in the lockers opposite the ticket desk. Photography without flash is permitted, and the café on the upper terrace closes at 4:45 pm sharp.",
      questionText: "Complete the visitor note: Leave large backpacks in the ______ across from the ticket desk.",
      correctAnswer: "lockers",
      explanation: "原文明确说明“leave large backpacks in the lockers opposite the ticket desk”，opposite 与 across from 为同义替换，填 lockers。",
      difficulty: 1,
      skillTags: ["Listening", "Note Completion", "Synonym"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "IELTS",
    section: "READING",
    question: {
      format: "true_false_not_given",
      passageText:
        "Public libraries in several Nordic cities have begun lending musical instruments, sewing machines, and thermal cameras alongside books. Although early critics warned that non-book items would suffer high breakage rates, municipal audits from 2022 to 2025 showed repair costs remained under 3% of annual budgets while active membership among young adults rose sharply.",
      questionText: "Statement: Repair costs for non-book library items exceeded critics' expectations between 2022 and 2025.",
      correctAnswer: "FALSE",
      explanation: "原文指出批评者原本担忧损坏率高，但 2022–2025 年审计显示维修成本仅占年度预算 3% 以下，说明实际维修费低于预期而非超出预期，因此为 FALSE。",
      difficulty: 2,
      skillTags: ["Reading", "True/False/Not Given"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "IELTS",
    section: "LISTENING",
    question: {
      format: "matching_pairs",
      passageText:
        "Tutor: Let's review where each fieldwork team should collect samples this Friday. Team Alpha will record bird calls near the North Marsh. Team Beta is assigned to test water salinity at the Estuary Pier, and Team Gamma will photograph lichen growth on the Granite Ridge.",
      questionText: "Match each fieldwork team (left) to its assigned task (1: Test salinity, 2: Record bird calls, 3: Photograph lichen).",
      options: [
        { left: "A (Team Alpha)", right: "1 (Test water salinity)" },
        { left: "B (Team Beta)", right: "2 (Record bird calls)" },
        { left: "C (Team Gamma)", right: "3 (Photograph lichen growth)" },
      ],
      correctAnswer: "A:2,B:1,C:3",
      explanation: "Alpha 负责北沼泽记录鸟鸣（2），Beta 在河口码头测水体盐度（1），Gamma 在花岗岩岭拍摄地衣（3），对应 A:2,B:1,C:3。",
      difficulty: 2,
      skillTags: ["Listening", "Matching"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "IELTS",
    section: "SPEAKING",
    question: {
      format: "spoken_response",
      passageText:
        "IELTS Speaking Part 2 Cue Card — Describe a quiet place where you like to study or concentrate. You should say: where this place is, how often you go there, what you usually do there, and explain why it helps you focus.",
      questionText: "Speak for 1–2 minutes answering all four bullet points on the cue card, using natural linking phrases and specific examples.",
      correctAnswer:
        "A quiet place where I often study is the reading room on the third floor of my municipal library. I go there at least three times a week, especially before major exams. Usually, I review academic articles and draft timed essays without checking my phone. It helps me concentrate because the natural daylight, strict silence policy, and absence of household distractions immediately put me into a focused mindset.",
      explanation: "评分要点：1. 完整覆盖题卡四个提示点（地点、频率、活动、原因）；2. 使用地道连接词与场景词汇（strict silence policy, household distractions）；3. 时态准确、细节具体，避免空泛套话。",
      difficulty: 2,
      skillTags: ["Speaking", "Part 2", "Fluency"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "IELTS",
    section: "READING",
    question: {
      format: "multiple_choice",
      passageText:
        "For decades, urban planners assumed wider arterial roads would relieve commuter bottlenecks. However, empirical traffic studies across North America and East Asia consistently observed 'induced demand': within two to five years of lane expansion, total vehicle miles rose to match the added capacity, leaving peak travel speeds nearly unchanged.",
      questionText: "What does the phenomenon of 'induced demand' suggest about widening city roads?",
      options: [
        { key: "A", text: "It permanently cuts peak-hour travel times by half." },
        { key: "B", text: "Extra road capacity tends to attract more traffic until congestion returns." },
        { key: "C", text: "Commuters switch rapidly from private cars to rail transit." },
        { key: "D", text: "Road construction costs decline in densely populated districts." },
      ],
      correctAnswer: "B",
      explanation: "文中指出车道拓宽两到五年内总车里程就会上升并填满新增容量，高峰车速几乎不变，说明扩容反而吸引更多车流，故选 B。",
      difficulty: 3,
      skillTags: ["Reading", "Inference", "Urban Planning"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "IELTS",
    section: "READING",
    question: {
      format: "matching_headings",
      passageText:
        "Paragraph A: Early glassmakers relied on wood-fired kilns that consumed vast tracts of coastal woodland before coal furnaces took over in the seventeenth century.\nParagraph B: When Venice centralized glassblowers onto Murano Island in 1291, the stated motive was fire prevention, though keeping trade secrets contained was equally vital.\nParagraph C: Modern architectural glass now integrates microscopic metallic coatings that reflect infrared heat while admitting visible sunlight.",
      questionText: "Choose the most suitable heading for Paragraphs A, B, and C from: 1. Keeping Innovation Behind Closed Doors, 2. From Timber Fuel to Industrial Heat, 3. Energy-Smart Glazing Today.",
      options: [
        { key: "1", text: "Keeping Innovation Behind Closed Doors" },
        { key: "2", text: "From Timber Fuel to Industrial Heat" },
        { key: "3", text: "Energy-Smart Glazing Today" },
      ],
      matchTargets: ["A", "B", "C"],
      correctAnswer: "A:2,B:1,C:3",
      explanation: "A 段讲玻璃窑炉从木材转向煤炭燃料（2）；B 段讲威尼斯将工匠集中到穆拉诺岛以防防火同时保守技术机密（1）；C 段讲现代建筑玻璃镀膜隔热透光（3）。",
      difficulty: 3,
      skillTags: ["Reading", "Matching Headings"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "IELTS",
    section: "READING",
    question: {
      format: "fill_blank",
      passageText:
        "Deep-sea hydrothermal vents support thriving ecosystems without sunlight. Instead of photosynthesis, resident bacteria oxidize dissolved hydrogen sulfide to synthesize organic nutrients—a process biologists call chemosynthesis.",
      questionText: "Complete the sentence using ONE WORD from the passage: Deep-sea vent bacteria produce nutrients through ______ rather than photosynthesis.",
      correctAnswer: "chemosynthesis",
      explanation: "题干定位“rather than photosynthesis”，原文指出微生物通过化能合成制造有机物（a process biologists call chemosynthesis），故填 chemosynthesis。",
      difficulty: 3,
      skillTags: ["Reading", "Gap Fill", "Science"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "IELTS",
    section: "WRITING",
    question: {
      format: "essay",
      passageText:
        "IELTS Academic Writing Task 2 — Some educators argue that universities should focus exclusively on teaching practical job skills, whereas others believe fostering broad critical inquiry and pure research remains essential. Discuss both views and give your own opinion.",
      questionText: "Write a clear, balanced response (at least 250 words in a full test; outline and write 2 developed body paragraphs with a conclusion for focused practice).",
      correctAnswer:
        "While vocational alignment helps graduates transition smoothly into evolving industries, reducing universities purely to job-training centers risks eroding long-term scientific and civic progress. Practical curricula certainly equip students with immediate workplace fluency; however, breakthroughs in medicine, computing, and policy frequently emerge from open-ended inquiry whose commercial value is not obvious at the outset. In my view, higher education serves learners best by pairing foundational analytical rigor with applied internships.",
      explanation: "评分维度：1. 任务回应（必须兼顾双方观点并明确个人立场）；2. 连贯衔接（合理使用 while, however, in my view 推进论证）；3. 学术词汇与复杂句型准确度。",
      difficulty: 3,
      skillTags: ["Writing", "Task 2", "Argumentation"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "IELTS",
    section: "READING",
    question: {
      format: "true_false_not_given",
      passageText:
        "Anthropologists excavating bronze vessels in the Yellow River basin noticed soot patterns indicating ritual feasts were prepared in communal courtyards rather than inside elite dwellings. However, whether invited guests brought their own grain rations or relied entirely on hosts remains unconfirmed by residue analysis.",
      questionText: "Statement: Residue tests proved that guests supplied their own grain for ritual feasts.",
      correctAnswer: "FALSE",
      explanation: "原文明确说残留物分析尚无法确认（remains unconfirmed）客人是否自带谷物，题目却说“已证明（proved）”，与原文矛盾，故为 FALSE。",
      difficulty: 4,
      skillTags: ["Reading", "True/False/Not Given", "Distinction"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "IELTS",
    section: "READING",
    question: {
      format: "author_view",
      passageText:
        "While biometric payment terminals speed up supermarket checkouts, I remain unconvinced that trading permanent physiological identifiers for a three-second convenience is prudent. Passwords can be revoked after a data breach; a compromised palm print cannot.",
      questionText: "Claim: The writer believes the convenience of biometric checkout justifies the security trade-off.",
      correctAnswer: "NO",
      explanation: "作者明确表示并不认为用永久生物特征换取三秒便利是明智之举（remain unconvinced... is prudent），与题干说法相反，故为 NO。",
      difficulty: 4,
      skillTags: ["Reading", "Author View", "Yes/No/NG"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "IELTS",
    section: "LISTENING",
    question: {
      format: "sentence_completion",
      passageText:
        "Lecturer: When designing acoustic panels for concert halls, engineers must balance sound absorption with controlled reflection. If soft foam covers every surface, audiences perceive the music as lifeless; conversely, excessive bare concrete creates muddy echoes.",
      questionText: "Choose the best completion: Covering every hall wall in soft foam makes performances sound ______.",
      options: [
        { key: "A", text: "unnaturally flat and dull" },
        { key: "B", text: "overly resonant and muddy" },
        { key: "C", text: "louder in the upper balcony" },
        { key: "D", text: "sharper during percussion solos" },
      ],
      correctAnswer: "A",
      explanation: "讲师指出若全用软泡沫吸音，听众会觉得音乐缺乏生气（lifeless），对应 A（平淡缺乏活力）；B 是光面混凝土导致的回声浑浊。",
      difficulty: 4,
      skillTags: ["Listening", "Lecture", "Paraphrase"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "IELTS",
    section: "SPEAKING",
    question: {
      format: "spoken_response",
      passageText:
        "IELTS Speaking Part 3 Discussion — Why do some people feel nostalgic about printed newspapers even though digital news updates faster and costs less?",
      questionText: "Give an analytical Part 3 answer comparing tactile ritual, information overload, and editorial curation.",
      correctAnswer:
        "I think much of that nostalgia stems from the pace and boundaries a printed paper imposes. Digital feeds update endlessly, which often triggers fatigue and fragmented attention, whereas a physical broadsheet has a clear beginning and end. On top of that, people associate print editions with curated editorial judgment and a calm morning routine away from glowing screens.",
      explanation: "Part 3 高分关键在于抽象分析与对比论证：指出纸媒的边界感与抗信息焦虑作用，词汇如 fragmented attention, editorial judgment 可冲刺 7.5–8.5 分。",
      difficulty: 4,
      skillTags: ["Speaking", "Part 3", "Abstract Reasoning"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "IELTS",
    section: "READING",
    question: {
      format: "matching_information",
      passageText:
        "Paragraph A: Coastal saltmarshes dampen storm surges far more economically than concrete seawalls, which demand costly maintenance.\nParagraph B: Telemetry collars fitted on migratory curlews revealed unexpected nocturnal detours over offshore wind farms.\nParagraph C: In 2024, Scottish regulators permitted carbon-credit sales only after independent teams verified peat depth across three successive winters.",
      questionText: "Match each piece of information to Paragraphs A, B, or C: 1. Evidence gathered from animal tracking devices, 2. Strict verification timing before issuing environmental credits, 3. Cost comparison between natural and artificial flood barriers.",
      options: [
        { key: "1", text: "Evidence gathered from animal tracking devices" },
        { key: "2", text: "Strict verification timing before issuing environmental credits" },
        { key: "3", text: "Cost comparison between natural and artificial flood barriers" },
      ],
      matchTargets: ["A", "B", "C"],
      correctAnswer: "1:B,2:C,3:A",
      explanation: "1（动物追踪设备证据）对应 B 段杓鹬遥测项圈；2（发放碳信用前的核查周期）对应 C 段连续三个冬天测量泥炭深度；3（自然与人工防洪成本对比）对应 A 段盐沼与混凝土海堤对比。",
      difficulty: 5,
      skillTags: ["Reading", "Matching Information", "Academic"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "IELTS",
    section: "READING",
    question: {
      format: "summary_completion",
      passageText:
        "Linguists studying endangered whistling languages on steep mountain islands found that high-pitched whistles remain intelligible across deep valleys at distances exceeding three kilometers, outperforming shouted speech in gusty wind. Yet rapid road construction and smartphone coverage have reduced younger villagers' reliance on long-distance signaling.",
      questionText: "Select the word that best completes the summary: Whistled communication carries clearly across wide valleys despite strong wind, yet modern roads and mobile networks have lowered residents' ______ on this skill. (Options: A. reliance, B. curiosity, C. resistance, D. expenditure)",
      options: [
        { key: "A", text: "reliance" },
        { key: "B", text: "curiosity" },
        { key: "C", text: "resistance" },
        { key: "D", text: "expenditure" },
      ],
      correctAnswer: "A",
      explanation: "原文末尾对应“reduced younger villagers' reliance on long-distance signaling”，摘要需填入 reliance（依赖），对应选项 A。",
      difficulty: 5,
      skillTags: ["Reading", "Summary Completion", "C2"],
      isCaseSensitive: false,
    },
  },

  // ── TOEFL iBT 2026 (10 questions across Reading, Listening, Writing, Speaking & difficulty 1..5) ──
  {
    examType: "TOEFL",
    section: "LISTENING",
    question: {
      format: "multiple_choice",
      passageText:
        "Student: Excuse me, does the shuttle to the West Campus Science Annex leave every twenty minutes today? Staff: Normally yes, but because of the marathon detour on Elm Street, it's running every thirty minutes until noon.",
      questionText: "What does the staff member explain about the campus shuttle?",
      options: [
        { key: "A", text: "It has stopped serving the Science Annex permanently." },
        { key: "B", text: "Its frequency is temporarily reduced due to a street closure." },
        { key: "C", text: "Passengers must book seats online before noon." },
        { key: "D", text: "It now departs faster every fifteen minutes." },
      ],
      correctAnswer: "B",
      explanation: "工作人员解释今天因 Elm Street 马拉松改道，班车在中午之前暂时改为每 30 分钟一班（原来每 20 分钟），故选 B。",
      difficulty: 1,
      skillTags: ["Listening", "Campus Life"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOEFL",
    section: "WRITING",
    question: {
      format: "sentence_arrangement",
      passageText:
        "TOEFL iBT Writing — Build a Sentence Task. Rearrange the given fragments into a grammatically correct inquiry email sentence to a professor.",
      questionText: "Order the parts into a polite sentence: (Context: asking when graded lab reports will be returned)",
      options: [
        { key: "A", text: "when we might expect" },
        { key: "B", text: "Could you please let me know" },
        { key: "C", text: "the graded lab reports?" },
        { key: "D", text: "to receive" },
      ],
      correctAnswer: "B,A,D,C",
      explanation: "正确语序为礼貌宾语从句：Could you please let me know (B) when we might expect (A) to receive (D) the graded lab reports? (C)。",
      difficulty: 1,
      skillTags: ["Writing", "Build a Sentence", "Syntax"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOEFL",
    section: "READING",
    question: {
      format: "fill_blank",
      passageText:
        "TOEFL iBT Reading — Complete the Words. Read the short museum notice carefully and supply the missing word that fits both grammar and meaning: 'Please refrain from touching the marble sculptures, as natural oils on human skin gradually dis______ the delicate stone surface.'",
      questionText: "Type the complete missing word matching 'dis______' (meaning to stain or change the color of): dis______.",
      correctAnswer: "discolor",
      explanation: "根据上下文“皮肤上的天然油脂会逐渐使娇嫩的大理石表面变色”，结合首字母 dis-，应填动词原形 discolor（或英式 discolour，这里美式托福优先 discolor）。",
      difficulty: 2,
      skillTags: ["Reading", "Complete the Words", "Vocabulary"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOEFL",
    section: "READING",
    question: {
      format: "multiple_choice",
      passageText:
        "In 19th-century cities, cast-iron storefronts revolutionized retail architecture. Because foundry molds could be reused endlessly, merchants obtained ornate neoclassical facades at a fraction of the cost of hand-carved limestone, while slender iron columns allowed wide plate-glass display windows.",
      questionText: "According to the passage, why were cast-iron facades popular with 19th-century shopkeepers?",
      options: [
        { key: "A", text: "They required zero repainting in humid coastal climates." },
        { key: "B", text: "They delivered decorative styles affordably and supported large windows." },
        { key: "C", text: "Local fire codes banned wooden display frames." },
        { key: "D", text: "Hand-carved limestone was too heavy for horse wagons." },
      ],
      correctAnswer: "B",
      explanation: "原文给出两个优点：模具可复用从而价格远低于石雕（affordably），细铁柱还能支撑大块橱窗玻璃（large windows），对应 B。",
      difficulty: 2,
      skillTags: ["Reading", "Factual Detail"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOEFL",
    section: "LISTENING",
    question: {
      format: "multiple_choice",
      passageText:
        "Professor: Notice how desert kangaroo rats rarely drink liquid water. Instead, their kidneys concentrate urine up to five times more efficiently than human kidneys, and they derive moisture chemically by metabolizing dry seeds in cool underground burrows.",
      questionText: "What is the professor's main point about desert kangaroo rats?",
      options: [
        { key: "A", text: "They migrate to riverbanks during dry summer months." },
        { key: "B", text: "Their physiology and behavior minimize water loss and extract moisture from dry food." },
        { key: "C", text: "They share burrows with reptiles to stay warm at night." },
        { key: "D", text: "Their diet relies on succulent leaves rich in rainwater." },
      ],
      correctAnswer: "B",
      explanation: "教授用高效浓缩尿液（生理机制）与在凉爽洞穴代谢干种子取水（代谢与行为）说明其节水取水适应性，对应 B。",
      difficulty: 3,
      skillTags: ["Listening", "Biology", "Main Idea"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOEFL",
    section: "WRITING",
    question: {
      format: "essay",
      passageText:
        "TOEFL iBT Academic Discussion — Dr. Lin asks: 'Should university introductory science courses replace traditional midterms with open-book project portfolios? Explain your stance and build on the discussion.' Student Maya believes projects mirror real lab work; Student Ken worries grading becomes subjective.",
      questionText: "Write a concise academic discussion contribution (around 100–140 words) taking a clear position and addressing Maya's or Ken's point.",
      correctAnswer:
        "While Ken raises a valid concern about grading consistency, I agree with Maya that open-book project portfolios offer a more authentic assessment in introductory science courses. Memorizing formulas for a 50-minute midterm rarely shows whether a student can interpret messy experimental data. To address Ken's worry about subjectivity, instructors can adopt transparent analytical rubrics and include short oral defenses or data-verification checks so evaluation remains both fair and practical.",
      explanation: "学术讨论评分重点：1. 回应同学观点（Maya/Ken）并提出个人补充论据；2. 针对反方顾虑提出可落地解决办法；3. 语言紧凑流畅、符合学术讨论语域。",
      difficulty: 3,
      skillTags: ["Writing", "Academic Discussion"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOEFL",
    section: "READING",
    question: {
      format: "multiple_choice",
      passageText:
        "Astronomers long puzzled over why Jupiter's moon Io remains the most volcanically active body in the solar system despite orbiting far from the Sun's heat. The answer lies in 'tidal heating': gravitational tugs from Jupiter and neighboring moons Europa and Ganymede continually flex Io's rocky interior, generating intense internal friction.",
      questionText: "Why does the author mention Europa and Ganymede?",
      options: [
        { key: "A", text: "To illustrate that Io is smaller than neighboring icy moons" },
        { key: "B", text: "To explain the combined gravitational pull that drives Io's internal friction" },
        { key: "C", text: "To contrast Io's volcanoes with subsurface oceans on outer moons" },
        { key: "D", text: "To show that all Jovian moons receive strong solar radiation" },
      ],
      correctAnswer: "B",
      explanation: "修辞目的题：木星和邻近卫星木卫二、木卫三共同施加引力拉扯使木卫一内部不断形变生热，解释潮汐加热的来源，故选 B。",
      difficulty: 4,
      skillTags: ["Reading", "Rhetorical Purpose", "Astronomy"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOEFL",
    section: "WRITING",
    question: {
      format: "sentence_arrangement",
      passageText:
        "TOEFL iBT Writing — Build a Sentence (Advanced). Construct an academic sentence expressing concession and contrast about solar microgrids.",
      questionText: "Arrange the segments into a formal academic sentence.",
      options: [
        { key: "A", text: "solar microgrids have proved remarkably resilient" },
        { key: "B", text: "Although initial battery costs remain substantial," },
        { key: "C", text: "during prolonged regional blackouts" },
        { key: "D", text: "in rural clinics" },
      ],
      correctAnswer: "B,A,D,C",
      explanation: "让步状语从句引导后接主句及地点、时间状语：Although initial battery costs remain substantial, (B) solar microgrids have proved remarkably resilient (A) in rural clinics (D) during prolonged regional blackouts (C)。",
      difficulty: 4,
      skillTags: ["Writing", "Build a Sentence", "Complex Clause"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOEFL",
    section: "READING",
    question: {
      format: "fill_blank",
      passageText:
        "TOEFL iBT Academic Reading — Complete the missing academic term in context: 'Even after centuries of agricultural clearing, soil cores retain charcoal layers that allow paleobotanists to re______ ancient woodland fire regimes with remarkable precision.'",
      questionText: "Complete the verb starting with 're______' (meaning build a model or picture of past events from evidence): re______.",
      correctAnswer: "reconstruct",
      explanation: "古植物学家根据土壤碳层样本“重建（reconstruct）”古代森林火灾周期，契合语境和字头提示 re-。",
      difficulty: 5,
      skillTags: ["Reading", "Academic Vocabulary", "C2"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOEFL",
    section: "SPEAKING",
    question: {
      format: "spoken_response",
      passageText:
        "TOEFL iBT Speaking — Interview Task. Interviewer: 'Many research libraries are digitizing rare manuscripts and putting them online while limiting physical handling. In your view, what are the benefits and potential drawbacks of replacing physical consultation with digital access?'",
      questionText: "Respond directly as in a live interview (45–60 seconds equivalent), giving balanced reasons and one concrete example.",
      correctAnswer:
        "Digitizing rare manuscripts brings enormous benefits for equitable scholarship. Scholars anywhere in the world can inspect faded medieval maps at high magnification without buying plane tickets or accelerating paper decay. However, digital scans cannot capture everything—such as paper watermark thickness, binding tension, or ink chemistry—which still matter to historians of the book. Therefore, libraries should pair broad online access with supervised physical appointments for specialized conservation research.",
      explanation: "高分托福口语面试回答需包含：1. 鲜明切题立场；2. 利弊兼顾的具体细节（放大阅览防纸张老化 vs 水印装帧物质特征丢失）；3. 折中建议收束，表达自然凝练。",
      difficulty: 5,
      skillTags: ["Speaking", "Interview", "Academic"],
      isCaseSensitive: false,
    },
  },
];
