import type { SeedPublicQuestion } from "./ielts-toefl";

export const GOETHE_TOPIK_PUBLIC_QUESTIONS: SeedPublicQuestion[] = [
  // ── Goethe-Zertifikat A1–C2 (10 questions across Reading, Listening, Writing, Speaking & difficulty 1..5) ──
  {
    examType: "GOETHE",
    section: "READING",
    question: {
      format: "multiple_choice",
      passageText:
        "Schild an einer Bäckerei in München: ‚Liebe Kundinnen und Kunden! Am kommenden Montag bleibt unsere Bäckerei wegen Renovierung geschlossen. Ab Dienstag sind wir wieder ab 6:30 Uhr für Sie da.‘",
      questionText: "Wann kann man in dieser Bäckerei wieder frisches Brot kaufen?",
      options: [
        { key: "A", text: "Am Montag ab 6:30 Uhr" },
        { key: "B", text: "Am Dienstag ab 6:30 Uhr" },
        { key: "C", text: "Erst am nächsten Wochenende" },
        { key: "D", text: "Montags von mittags bis abends" },
      ],
      correctAnswer: "B",
      explanation: "告示说明下周一因装修歇业（bleibt... geschlossen），周二早上 6:30 起重新营业（Ab Dienstag sind wir wieder ab 6:30 Uhr für Sie da），故选 B。",
      difficulty: 1,
      skillTags: ["Goethe A1", "Reading", "Notice"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "GOETHE",
    section: "SPEAKING",
    question: {
      format: "spoken_response",
      passageText:
        "Goethe-Zertifikat A1 Sprechen — Sich vorstellen und über Alltagsgewohnheiten sprechen: Name, Wohnort, Sprachen, Hobbys am Wochenende.",
      questionText: "Stellen Sie sich kurz auf Deutsch vor (4–5 klare Sätze) und nennen Sie ein Hobby.",
      correctAnswer:
        "Hallo, ich heiße Lin und wohne seit zwei Jahren in Shanghai. Ich arbeite als Softwareentwickler und lerne seit sechs Monaten Deutsch. In meiner Freizeit koche ich gern asiatische Gerichte und fahre am Wochenende mit Freunden Fahrrad.",
      explanation: "歌德 A1 口语基础要求：人称与动词变位准确（heiße, wohne, lerne, koche, fahre）、语序规范（时间/方式副词置句中）。",
      difficulty: 1,
      skillTags: ["Goethe A1", "Speaking"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "GOETHE",
    section: "READING",
    question: {
      format: "matching_pairs",
      passageText:
        "Im Freizeitprogramm der Volkshochschule werden drei Kurse angeboten: Kurs A ist für alle, die gerne am Abend kochen lernen. Kurs B hilft Berufstätigen beim schnellen Schreiben von E-Mails. Kurs C trainiert Ausdauer im Park bei jedem Wetter.",
      questionText: "Ordnen Sie den Personen den passenden Kurs zu (1: Bürokommunikation, 2: Kochabend, 3: Laufgruppe im Freien): A = Lisa möchte neue Rezepte probieren, B = Tom will beruflich besser schreiben, C = Sara sucht Sport draußen.",
      options: [
        { left: "A (Lisa)", right: "1 (Bürokommunikation)" },
        { left: "B (Tom)", right: "2 (Kochabend)" },
        { left: "C (Sara)", right: "3 (Laufgruppe im Freien)" },
      ],
      correctAnswer: "A:2,B:1,C:3",
      explanation: "Lisa 想学做菜选烹饪夜校课程（2）；Tom 提升商务邮件写作选办公沟通（1）；Sara 想户外运动选公园跑步（3）。",
      difficulty: 2,
      skillTags: ["Goethe A2", "Matching"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "GOETHE",
    section: "LISTENING",
    question: {
      format: "matching_pairs",
      passageText:
        "Durchsagen am Bahnhof Hamburg: Gleis 2 hat heute fünfzehn Minuten Verspätung beim Zug nach Bremen. Auf Gleis 5 fährt die S-Bahn zum Flughafen pünktlich ab. Auf Gleis 8 wartet ein Ersatzzug nach Kiel.",
      questionText: "Ordnen Sie jedes Gleis der richtigen Information zu (1: pünktlich zum Flughafen, 2: Ersatzzug nach Kiel, 3: 15 Min. Verspätung nach Bremen).",
      options: [
        { left: "A (Gleis 2)", right: "1 (pünktlich zum Flughafen)" },
        { left: "B (Gleis 5)", right: "2 (Ersatzzug nach Kiel)" },
        { left: "C (Gleis 8)", right: "3 (15 Min. Verspätung)" },
      ],
      correctAnswer: "A:3,B:1,C:2",
      explanation: "2 站台往不来梅晚点 15 分钟（3），5 站台往机场准点（1），8 站台停靠往基尔的接驳替代列车（2）。",
      difficulty: 2,
      skillTags: ["Goethe A2", "Listening", "Station"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "GOETHE",
    section: "READING",
    question: {
      format: "fill_blank",
      passageText:
        "Bericht über Homeoffice: ‚Viele Angestellte schätzen es, dass sie morgens keine Stunde mehr im Stau stehen müssen. Trotzdem vermissen manche den spontanen Austausch an der Kaffeemaschine im Büro.‘",
      questionText: "Ergänzen Sie die passende deutsche Konjunktion (‚尽管如此‘ -> ein Wort): Viele sparen Zeit, ______ fehlen einigen die kurzen Gespräche mit Kollegen.",
      correctAnswer: "trotzdem",
      explanation: "前后句构成转折让步关系，“尽管如此”，后接动词第二位（fehlen），填入副词性连词 trotzdem。",
      difficulty: 3,
      skillTags: ["Goethe B1", "Grammar", "Connector"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "GOETHE",
    section: "LISTENING",
    question: {
      format: "multiple_choice",
      passageText:
        "Radiointerview mit einer Stadtgärtnerin: ‚Unsere Gemeinschaftsgärten auf ehemaligen Parkplätzen liefern nicht nur frisches Gemüse. Vor allem lernen Nachbarn, die vorher kaum ein Wort gewechselt haben, beim Gießen miteinander ins Gespräch zu kommen.‘",
      questionText: "Was betont die Interviewpartnerin als größten Erfolg des Projekts?",
      options: [
        { key: "A", text: "Die Erträge ersetzen den lokalen Supermarkt vollständig." },
        { key: "B", text: "Das gemeinsame Gärtnern fördert den sozialen Kontakt in der Nachbarschaft." },
        { key: "C", text: "Die Stadt verdient viel Geld mit dem Verkauf der Parzellen." },
        { key: "D", text: "Es gibt weniger Autos im gesamten Stadtgebiet." },
      ],
      correctAnswer: "B",
      explanation: "“Vor allem（最重要的是）”引出核心观点：原本几乎不说话的邻居在浇水时开始交流，强化了社区邻里互动，故选 B。",
      difficulty: 3,
      skillTags: ["Goethe B1", "Listening"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "GOETHE",
    section: "READING",
    question: {
      format: "matching_information",
      passageText:
        "Abschnitt A: Historische Holzbrücken benötigen regelmäßige Inspektionen der Tragbalken auf Pilzbefall.\nAbschnitt B: In Basel wurden alte Straßenbahnschienen in Kunstwerke am Rheinufer verwandelt.\nAbschnitt C: Sensornetzwerke messen heute Vibrationen auf Autobahnbrücken in Echtzeit.",
      questionText: "Welcher Abschnitt enthält welche Aussage? (1: Digitale Überwachung von Bauwerken, 2: Kreative Wiederverwendung von Verkehrsmetall, 3: Biologische Schäden an traditioneller Bauweise)",
      options: [
        { key: "1", text: "Digitale Überwachung von Bauwerken" },
        { key: "2", text: "Kreative Wiederverwendung von Verkehrsmetall" },
        { key: "3", text: "Biologische Schäden an traditioneller Bauweise" },
      ],
      matchTargets: ["A", "B", "C"],
      correctAnswer: "1:C,2:B,3:A",
      explanation: "1（建筑数字化实时监测）对应 C 段传感器网络；2（交通废旧铁轨艺术再造）对应 B 段巴塞尔项目；3（传统木桥真菌蛀蚀）对应 A 段。",
      difficulty: 4,
      skillTags: ["Goethe B2", "Matching Information"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "GOETHE",
    section: "WRITING",
    question: {
      format: "essay",
      passageText:
        "Goethe-Zertifikat B2 Schreiben — Forumsbeitrag: Immer mehr Universitäten bieten Vorlesungen ausschließlich digital an. Nehmen Sie Stellung: Welche Vorteile und Risiken sehen Sie für Studierende?",
      questionText: "Schreiben Sie einen strukturierten Meinungsbeitrag (ca. 120 Wörter) mit klarer These, Pro-/Kontra-Argumenten und einem Fazit.",
      correctAnswer:
        "Digitale Vorlesungen ermöglichen zwar eine flexible Zeiteinteilung und erleichtern besonders berufstätigen Studierenden den Zugang zu Bildung. Dennoch birgt der vollständige Verzicht auf Präsenzlehre erhebliche Risiken: Ohne direkten Austausch im Hörsaal sinkt häufig die Motivation, und spontane Diskussionen kommen zu kurz. Meiner Ansicht nach liegt die beste Lösung in einem hybriden Modell, bei dem theoretische Grundlagen online abrufbar sind, während Seminare weiterhin vor Ort stattfinden.",
      explanation: "B2 写作核心：结构清晰（让步引入—核心风险—个人折中方案），准确使用 zwar... dennoch..., meiner Ansicht nach 等高分句式。",
      difficulty: 4,
      skillTags: ["Goethe B2", "Writing", "Forum"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "GOETHE",
    section: "READING",
    question: {
      format: "fill_blank",
      passageText:
        "Feuilleton-Artikel (C1/C2): ‚Wer literarische Übersetzungen lediglich als mechanische Übertragung von Wortbedeutungen begreift, verkennt die schöpferische Eigenleistung, ohne die Rhythmus und Klangfarbe im Zieltext unweigerlich verloren gingen.‘",
      questionText: "Welches passende Nomen aus dem Wortfeld ‚文学翻译的隐含语调/色彩‘ steht im Text als Subjekt neben ‚Rhythmus‘? (Ein Wort)",
      correctAnswer: "Klangfarbe",
      explanation: "原文“ohne die Rhythmus und Klangfarbe im Zieltext unweigerlich verloren gingen”，与 Rhythmus 并列的主语名词为 Klangfarbe（音色、语调色彩）。",
      difficulty: 5,
      skillTags: ["Goethe C1", "Vocabulary", "C1-C2"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "GOETHE",
    section: "SPEAKING",
    question: {
      format: "spoken_response",
      passageText:
        "Goethe-Zertifikat C1/C2 Präsentation & Diskussion — Thema: ‚Sollten öffentliche Museen den Eintritt generell abschaffen oder durch freiwillige Beiträge ersetzen?‘",
      questionText: "Formulieren Sie eine differenzierte Stellungnahme auf gehobenem Niveau mit gesellschaftlichem und finanziellem Blickwinkel.",
      correctAnswer:
        "Ein kostenfreier Zugang zu öffentlichen Museen senkt zweifellos kulturelle Barrieren und stärkt die gesellschaftliche Teilhabe aller Einkommensgruppen. Andererseits stehen Kommunen vor begrenzten Haushaltsmitteln, sodass Qualitätserhalt und Sonderausstellungen langfristig abgesichert werden müssen. Ein gestaffeltes Modell – etwa kostenloser Eintritt für Dauerausstellungen oder an festen Tagen bei gleichzeitigen Spendenboxen – verbindet soziale Gerechtigkeit mit finanzieller Nachhaltigkeit.",
      explanation: "C1/C2 口语要求抽象归纳与严谨措辞（gesellschaftliche Teilhabe, Haushaltsmittel, finanzielle Nachhaltigkeit），兼具政策平衡感。",
      difficulty: 5,
      skillTags: ["Goethe C2", "Speaking", "Presentation"],
      isCaseSensitive: false,
    },
  },

  // ── TOPIK I–II & Speaking (10 questions across Reading, Listening, Writing, Speaking & difficulty 1..5) ──
  {
    examType: "TOPIK",
    section: "READING",
    question: {
      format: "multiple_choice",
      passageText:
        "한국어능력시험 TOPIK I 읽기 문제입니다. 안내문: ‘도서관 열람실에서는 음식을 먹을 수 없습니다. 물만 가지고 들어올 수 있습니다.’",
      questionText: "이 안내문의 내용과 같은 것을 고르십시오.",
      options: [
        { key: "A", text: "열람실 안에서 과자를 먹어도 됩니다." },
        { key: "B", text: "열람실에는 물만 들고 갈 수 있습니다." },
        { key: "C", text: "열람실에서는 물도 마실 수 없습니다." },
        { key: "D", text: "음식을 사려면 도서관에 가야 합니다." },
      ],
      correctAnswer: "B",
      explanation: "通知写明阅览室不能吃东西（음식을 먹을 수 없습니다），只能带水进入（물만 가지고 들어올 수 있습니다），因此选 B。",
      difficulty: 1,
      skillTags: ["TOPIK I", "Reading", "Notice"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOPIK",
    section: "SPEAKING",
    question: {
      format: "spoken_response",
      passageText:
        "TOPIK 말하기 기초 과제 — 한국 여행이나 좋아하는 한국 음식에 대해 3~4문장으로 자연스럽게 이야기해 보십시오.",
      questionText: "좋아하는 한국 음식과 그 이유를 한국어로 간단히 말해 보세요.",
      correctAnswer:
        "제가 가장 좋아하는 한국 음식은 비빔밥입니다. 여러 가지 채소와 고기가 들어가서 건강에 좋고 색깔도 예쁩니다. 고추장을 조금만 넣으면 맵지 않아서 자주 만들어 먹습니다.",
      explanation: "TOPIK 初级口语评分重点：准确运用 -아/어서（表原因）、-으면（表条件）等基本连接词尾，表达自然具体。",
      difficulty: 1,
      skillTags: ["TOPIK Speaking", "Basic"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOPIK",
    section: "READING",
    question: {
      format: "grammar_in_context",
      passageText:
        "일기 예보 대화: ‘내일 아침부터 비가 (     ) 우산을 꼭 챙겨 나가세요. 오후 늦게는 그칠 예정입니다.’",
      questionText: "빈칸에 들어갈 가장 알맞은 문법 표현을 고르십시오.",
      options: [
        { key: "A", text: "오니까" },
        { key: "B", text: "오지만" },
        { key: "C", text: "오거나" },
        { key: "D", text: "오도록" },
      ],
      correctAnswer: "A",
      explanation: "后句为祈使句“请务必带伞（챙겨 나가세요）”，前句说明原因“因为明天早上开始下雨”，命令/共动句表原因常用 -(으)니까，选 A。",
      difficulty: 2,
      skillTags: ["TOPIK I", "Grammar", "Connectors"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOPIK",
    section: "LISTENING",
    question: {
      format: "multiple_choice",
      passageText:
        "남자: 수미 씨, 주말에 같이 등산 갈래요?\n여자: 좋아요. 그런데 토요일에는 부모님 댁에 가야 해서 일요일이 어때요?\n남자: 네, 저도 일요일 오전이 좋아요. 그럼 아홉 시에 지하철역 앞에서 만나요.",
      questionText: "두 사람은 언제 어디에서 만나기로 했습니까?",
      options: [
        { key: "A", text: "토요일 오전 아홉 시, 등산로 입구" },
        { key: "B", text: "일요일 오전 아홉 시, 지하철역 앞" },
        { key: "C", text: "일요일 오후 아홉 시, 부모님 댁" },
        { key: "D", text: "토요일 오후 두 시, 지하철역 앞" },
      ],
      correctAnswer: "B",
      explanation: "女生周六要去父母家，两人改约周日上午九点在地铁站前（일요일 오전 아홉 시, 지하철역 앞）见面，选 B。",
      difficulty: 2,
      skillTags: ["TOPIK I", "Listening", "Schedule"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOPIK",
    section: "READING",
    question: {
      format: "sentence_arrangement",
      passageText:
        "TOPIK II 순서 배열 문제입니다. 다음 네 문장을 글의 흐름에 맞게 순서대로 나열하십시오.",
      questionText: "(가) 그래서 처음에는 대화가 끊기지 않을까 걱정이 컸다. (나) 지난주에 한국인 친구와 일대일 언어 교환을 시작했다. (다) 하지만 서로 천천히 말해 준 덕분에 즐겁게 이야기할 수 있었다. (라) 나는 아직 한국어 말하기가 서툴다.",
      options: [
        { key: "A", text: "그래서 처음에는 대화가 끊기지 않을까 걱정이 컸다." },
        { key: "B", text: "지난주에 한국인 친구와 일대일 언어 교환을 시작했다." },
        { key: "C", text: "하지만 서로 천천히 말해 준 덕분에 즐겁게 이야기할 수 있었다." },
        { key: "D", text: "나는 아직 한국어 말하기가 서툴다." },
      ],
      correctAnswer: "B,D,A,C",
      explanation: "先交代事件开始（B 上周开始语言交换）→ 个人不足背景（D 我韩语口语还生疏）→ 所以一开始担心（A 그래서...）→ 转折实际很顺利（C 하지만...），顺序为 B,D,A,C。",
      difficulty: 3,
      skillTags: ["TOPIK II", "Sentence Order"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOPIK",
    section: "WRITING",
    question: {
      format: "fill_blank",
      passageText:
        "TOPIK II 쓰기 51번 유형(실용문 완성): 동아리 신입 회원 모집 안내문 — ‘활동에 관심이 있는 학생은 이번 주 금요일까지 동아리방으로 직접 신청서를 (     ).’",
      questionText: "격식 있는 안내문에 어울리는 동사 활용형 한 어절을 쓰십시오(힌트: ‘제출하다’를 ‘-기 바랍니다’ 형태로).",
      correctAnswer: "제출하기 바랍니다",
      explanation: "TOPIK II 51题常见官方公告搭配为“请提交申请表”，用“-기 바랍니다 / -아 주시기 바랍니다”，标准短表达为 제출하기 바랍니다。",
      difficulty: 3,
      skillTags: ["TOPIK II", "Writing 51", "Formal"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOPIK",
    section: "LISTENING",
    question: {
      format: "multiple_choice",
      passageText:
        "강연 내용: ‘많은 사람들이 수면 부족을 해결하기 위해 주말에 몰아서 자곤 합니다. 하지만 평일과 주말의 기상 시간이 크게 달라지면 생체 리듬이 오히려 더 혼란스러워져 월요일 아침에 극심한 피로를 느끼게 됩니다.’",
      questionText: "이 강연의 중심 생각으로 가장 알맞은 것은 무엇입니까?",
      options: [
        { key: "A", text: "주말에 오래 자면 평일의 피로가 완전히 사라진다." },
        { key: "B", text: "일정한 기상 시간을 유지하지 않으면 생체 리듬이 깨져 더 피곤해진다." },
        { key: "C", text: "평일에는 수면 시간을 줄이고 주말에 보충하는 것이 좋다." },
        { key: "D", text: "월요일 아침에는 낮잠을 자야 집중력이 높아진다." },
      ],
      correctAnswer: "B",
      explanation: "演讲强调周末补觉拉大起床时间差会扰乱生物钟（생체 리듬이 혼란스러워져），反而导致周一极度疲劳，对应 B。",
      difficulty: 4,
      skillTags: ["TOPIK II", "Listening", "Health"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOPIK",
    section: "WRITING",
    question: {
      format: "essay",
      passageText:
        "TOPIK II 쓰기 53번 자료 설명 유형: 인주시 1인 가구 비중이 2015년 24%에서 2025년 36%로 증가했고, 주된 이유로는 ‘직장·학업 이동(48%)’과 ‘개인 생활 선호(34%)’가 꼽혔다.",
      questionText: "위 조사 결과를 바탕으로 150~200자 내외의 요약 설명문을 한국어로 작성하십시오(‘-는 것으로 나타났다’ 활용).",
      correctAnswer:
        "최근 인주시의 1인 가구 비중이 꾸준히 증가하고 있는 것으로 나타났다. 조사 결과에 따르면 2015년 24%였던 1인 가구 비율은 2025년 36%까지 크게 늘었다. 이러한 증가의 가장 큰 원인은 직장과 학업에 따른 이동이 48%로 절반 가까이 차지했으며, 개인 생활을 선호하는 비율도 34%에 달하는 것으로 분석되었다.",
      explanation: "TOPIK II 53题小作文高分套路：首句点明总体变化（꾸준히 증가하고 있는 것으로 나타났다）+ 准确列举年份对比数据 + 交代原因排序（가장 큰 원인은... 차지했으며）。",
      difficulty: 4,
      skillTags: ["TOPIK II", "Writing 53", "Data Description"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOPIK",
    section: "READING",
    question: {
      format: "grammar_in_context",
      passageText:
        "경제 칼럼: ‘단기적인 성과에 매몰되어 기초 연구 투자를 소홀히 할 경우, 당장은 비용을 절감하는 것처럼 보일지 모르나 장기적으로는 기술 경쟁력 약화를 (     ) 수밖에 없다.’",
      questionText: "문맥상 빈칸에 들어갈 가장 격조 높은 고급 어휘 표현은 무엇입니까?",
      options: [
        { key: "A", text: "초래할" },
        { key: "B", text: "모면할" },
        { key: "C", text: "극복할" },
        { key: "D", text: "간과할" },
      ],
      correctAnswer: "A",
      explanation: "“초래하다（招致、引发不良后果）”+“-(으)ㄹ 수밖에 없다（不得不、必然）”搭配“기술 경쟁력 약화를 초래할 수밖에 없다（必然招致技术竞争力削弱）”，选 A。",
      difficulty: 5,
      skillTags: ["TOPIK II", "Advanced Vocabulary", "Lv 6"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOPIK",
    section: "WRITING",
    question: {
      format: "essay",
      passageText:
        "TOPIK II 쓰기 54번 논술 유형: ‘무인 점포와 키오스크의 확산이 사회에 미치는 영향과 보완점’에 대해 서론·본론·결론의 논조를 갖추어 짧은 단락으로 논술하십시오.",
      questionText: "무인화 확산의 양면성과 디지털 소외 계층을 위한 대안을 포함해 한국어 논술 답안을 작성하십시오.",
      correctAnswer:
        "무인 점포와 키오스크의 확산은 인건비 절감과 비대면 서비스의 신속성이라는 편의를 제공하지만, 한편으로는 디지털 기기 사용이 익숙하지 않은 고령층에게 새로운 사회적 장벽으로 작용한다. 효율성만을 앞세운 무인화는 결국 세대 간 정보 격차를 심화시킬 우려가 크다. 따라서 기업과 지자체는 직관적인 큰 글씨 화면을 도입하고, 최소한의 대면 안내 창구를 병행하여 기술 발전이 모두를 포용하는 방향으로 나아가야 한다.",
      explanation: "54题 6 级高分要素：使用 -지만 한편으로는 进行辩证转折、运用 우려가 크다 / 병행하여 等高级书面语，观点深刻且收束有力。",
      difficulty: 5,
      skillTags: ["TOPIK II", "Writing 54", "Lv 6"],
      isCaseSensitive: false,
    },
  },
];
