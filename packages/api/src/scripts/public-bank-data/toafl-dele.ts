import type { SeedPublicQuestion } from "./ielts-toefl";

export const TOAFL_DELE_PUBLIC_QUESTIONS: SeedPublicQuestion[] = [
  // ── TOAFL · UIN Jakarta (8 questions across Reading & Language Structures / Listening & difficulty 1..5) ──
  {
    examType: "TOAFL",
    section: "READING",
    question: {
      format: "multiple_choice",
      passageText:
        "إعلان في مكتبة الجامعة: تفتح المكتبة المركزية أبوابها للطلاب من الساعة الثامنة صباحاً حتى الساعة السابعة مساءً من يوم الاثنين إلى يوم الجمعة، وتغلق في عطلة نهاية الأسبوع للصيانة.",
      questionText: "في أي يوم تغلق المكتبة المركزية أبوابها للصيانة؟",
      options: [
        { key: "A", text: "يوم الاثنين" },
        { key: "B", text: "يوم الأربعاء" },
        { key: "C", text: "في عطلة نهاية الأسبوع" },
        { key: "D", text: "كل يوم بعد الظهر" },
      ],
      correctAnswer: "C",
      explanation: "通知说明中央图书馆周一至周五早 8 点至晚 7 点开放，周末（في عطلة نهاية الأسبوع）因维护闭馆，故选 C。",
      difficulty: 1,
      skillTags: ["TOAFL", "Reading", "Campus"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOAFL",
    section: "LISTENING",
    question: {
      format: "multiple_choice",
      passageText:
        "حوار جامعي: قال الأستاذ كريم لطلابه في نهاية المحاضرة: لا تنسوا تسليم التقرير البحثي يوم الخميس قبل الساعة الثانية بعد الظهر في مكتب القسم.",
      questionText: "متى يجب على الطلاب تسليم التقرير البحثي؟",
      options: [
        { key: "A", text: "صباح يوم الاثنين" },
        { key: "B", text: "يوم الخميس قبل الساعة الثانية بعد الظهر" },
        { key: "C", text: "يوم الجمعة مساءً" },
        { key: "D", text: "في نهاية الشهر القادم" },
      ],
      correctAnswer: "B",
      explanation: "老师叮嘱学生周四下午两点前（يوم الخميس قبل الساعة الثانية بعد الظهر）把研究报告交到系办公室，选 B。",
      difficulty: 2,
      skillTags: ["TOAFL", "Listening", "Academic"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOAFL",
    section: "READING",
    question: {
      format: "grammar_in_context",
      passageText:
        "اختبار التراكيب النحوية في اللغة العربية الفصحى: يجب اختيار الصيغة الإعرابية الصحيحة للاسم المجرور أو المضاف إليه في الجملة الأكاديمية التالية.",
      questionText: "اختر الإجابة الصحيحة لإتمام الجملة: قرأتُ مقالاً ممتعاً عن ______ في العصر العباسي.",
      options: [
        { key: "A", text: "العلمُ الحديثُ" },
        { key: "B", text: "العلومِ" },
        { key: "C", text: "العالمونَ" },
        { key: "D", text: "علماءً" },
      ],
      correctAnswer: "B",
      explanation: "介词 عن 之后须接属格（مجرور），词尾标静符/齐齿符（kasrah），因此只有 العلومِ（B）符合标准阿拉伯语语法变格规则。",
      difficulty: 2,
      skillTags: ["TOAFL", "I'rab", "Grammar"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOAFL",
    section: "READING",
    question: {
      format: "sentence_completion",
      passageText:
        "نص عن أهمية الترجمة العلمية: لم يقتصر دور بيت الحكمة في بغداد على حفظ المخطوطات القديمة فحسب، بل أسهم في تطوير المصطلحات العلمية الدقيقة التي اعتمد عليها الباحثون قروناً طويلة.",
      questionText: "أكمل الجملة بما يناسب المعنى: ساعدت حركة الترجمة في بغداد على حفظ التراث العلمي و______.",
      options: [
        { key: "A", text: "تطوير المصطلحات العلمية الدقيقة" },
        { key: "B", text: "إغلاق المدارس الفلسفية في الشام" },
        { key: "C", text: "منع تداول الكتب المترجمة" },
        { key: "D", text: "استبدال اللغة العربية باللاتينية" },
      ],
      correctAnswer: "A",
      explanation: "原文明确指出巴格达智慧宫不仅保存古籍，还推进了精确科学术语的发展（تطوير المصطلحات العلمية الدقيقة），选 A。",
      difficulty: 3,
      skillTags: ["TOAFL", "History", "Sentence Completion"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOAFL",
    section: "READING",
    question: {
      format: "error_recognition",
      passageText:
        "تحليل الأخطاء النحوية: حدد الجزء الذي يحتوي على خطأ في المطابقة أو الإعراب في الجملة التالية: 'إنَّ (A) الباحثونَ (B) المجتهدينَ (C) يواصلونَ البحثَ (D).'",
      questionText: "أي جزء من الجملة السابقة يحتوي على خطأ نحوي؟",
      options: [
        { key: "A", text: "إنَّ" },
        { key: "B", text: "الباحثونَ" },
        { key: "C", text: "المجتهدينَ" },
        { key: "D", text: "يواصلونَ" },
      ],
      correctAnswer: "B",
      explanation: "إنَّ 及其姊妹词要求其主语（اسم إنَّ）处于宾格（منصوب）。完整阳性复数的宾格应为 الباحثينَ，而不是主格 الباحثونَ，因此 B 处有语法错误。",
      difficulty: 3,
      skillTags: ["TOAFL", "Error Recognition", "I'rab"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOAFL",
    section: "LISTENING",
    question: {
      format: "multiple_choice",
      passageText:
        "تقرير علمي مسموع: أشارت دراسات حديثة في البيئة الزراعية إلى أن الري بالتنقيط يوفر نحو نصف كمية المياه المستهلكة في المناطق الجافة مع الحفاظ على جودة المحاصيل.",
      questionText: "ما الفائدة الرئيسية للري بالتنقيط حسب التقرير؟",
      options: [
        { key: "A", text: "زيادة ملوحة التربة الزراعية" },
        { key: "B", text: "توفير نصف كمية المياه تقريباً مع الحفاظ على جودة المحاصيل" },
        { key: "C", text: "الاستغناء الكامل عن الأسمدة الطبيعية" },
        { key: "D", text: "تقليص المساحات المزروعة إلى النصف" },
      ],
      correctAnswer: "B",
      explanation: "报告核心指出滴灌可在保持作物品质的同时节约约一半的用水量（يوفر نحو نصف كمية المياه... مع الحفاظ على جودة المحاصيل），故选 B。",
      difficulty: 4,
      skillTags: ["TOAFL", "Listening", "Science"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOAFL",
    section: "READING",
    question: {
      format: "grammar_in_context",
      passageText:
        "نحو متقدم (أسلوب الشرط والعدد): تُعدّ الأعداد المركبة والأفعال المضارعة المجزومة من أدق مباحث التراكيب في اختبارات الكفاءة الأكاديمية.",
      questionText: "اختر الصياغة الصحيحة لملء الفراغ: متى ______ الباحثُ في مصادره، يَصِلْ إلى نتائجَ موثوقةٍ.",
      options: [
        { key: "A", text: "يدققُ" },
        { key: "B", text: "يدققْ" },
        { key: "C", text: "يدققَ" },
        { key: "D", text: "مدققٌ" },
      ],
      correctAnswer: "B",
      explanation: "条件工具词 متى 使其后的两个现在时动词都进入切格（جزم），正确静符形式为 يدققْ（B），与后面的 يَصِلْ 呼应。",
      difficulty: 5,
      skillTags: ["TOAFL", "Jussive", "Advanced Grammar"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "TOAFL",
    section: "READING",
    question: {
      format: "error_recognition",
      passageText:
        "تمييز الخطأ الأسلوبي والإعرابي المتقدم: 'كانَ (A) التحدي الأكبرُ (B) أن يظلَّ العملُ الثقافيُّ (C) متواصلاً بدونَ تراجعٌ (D).'",
      questionText: "حدّد الكلمة التي وردت بصورة إعرابية غير صحيحة في الجملة.",
      options: [
        { key: "A", text: "كانَ" },
        { key: "B", text: "الأكبرُ" },
        { key: "C", text: "العملُ الثقافيُّ" },
        { key: "D", text: "تراجعٌ" },
      ],
      correctAnswer: "D",
      explanation: "介词 بدون 后面作为正偏组合（مضاف إليه）须标属格（مجرور），应写作 تراجعٍ（带双齐齿符），而非主格双合口符 تراجعٌ，因此选 D。",
      difficulty: 5,
      skillTags: ["TOAFL", "Error Recognition", "C2"],
      isCaseSensitive: false,
    },
  },

  // ── DELE A1–C2 (10 questions across Reading, Listening, Writing, Speaking & difficulty 1..5) ──
  {
    examType: "DELE",
    section: "READING",
    question: {
      format: "multiple_choice",
      passageText:
        "Cartel en la entrada del Museo Municipal de Valencia: ‚Horario de verano: abierto de martes a domingo de 10:00 a 20:00 h. Entrada gratuita todos los domingos por la tarde a partir de las 15:00 h.‘",
      questionText: "¿Cuándo puede entrar gratis el público al museo?",
      options: [
        { key: "A", text: "Los lunes por la mañana" },
        { key: "B", text: "Todos los domingos desde las 15:00 h" },
        { key: "C", text: "De martes a viernes a las 10:00 h" },
        { key: "D", text: "Solo el último día del mes" },
      ],
      correctAnswer: "B",
      explanation: "告示明确说明每周日下午 15:00 起免费入馆（Entrada gratuita todos los domingos por la tarde a partir de las 15:00 h），故选 B。",
      difficulty: 1,
      skillTags: ["DELE A1", "Reading", "Notice"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "DELE",
    section: "SPEAKING",
    question: {
      format: "spoken_response",
      passageText:
        "DELE A1 Expresión e interacción orales — Hablar de tu rutina diaria y tus actividades favoritas de fin de semana en español.",
      questionText: "Describe brevemente qué haces un sábado normal por la mañana y por la tarde (4–5 frases).",
      correctAnswer:
        "Normalmente los sábados me levanto a las nueve y desayuno café con tostadas. Por la mañana voy al mercado cerca de mi casa para comprar fruta fresca. Por la tarde paseo por el parque o practico español escuchando pódcast sencillos.",
      explanation: "DELE A1 口语基础要点：准确使用自复动词（me levanto）、一般现在时规则及常见不规则变位（voy, desayuno），时间段表达清晰。",
      difficulty: 1,
      skillTags: ["DELE A1", "Speaking", "Routine"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "DELE",
    section: "READING",
    question: {
      format: "matching_pairs",
      passageText:
        "Tres anuncios de piso compartido en Sevilla: Piso 1 tiene balcón luminoso cerca del metro; Piso 2 incluye gastos de agua e internet en el alquiler; Piso 3 admite mascotas pequeñas.",
      questionText: "Relaciona a cada persona con el piso adecuado (1: Piso 1, 2: Piso 2, 3: Piso 3): A = Carlos tiene un perro pequeño, B = Ana quiere presupuesto fijo con internet incluido, C = Mateo busca buena luz y metro cercano.",
      options: [
        { left: "A (Carlos)", right: "1 (Piso 1)" },
        { left: "B (Ana)", right: "2 (Piso 2)" },
        { left: "C (Mateo)", right: "3 (Piso 3)" },
      ],
      correctAnswer: "A:3,B:2,C:1",
      explanation: "Carlos 养小型犬对应允许宠物的 Piso 3（3）；Ana 想要水网费用全包选 Piso 2（2）；Mateo 要采光好且近地铁选 Piso 1（1）。",
      difficulty: 2,
      skillTags: ["DELE A2", "Matching", "Housing"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "DELE",
    section: "LISTENING",
    question: {
      format: "matching_pairs",
      passageText:
        "Conversación entre tres compañeros sobre el viaje de fin de curso: Lucía se encargará de reservar los billetes de tren; Javier preparará la ruta por el casco antiguo; Elena buscará un restaurante vegetariano.",
      questionText: "Relaciona cada persona con su tarea (1: buscar restaurante, 2: reservar billetes, 3: preparar ruta turística).",
      options: [
        { left: "A (Lucía)", right: "1 (buscar restaurante)" },
        { left: "B (Javier)", right: "2 (reservar billetes)" },
        { left: "C (Elena)", right: "3 (preparar ruta)" },
      ],
      correctAnswer: "A:2,B:3,C:1",
      explanation: "Lucía 负责订火车票（2），Javier 规划老城游览路线（3），Elena 寻找素食餐厅（1），对应 A:2,B:3,C:1。",
      difficulty: 2,
      skillTags: ["DELE A2", "Listening", "Matching"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "DELE",
    section: "LISTENING",
    question: {
      format: "multiple_choice",
      passageText:
        "Programa de radio sobre movilidad urbana: ‚Desde que el ayuntamiento amplió la red de carriles bici iluminados y puso aparcamientos vigilados en las estaciones, el uso diario de la bicicleta aumentó un treinta y cinco por ciento en seis meses.‘",
      questionText: "¿Qué factor contribuyó directamente al aumento del uso de la bicicleta?",
      options: [
        { key: "A", text: "La prohibición total de los autobuses nocturnos" },
        { key: "B", text: "La mejora de los carriles iluminados y aparcamientos vigilados" },
        { key: "C", text: "Un descuento del cincuenta por ciento en bicicletas eléctricas" },
        { key: "D", text: "La reducción del horario comercial en el centro" },
      ],
      correctAnswer: "B",
      explanation: "广播指出正是市政府扩展了照明自行车道并增设受监控停车点，直接促使半年内骑行量上升 35%，选 B。",
      difficulty: 3,
      skillTags: ["DELE B1", "Listening", "City"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "DELE",
    section: "READING",
    question: {
      format: "cloze",
      passageText:
        "Texto B1/B2: ‚Aunque al principio parecía difícil organizar el festival cultural del barrio, ( 1 ) los vecinos colaboraron activamente, el evento resultó un éxito y ( 2 ) se repetirá el próximo otoño.‘\nHueco (1): A. puesto que / B. a pesar de que　Hueco (2): A. sin embargo / B. por lo tanto",
      questionText: "Indica las letras correctas separadas por coma (ej.: A,B).",
      options: [
        { key: "A", text: "(1) puesto que / (2) sin embargo" },
        { key: "B", text: "(1) a pesar de que / (2) por lo tanto" },
      ],
      correctAnswer: "A,B",
      explanation: "(1) 引导原因“由于居民们积极合作（puesto que）”，故用 A；(2) 引出结果“因此明年秋天还会再办（por lo tanto）”，故用 B。组合为 A,B。",
      difficulty: 3,
      skillTags: ["DELE B1", "Cloze", "Connectors"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "DELE",
    section: "READING",
    question: {
      format: "matching_information",
      passageText:
        "Párrafo A: La arquitectura bioclimática aprovecha la orientación solar para reducir la calefacción invernal.\nPárrafo B: Un taller comunitario de Córdoba repara electrodomésticos antiguos para evitar residuos electrónicos.\nPárrafo C: Sensores instalados en farolas ajustan la intensidad de la luz según el tránsito peatonal.",
      questionText: "Asocia cada dato con su párrafo (A, B o C): 1. Iniciativa ciudadana para alargar la vida útil de aparatos, 2. Iluminación pública adaptada en tiempo real, 3. Diseño de edificios basado en el aprovechamiento térmico natural.",
      options: [
        { key: "1", text: "Iniciativa ciudadana para alargar la vida útil de aparatos" },
        { key: "2", text: "Iluminación pública adaptada en tiempo real" },
        { key: "3", text: "Diseño de edificios basado en el aprovechamiento térmico natural" },
      ],
      matchTargets: ["A", "B", "C"],
      correctAnswer: "1:B,2:C,3:A",
      explanation: "1（延长旧电器寿命的社区维修坊）对应 B；2（按行人流量调节路灯）对应 C；3（利用日照朝向降低采暖的建筑设计）对应 A。",
      difficulty: 4,
      skillTags: ["DELE B2", "Matching Information"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "DELE",
    section: "WRITING",
    question: {
      format: "essay",
      passageText:
        "DELE B2 Expresión escrita — Carta formal al periódico local: Opine sobre la propuesta de peatonalizar completamente la plaza histórica los fines de semana, equilibrando el comercio y la tranquilidad vecinal.",
      questionText: "Redacte dos párrafos breves con registro formal y conectores argumentativos adecuados en español.",
      correctAnswer:
        "Estimado director: Con respecto a la reciente propuesta de peatonalizar la plaza mayor durante los fines de semana, considero que se trata de una medida sumamente acertada para recuperar el espacio público y reducir la contaminación acústica. Si bien algunos comerciantes temen una caída en las ventas por la falta de aparcamiento inmediato, la experiencia de otras ciudades demuestra que las calles peatonales incrementan el tránsito de visitantes y favorecen al comercio de proximidad, siempre que se garantice un transporte público frecuente.",
      explanation: "DELE B2 正式信函评分要点：称呼格式得体（Estimado director），熟练驾驭让步从句（Si bien...）与条件表达（siempre que + 虚拟式），词汇如 comercio de proximidad 地道准确。",
      difficulty: 4,
      skillTags: ["DELE B2", "Writing", "Formal Letter"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "DELE",
    section: "READING",
    question: {
      format: "cloze",
      passageText:
        "Ensayo C1/C2: ‚No basta con que las instituciones publiquen datos abiertos; es imprescindible que la ciudadanía ( 1 ) de herramientas críticas para interpretarlos sin caer en simplificaciones ( 2 ).‘\n(1): A. disponga / B. dispone　(2): A. precipitadas / B. precipitados",
      questionText: "Escribe la secuencia correcta separada por coma (ej.: A,A).",
      options: [
        { key: "A", text: "(1) disponga (subjuntivo) / (2) precipitadas" },
        { key: "B", text: "(1) dispone (indicativo) / (2) precipitados" },
      ],
      correctAnswer: "A,A",
      explanation: "“es imprescindible que...”后接虚拟式现在时，用 disponga（A）；修饰阴性复数名词 simplificaciones 需性数一致，用 precipitadas（A），故为 A,A。",
      difficulty: 5,
      skillTags: ["DELE C1", "Subjunctive", "Agreement"],
      isCaseSensitive: false,
    },
  },
  {
    examType: "DELE",
    section: "SPEAKING",
    question: {
      format: "spoken_response",
      passageText:
        "DELE C1/C2 Prueba Oral — Monólogo sostenido: Analice hasta qué punto la traducción automática neuronal transforma el aprendizaje de lenguas extranjeras.",
      questionText: "Exponga argumentos críticos en español culto diferenciando el uso instrumental de la competencia intercultural.",
      correctAnswer:
        "Aunque los traductores neuronales agilizan la comprensión inmediata de textos técnicos, no sustituyen el dominio genuino de una lengua. Aprender un idioma implica interiorizar matices pragmáticos, ironías culturales y registros sociales que un algoritmo suele aplanar. De ahí que la tecnología deba concebirse como un apoyo complementario y no como un sustituto del esfuerzo comunicativo humano.",
      explanation: "C1/C2 口语需体现高层级思辨与高级连接词（Aunque..., De ahí que + 虚拟式），术语如 matices pragmáticos, competencia intercultural 精准高级。",
      difficulty: 5,
      skillTags: ["DELE C2", "Speaking", "Monologue"],
      isCaseSensitive: false,
    },
  },
];
