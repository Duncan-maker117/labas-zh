import type { SeedPublicQuestion } from "./ielts-toefl";

export const JLPT_HSK_PUBLIC_QUESTIONS: SeedPublicQuestion[] = [
  // ── JLPT (10 questions across Language knowledge & reading / Listening & difficulty 1..5) ──
  {
    examType: "JLPT",
    section: "READING",
    question: {
      format: "kanji_reading",
      passageText:
        "日本語能力試験 N5 レベルの文字問題です。駅の掲示板にある案内文を読んで、下線部の漢字の正しい読み方を選んでください。案内：「明日の朝、電気の点検のため、八時から九時までエレベーターが使えません。」",
      questionText: "下線部の言葉「電気」の正しい読み方はどれですか。",
      options: [
        { key: "A", text: "でんき" },
        { key: "B", text: "てんき" },
        { key: "C", text: "でんぎ" },
        { key: "D", text: "てんぎ" },
      ],
      correctAnswer: "A",
      explanation: "「電気（でんき）」表示“电、电力”；「天気（てんき）」才是“天气”。本题句意为“因电力检修”，故正确读音为 A（でんき）。",
      difficulty: 1,
      skillTags: ["JLPT N5", "Kanji Reading"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "JLPT",
    section: "READING",
    question: {
      format: "particle_choice",
      passageText:
        "駅前の新しいカフェについての会話です。友達と週末に行く予定を話しています。「土曜日の午後、駅前のカフェ（　）コーヒーを飲みませんか。ケーキもとてもおいしいそうですよ。」",
      questionText: "（　）に入る最も適切な助詞はどれですか。",
      options: [
        { key: "A", text: "に" },
        { key: "B", text: "で" },
        { key: "C", text: "を" },
        { key: "D", text: "へ" },
      ],
      correctAnswer: "B",
      explanation: "表示动作发生的具体场所（在车站前的咖啡馆喝咖啡）使用格助词「で」，「に」多用于存在句或移动目的地，故选择 B。",
      difficulty: 1,
      skillTags: ["JLPT N5", "Particles"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "JLPT",
    section: "READING",
    question: {
      format: "synonym",
      passageText:
        "会社の上司からのメモ：「来週の会議の資料は、明日の夕方までに必ず準備しておいてください。遅れる場合は事前に連絡してください。」",
      questionText: "「必ず」と最も意味が近い言葉はどれですか。",
      options: [
        { key: "A", text: "たぶん" },
        { key: "B", text: "ぜったいに" },
        { key: "C", text: "ときどき" },
        { key: "D", text: "やっと" },
      ],
      correctAnswer: "B",
      explanation: "「必ず（かならず）」意为“务必、一定”，与「ぜったいに」意思最接近；A 意为“大概”，C 为“有时”，D 为“好不容易”。",
      difficulty: 2,
      skillTags: ["JLPT N4", "Synonym"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "JLPT",
    section: "READING",
    question: {
      format: "sentence_arrangement",
      passageText:
        "友達に誕生日プレゼントをもらったときの感想文です。正しい文になるように、語句を正しい順番に並べ替えてください。「友達からもらったこの時計は、＿＿＿。」",
      questionText: "語句（A: 毎日　B: とても　C: 使っています　D: 気に入って）を正しい順番に並べたキー列を選んでください。",
      options: [
        { key: "A", text: "毎日" },
        { key: "B", text: "とても" },
        { key: "C", text: "使っています" },
        { key: "D", text: "気に入って" },
      ],
      correctAnswer: "B,D,A,C",
      explanation: "正确语序为「とても気に入って、毎日使っています」（非常喜欢，每天都在用），对应序列 B,D,A,C。",
      difficulty: 2,
      skillTags: ["JLPT N4", "Sentence Composition"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "JLPT",
    section: "LISTENING",
    question: {
      format: "multiple_choice",
      passageText:
        "会社で男の社員と女の社員が話しています。\n男：田中さん、午後の打ち合わせ、三時からでしたよね。\n女：あ、さっき課長から連絡があって、三十分遅くなったんです。でも、場所は同じ第三会議室ですよ。\n男：そうですか。助かりました。ありがとうございます。",
      questionText: "午後の打ち合わせは何時からどこで行われますか。",
      options: [
        { key: "A", text: "三時から第三会議室" },
        { key: "B", text: "三時半から第三会議室" },
        { key: "C", text: "三時から第一会議室" },
        { key: "D", text: "三時半から第一会議室" },
      ],
      correctAnswer: "B",
      explanation: "女职员说明原定三点的会议推迟了 30 分钟（即三点半），地点仍是第三会议室，故选 B。",
      difficulty: 3,
      skillTags: ["JLPT N3", "Listening", "Office"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "JLPT",
    section: "READING",
    question: {
      format: "grammar_in_context",
      passageText:
        "都市の交通政策についての文章です。「近年、自転車通勤を推奨する企業が増えている。健康増進に役立つ（　）、通勤ラッシュの緩和にもつながるからだ。」",
      questionText: "（　）に入る最も自然な文法表現はどれですか。",
      options: [
        { key: "A", text: "ばかりか" },
        { key: "B", text: "わけにはいかず" },
        { key: "C", text: "にもかかわらず" },
        { key: "D", text: "どころではなく" },
      ],
      correctAnswer: "A",
      explanation: "「～ばかりか、～も」表示递进“不仅……而且……”。句意为“不仅有助于增进健康，还能缓解通勤拥堵”，故选 A。",
      difficulty: 3,
      skillTags: ["JLPT N3", "Grammar"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "JLPT",
    section: "READING",
    question: {
      format: "kanji_reading",
      passageText:
        "地域活性化に関する新聞記事の一節です。「長年空き家だった古民家を改装し、観光客向けの宿泊施設として再生する取り組みが各地で進んでいる。」",
      questionText: "記事中の「取り組み」の正しい読み方はどれですか。",
      options: [
        { key: "A", text: "とりくみ" },
        { key: "B", text: "しゅくみ" },
        { key: "C", text: "とりあい" },
        { key: "D", text: "うけくみ" },
      ],
      correctAnswer: "A",
      explanation: "「取り組み（とりくみ）」意为“措施、举措、致力于解决某事的行动”，属于 N2 高频核心词汇，选 A。",
      difficulty: 4,
      skillTags: ["JLPT N2", "Kanji Reading"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "JLPT",
    section: "READING",
    question: {
      format: "cloze",
      passageText:
        "日本語エッセイ（文脈穴埋め）：「新しい技術が社会に広がる際、便利さ（ 1 ）に注目しがちだが、それが人の暮らし方にどのような変化をもたらすかも（ 2 ）必要がある。」\n空欄(1)候補：A. ばかり / B. ごとに　空欄(2)候補：A. 見過ごす / B. 見極める",
      questionText: "空欄(1)と空欄(2)に入る記号をコンマ区切りで入力してください（例：A,B）。",
      options: [
        { key: "A", text: "(1) ばかり / (2) 見過ごす" },
        { key: "B", text: "(1) ごとに / (2) 見極める" },
      ],
      correctAnswer: "A,B",
      explanation: "空栏(1)「便利さばかりに注目しがちだ」意为“容易只关注便利性”；空栏(2)「見極める必要がある」意为“有必要看清、审视”，故依次选 A,B。",
      difficulty: 4,
      skillTags: ["JLPT N2", "Cloze"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "JLPT",
    section: "READING",
    question: {
      format: "grammar_in_context",
      passageText:
        "組織運営に関する論説文：「どれほど優れた計画を立てたところで、現場の声を無視した（　）、真の改革が実を結ぶことはまずないだろう。」",
      questionText: "（　）に入る N1 レベルの接続表現はどれですか。",
      options: [
        { key: "A", text: "あげく" },
        { key: "B", text: "きらいがあり" },
        { key: "C", text: "ままでは" },
        { key: "D", text: "と相まって" },
      ],
      correctAnswer: "C",
      explanation: "「～たままでは、～ない」表示“如果一直维持……的状态，就无法……”。句意：如果一直无视一线声音，真正的改革几乎不可能结果，故选 C。",
      difficulty: 5,
      skillTags: ["JLPT N1", "Grammar", "Essay"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "JLPT",
    section: "READING",
    question: {
      format: "multiple_choice",
      passageText:
        "評論の一節：「情報の即時性が極限まで高まった現代において、我々は『速く知ること』と『深く理解すること』を混同してはいないだろうか。前者は単なる刺激の消費に過ぎない場合が多く、思考の熟成にはむしろ一定の『間（ま）』が不可欠なのである。」",
      questionText: "筆者がこの文章で最も強調したいことは何か。",
      options: [
        { key: "A", text: "即時性の高いニュースは誤報が多いため読むべきではない。" },
        { key: "B", text: "情報を即座に知ることと深く理解することは別であり、思考には時間的余白が必要だ。" },
        { key: "C", text: "現代人は刺激の消費を避けるために情報源を一つに絞るべきだ。" },
        { key: "D", text: "思考を熟成させるには専門書だけをゆっくり読む必要がある。" },
      ],
      correctAnswer: "B",
      explanation: "作者区分了「速く知ること（快速获知）」与「深く理解すること（深入理解）」，指出思考沉淀需要一定的留白（「間」），对应 B。",
      difficulty: 5,
      skillTags: ["JLPT N1", "Reading Comprehension"],
      isCaseSensitive: false,
    },
  },

  // ── HSK 1–6 & HSKK (10 questions across Reading, Listening, Writing, Speaking & difficulty 1..5) ──
  {
    examType: "HSK",
    section: "READING",
    question: {
      format: "multiple_choice",
      passageText:
        "HSK 1 级基础对话场景：上午十点，小王在学校图书馆门口遇到了同学小李，手里拿着两本中文书和一杯热茶。",
      questionText: "阅读句子选出最符合意思的一项：“我每天早上八点坐公共汽车去学校，下午五点回家。”这句话的意思是：",
      options: [
        { key: "A", text: "他骑自行车去学校。" },
        { key: "B", text: "他早上八点坐公交车上学。" },
        { key: "C", text: "他下午五点才去学校。" },
        { key: "D", text: "他住在学校里面。" },
      ],
      correctAnswer: "B",
      explanation: "句子明确说明“早上八点坐公共汽车去学校”，因此选 B。",
      difficulty: 1,
      skillTags: ["HSK 1", "Reading"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "HSK",
    section: "READING",
    question: {
      format: "matching_pairs",
      passageText:
        "HSK 1–2 常用日常交际句型匹配练习：请仔细阅读下面几组真实生活中的交通出行、超市购物和时间询问对话，根据问答逻辑，把左边的问句与右边最恰当的答句逐一配对。",
      questionText: "配对题（右边：1. 现在九点一刻 / 2. 坐地铁去，大概二十分钟 / 3. 一共三十八块钱）：A. 请问去火车站怎么走？ B. 苹果和香蕉一共多少钱？ C. 请问现在几点了？",
      options: [
        { left: "A (请问去火车站怎么走？)", right: "1 (现在九点一刻)" },
        { left: "B (苹果和香蕉一共多少钱？)", right: "2 (坐地铁去，大概二十分钟)" },
        { left: "C (请问现在几点了？)", right: "3 (一共三十八块钱)" },
      ],
      correctAnswer: "A:2,B:3,C:1",
      explanation: "问怎么去火车站答交通方式（2），问多少钱答价格（3），问几点答时间（1），对应 A:2,B:3,C:1。",
      difficulty: 1,
      skillTags: ["HSK 2", "Matching"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "HSK",
    section: "LISTENING",
    question: {
      format: "multiple_choice",
      passageText:
        "HSK 2 级听力文本：\n男：喂，请问是张医生吗？我想约明天上午检查一下牙齿。\n女：张医生明天上午要开会，您可以约明天下午两点半，或者后天上午九点。",
      questionText: "男的什么时候可以找张医生看牙？",
      options: [
        { key: "A", text: "明天上午九点" },
        { key: "B", text: "明天下午两点半" },
        { key: "C", text: "今天下午两点半" },
        { key: "D", text: "后天下午" },
      ],
      correctAnswer: "B",
      explanation: "张医生明天上午开会，女的建议预约“明天下午两点半”或“后天上午九点”，选项中只有 B 符合。",
      difficulty: 2,
      skillTags: ["HSK 2", "Listening"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "HSK",
    section: "READING",
    question: {
      format: "fill_blank",
      passageText:
        "HSK 3 级选词填空：小陈最近特别喜欢做中国菜，他每天下班后都会先去超市买新鲜的蔬菜，然后回家对照菜谱练习。",
      questionText: "请填写一个最合适的常用连词（二字）完成句子：“虽然他来北京的时间还不长，______已经能用中文和邻居聊天了。”",
      correctAnswer: "但是",
      explanation: "“虽然……但是……”是 HSK 3 级核心转折关联词，前后语义转折自然，填“但是”。",
      difficulty: 2,
      skillTags: ["HSK 3", "Conjunction", "Fill Blank"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "HSK",
    section: "WRITING",
    question: {
      format: "sentence_arrangement",
      passageText:
        "HSK 3 级书写连词成句练习：你在图书馆写作业时，想请旁边的同学帮忙递一下桌上的汉英词典。请把下面打乱顺序的词语排列成通顺、礼貌且符合汉语语法习惯的“把”字句。",
      questionText: "请将词语连成通顺的句子（选项：A. 把桌子上的词典　B. 请你　C. 给我　D. 递一下）",
      options: [
        { key: "A", text: "把桌子上的词典" },
        { key: "B", text: "请你" },
        { key: "C", text: "给我" },
        { key: "D", text: "递一下" },
      ],
      correctAnswer: "B,A,C,D",
      explanation: "“把”字句标准语序：主语/礼貌词（请你）+ 把字短语（把桌子上的词典）+ 介词短语（给我）+ 动词短语（递一下），即 B,A,C,D。",
      difficulty: 3,
      skillTags: ["HSK 3", "Ba Sentence", "Writing"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "HSK",
    section: "WRITING",
    question: {
      format: "fill_blank",
      passageText:
        "HSK 4 级书面表达练习：在工作和学习中，遇到困难不要急着放弃，先冷静分析原因，往往能找到解决问题的办法。",
      questionText: "根据句意填写一个四字常用成语（“坚持做下去不中途停止”）：只有 ______ 地练习听力和口语，语言水平才能稳步提高。",
      correctAnswer: "坚持不懈",
      explanation: "“坚持不懈”表示持续努力不松懈，贴合语言学习的积累语境（HSK 4–5 级常见词汇）。",
      difficulty: 3,
      skillTags: ["HSK 4", "Idiom", "Writing"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "HSK",
    section: "LISTENING",
    question: {
      format: "multiple_choice",
      passageText:
        "HSK 5 级听力短文：许多人在制定学习计划时，总喜欢把每天的任务排得满满的，结果坚持不到一周就因为压力太大而放弃。其实，与其一开始定下过高的目标，不如每天只安排半小时专注学习，把习惯稳定下来之后再逐步增加时间。",
      questionText: "这段话主要想告诉我们什么道理？",
      options: [
        { key: "A", text: "每天学习半小时永远不够用。" },
        { key: "B", text: "制定计划时目标要量力而行，先养成习惯更重要。" },
        { key: "C", text: "只有一周内完成全部任务才能看到效果。" },
        { key: "D", text: "制定学习计划比实际学习更重要。" },
      ],
      correctAnswer: "B",
      explanation: "短文强调定过高目标容易放弃，建议先每天半小时稳定习惯再逐步加量，即量力而行、先养习惯，选 B。",
      difficulty: 4,
      skillTags: ["HSK 5", "Listening", "Main Idea"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "HSK",
    section: "WRITING",
    question: {
      format: "sentence_arrangement",
      passageText:
        "HSK 5 级复句语序排列练习：在信息高速传播的互联网时代，理性辨别新闻真假显得尤为重要。请认真阅读下面四个分句的逻辑关联，按“引出背景—转折分析—提出结论—反面补充”的顺序排列完整。",
      questionText: "排列正确语序：A. 因此更需要独立判断信息真伪的能力　B. 社交媒体让人们获取资讯的速度大大加快　C. 但同时各种未经核实的消息也更容易传播　D. 否则很容易被片面的声音误导",
      options: [
        { key: "A", text: "因此更需要独立判断信息真伪的能力" },
        { key: "B", text: "社交媒体让人们获取资讯的速度大大加快" },
        { key: "C", text: "但同时各种未经核实的消息也更容易传播" },
        { key: "D", text: "否则很容易被片面的声音误导" },
      ],
      correctAnswer: "B,C,A,D",
      explanation: "先讲正面现象（B），接着“但同时”转折指出弊端（C），然后用“因此”引出能力需求（A），最后“否则”说明反面后果（D），顺序为 B,C,A,D。",
      difficulty: 4,
      skillTags: ["HSK 5", "Coherence"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "HSK",
    section: "WRITING",
    question: {
      format: "essay",
      passageText:
        "HSK 6 级缩写 / 议论写作训练：请围绕“在快节奏的数字化生活中，为什么人们仍然需要纸质阅读和深度思考？”写一段 120–180 字的完整短评，要求结构清晰、用词准确。",
      questionText: "请写出一段逻辑严密、语言得体的中文短评（建议包含“现象引入—原因分析—结论建议”三层）。",
      correctAnswer:
        "在短视频与即时资讯随处可见的今天，人们的注意力正被不断切碎。手机阅读虽然便捷高效，却常常让人满足于浅层浏览，难以进行系统思考。相比之下，阅读纸质书籍或长篇文章能营造安静专注的环境，促使大脑反复推敲上下文逻辑。因此，在享受数字便利的同时，我们不妨每天留出二十分钟静心深读，守住独立思考的空间。",
      explanation: "HSK 6 写作评分重点：1. 切合主题、论点鲜明；2. 能够自然运用书面连接词（相比之下、因此、难以）；3. 语句流畅、无错别字或口语化病句。",
      difficulty: 5,
      skillTags: ["HSK 6", "Essay", "Written Expression"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "HSK",
    section: "SPEAKING",
    question: {
      format: "spoken_response",
      passageText:
        "HSKK 高级口试题目：请你谈谈“老字号传统手艺如何在现代社会中既保留特色，又吸引年轻消费者？”（请准备 1–2 分钟口头回答，结合具体例子说明。）",
      questionText: "围绕传统工艺的传承与创新发表口头论述，举出一个可行的结合方式。",
      correctAnswer:
        "我认为老字号要想赢得年轻人的喜爱，关键在于“守住工艺内核，创新表达形式”。比如传统手工制茶或非遗陶瓷，可以在保证品质与匠心工艺的前提下，在包装设计上融入现代极简审美，并通过短视频展示制作过程，让年轻人了解背后的文化故事，同时推出更贴合日常办公和便携使用的小规格产品。",
      explanation: "HSKK 高级口语重点考察条理性与例证结合能力：先提出核心观点，再举出产品改良与文化传播的实操方式，表达流畅自然即可拿高分。",
      difficulty: 5,
      skillTags: ["HSKK Advanced", "Speaking"],
      isCaseSensitive: false,
    },
  },
];
