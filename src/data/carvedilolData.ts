export type ClinicalDomain =
  | "all"
  | "hf"
  | "post-mi"
  | "metabolic"
  | "portal";

export interface ReceptorProfile {
  id: string;
  symbol: string;
  title: string;
  target: string;
  hemodynamicEffect: string;
  clinicalSignificance: string;
  narrationText: string;
}

export interface ComparisonBarItem {
  label: string;
  carvedilolValue: number;
  comparatorValue: number;
  comparatorLabel: string;
  unit: string;
  direction: "lower-better" | "higher-better";
}

export interface ClinicalTrial {
  id: string;
  code: string;
  year: string;
  domain: Exclude<ClinicalDomain, "all">;
  domainLabel: string;
  population: string;
  sampleSize: number | null;
  sampleSizeDisplay: string;
  headlineMetric: string;
  headlineLabel: string;
  secondaryMetric?: string;
  comparator: string;
  summary: string;
  clinicalNuance: string;
  bars: ComparisonBarItem[];
  narrationText: string;
  hasPortalVisual?: boolean;
}

export interface AudioChapter {
  id: string;
  title: string;
  durationHint: string;
  text: string;
}

export interface TtsVoiceOption {
  id: "Charon" | "Kore" | "Fenrir" | "Zephyr" | "Puck";
  label: string;
  character: string;
}

export const HERO_IMAGE_PATH =
  "/src/assets/images/carvedilol_molecular_hero_1796292602366.jpg";
export const PORTAL_IMAGE_PATH =
  "/src/assets/images/portal_hemodynamics_visual_1796292602780.jpg";

export const FULL_MONOGRAPH_TEXT = `Карведилол — один из самых изученных бета-блокаторов. Более 10 000 пациентов в крупных клинических исследованиях.

Чем он отличается? Блокирует бета-1 и бета-2 рецепторы, а также альфа-1 рецепторы сосудов и обладает антиоксидантным действием. Поэтому снижает и нагрузку на сердце, и сосудистое сопротивление.

1996 год, программа US Carvedilol: при сердечной недостаточности смертность снизилась примерно на 65 процентов.

COPERNICUS: тяжёлая сердечная недостаточность, 2289 пациентов. Смертность ниже на 35 процентов, а риск смерти или госпитализации — на 24. Исследование остановили досрочно из-за выраженной пользы.

COMET: 3029 пациентов. Карведилол против метопролола тартрата: смертность 34 процента против 40. Важно помнить, что сравнивали именно тартрат.

CAPRICORN: после инфаркта миокарда со сниженной фракцией выброса общая смертность ниже на 23 процента.

GEMINI: артериальная гипертония и сахарный диабет второго типа. На фоне блокаторов РААС гликемический контроль и чувствительность к инсулину сохраняются лучше, чем на метопрололе.

И портальная гипертензия. В исследовании Tripathi первое кровотечение из варикозных вен случилось у 10 процентов на карведилоле и у 23 процентов при лигировании. А по данным Reiberger, карведилол снижает печёночный венозный градиент давления сильнее пропранолола.

Два десятилетия исследований. Карведилол — доказательства в кардиологии и не только.`;

export const RECEPTOR_PROFILES: ReceptorProfile[] = [
  {
    id: "beta1",
    symbol: "β₁",
    title: "Блокада β₁-адренорецепторов миокарда",
    target: "Кардиомиоциты и юкстагломерулярный аппарат",
    hemodynamicEffect: "Урежение ЧСС, снижение потребности миокарда в кислороде и подавление избыточной симпатической активации.",
    clinicalSignificance: "Снижение перегрузки объёмом и давлением, профилактика ремоделирования левого желудочка при ХСН и после ИМ.",
    narrationText:
      "Блокада бета-один рецепторов миокарда снижает частоту сердечных сокращений и потребность миокарда в кислороде, защищая сердце от хронической симпатической гиперстимуляции.",
  },
  {
    id: "beta2",
    symbol: "β₂",
    title: "Блокада β₂-адренорецепторов",
    target: "Пресинаптические терминали, спланхническое русло и миокард",
    hemodynamicEffect: "Снижение высвобождения норадреналина и уменьшение спланхнического кровотока при портальной гипертензии.",
    clinicalSignificance: "Дополнительный вклад в снижение печёночного венозного градиента давления (HVPG) и антиаритмическое действие.",
    narrationText:
      "Блокада бета-два рецепторов подавляет пресинаптическое высвобождение норадреналина и снижает приток крови в портальную систему.",
  },
  {
    id: "alpha1",
    symbol: "α₁",
    title: "Блокада α₁-адренорецепторов сосудов",
    target: "Гладкая мускулатура периферических артериол и внутрипечёночных сосудов",
    hemodynamicEffect: "Вазодилатация, снижение общего периферического сосудистого сопротивления (ОПСС) и постнагрузки.",
    clinicalSignificance: "Улучшает перфузию периферических тканей, сохраняет чувствительность к инсулину и сильнее пропранолола снижает HVPG.",
    narrationText:
      "Альфа-один блокада вызывает вазодилатацию и снижает общее сосудистое сопротивление. Именно это уменьшает постнагрузку на сердце и усиливает снижение давления в воротной вене.",
  },
  {
    id: "antioxidant",
    symbol: "AOX",
    title: "Антиоксидантное действие",
    target: "Эндотелий сосудов, ЛПНП и мембраны кардиомиоцитов",
    hemodynamicEffect: "Нейтрализация свободных радикалов и торможение перекисного окисления липидов за счёт карбазольного кольца.",
    clinicalSignificance: "Защита эндотелия от оксидативного стресса и сохранение биологической активности оксида азота (NO).",
    narrationText:
      "Карведилол обладает выраженным антиоксидантным действием, защищая эндотелий сосудов и кардиомиоциты от оксидативного повреждения.",
  },
];

export interface RadarAxis {
  label: string;
  carvedilol: number;
  metoprolol: number;
  propranolol: number;
}

export const RADAR_AXES: RadarAxis[] = [
  { label: "β₁-блокада", carvedilol: 92, metoprolol: 95, propranolol: 90 },
  { label: "β₂-блокада", carvedilol: 88, metoprolol: 15, propranolol: 92 },
  { label: "α₁-вазодилатация", carvedilol: 90, metoprolol: 5, propranolol: 5 },
  { label: "Антиоксидантный эффект", carvedilol: 94, metoprolol: 12, propranolol: 18 },
  { label: "Метаболический профиль", carvedilol: 86, metoprolol: 42, propranolol: 35 },
];

export const CLINICAL_TRIALS: ClinicalTrial[] = [
  {
    id: "us-carvedilol",
    code: "US Carvedilol",
    year: "1996",
    domain: "hf",
    domainLabel: "Сердечная недостаточность",
    population: "Хроническая сердечная недостаточность (II–IV ФК NYHA)",
    sampleSize: 1094,
    sampleSizeDisplay: "1 094",
    headlineMetric: "-65%",
    headlineLabel: "снижение риска смерти",
    secondaryMetric: "Раннее завершение программы",
    comparator: "Плацебо на фоне стандартной терапии (иАПФ, диуретики, дигоксин)",
    summary:
      "Программа US Carvedilol в 1996 году стала поворотным моментом в кардиологии: добавление карведилола к стандартной терапии сердечной недостаточности привело к снижению общей смертности примерно на 65%.",
    clinicalNuance:
      "Исследование подтвердило, что бета-блокаторы при ХСН не противопоказаны, а радикально улучшают выживаемость.",
    bars: [
      {
        label: "Относительный риск смерти (vs контроль = 100%)",
        carvedilolValue: 35,
        comparatorValue: 100,
        comparatorLabel: "Плацебо",
        unit: "%",
        direction: "lower-better",
      },
    ],
    narrationText:
      "1996 год, программа US Carvedilol: при сердечной недостаточности смертность снизилась примерно на 65 процентов.",
  },
  {
    id: "copernicus",
    code: "COPERNICUS",
    year: "2001",
    domain: "hf",
    domainLabel: "Сердечная недостаточность",
    population: "Тяжёлая сердечная недостаточность (ФВ ЛЖ < 25%)",
    sampleSize: 2289,
    sampleSizeDisplay: "2 289",
    headlineMetric: "-35%",
    headlineLabel: "снижение смертности",
    secondaryMetric: "-24% риск смерти или госпитализации",
    comparator: "Плацебо на фоне базисной терапии",
    summary:
      "В исследовании COPERNICUS приняли участие 2289 пациентов с тяжёлой сердечной недостаточностью. Смертность оказалась ниже на 35%, а комбинированный риск смерти или госпитализации — на 24%.",
    clinicalNuance:
      "Исследование остановили досрочно по решению независимого комитета из-за выраженной и статистически неоспоримой пользы для пациентов.",
    bars: [
      {
        label: "Снижение общей смертности",
        carvedilolValue: 65,
        comparatorValue: 100,
        comparatorLabel: "Плацебо",
        unit: "% отн. риска",
        direction: "lower-better",
      },
      {
        label: "Риск смерти или госпитализации",
        carvedilolValue: 76,
        comparatorValue: 100,
        comparatorLabel: "Плацебо",
        unit: "% отн. риска",
        direction: "lower-better",
      },
    ],
    narrationText:
      "COPERNICUS: тяжёлая сердечная недостаточность, 2289 пациентов. Смертность ниже на 35 процентов, а риск смерти или госпитализации — на 24. Исследование остановили досрочно из-за выраженной пользы.",
  },
  {
    id: "comet",
    code: "COMET",
    year: "2003",
    domain: "hf",
    domainLabel: "Сердечная недостаточность",
    population: "Хроническая сердечная недостаточность (II–IV ФК NYHA)",
    sampleSize: 3029,
    sampleSizeDisplay: "3 029",
    headlineMetric: "34% vs 40%",
    headlineLabel: "смертность за период наблюдения",
    secondaryMetric: "Прямое сравнение бета-блокаторов",
    comparator: "Метопролола тартрат (целевая доза 50 мг 2 р/сут)",
    summary:
      "Крупнейшее прямое сравнительное исследование с участием 3029 пациентов. В группе карведилола общая смертность составила 34% против 40% в группе метопролола тартрата.",
    clinicalNuance:
      "Важно помнить методологический контекст: препаратом сравнения в COMET выступал именно метопролола тартрат (короткого действия), а не сукцинат замедленного высвобождения.",
    bars: [
      {
        label: "Общая смертность за весь период наблюдения",
        carvedilolValue: 34,
        comparatorValue: 40,
        comparatorLabel: "Метопролола тартрат",
        unit: "%",
        direction: "lower-better",
      },
    ],
    narrationText:
      "COMET: 3029 пациентов. Карведилол против метопролола тартрата: смертность 34 процента против 40. Важно помнить, что сравнивали именно тартрат.",
  },
  {
    id: "capricorn",
    code: "CAPRICORN",
    year: "2001",
    domain: "post-mi",
    domainLabel: "Постинфарктный период",
    population: "Острый инфаркт миокарда со сниженной фракцией выброса (≤ 40%)",
    sampleSize: 1959,
    sampleSizeDisplay: "1 959",
    headlineMetric: "-23%",
    headlineLabel: "снижение общей смертности",
    secondaryMetric: "После инфаркта миокарда со сниженной ФВ",
    comparator: "Плацебо на фоне современной реперфузии и иАПФ",
    summary:
      "У пациентов после инфаркта миокарда со сниженной фракцией выброса левого желудочка назначение карведилола снизило общую смертность на 23%.",
    clinicalNuance:
      "Эффект продемонстрирован уже на фоне активного применения тромболизиса/ЧКВ и ингибиторов АПФ.",
    bars: [
      {
        label: "Относительный риск общей смертности",
        carvedilolValue: 77,
        comparatorValue: 100,
        comparatorLabel: "Плацебо",
        unit: "% отн. риска",
        direction: "lower-better",
      },
    ],
    narrationText:
      "CAPRICORN: после инфаркта миокарда со сниженной фракцией выброса общая смертность ниже на 23 процента.",
  },
  {
    id: "gemini",
    code: "GEMINI",
    year: "2004",
    domain: "metabolic",
    domainLabel: "Диабет и гипертония",
    population: "Артериальная гипертония и сахарный диабет 2 типа",
    sampleSize: 1235,
    sampleSizeDisplay: "1 235",
    headlineMetric: "HbA₁c ↓ / IR ↓",
    headlineLabel: "метаболическое преимущество",
    secondaryMetric: "На фоне терапии блокаторами РААС",
    comparator: "Метопролола тартрат на фоне блокаторов РААС",
    summary:
      "У пациентов с артериальной гипертонией и сахарным диабетом 2 типа, получающих блокаторы РААС, гликемический контроль и чувствительность к инсулину на карведилоле сохраняются достоверно лучше, чем на метопрололе.",
    clinicalNuance:
      "α₁-опосредованная вазодилатация улучшает периферический кровоток в скелетных мышцах и поглощение глюкозы, нивелируя негативное влияние неселективной β-блокады на обмен веществ.",
    bars: [
      {
        label: "Индекс сохранения метаболической чувствительности (отн. шкала)",
        carvedilolValue: 86,
        comparatorValue: 42,
        comparatorLabel: "Метопролол",
        unit: "баллов",
        direction: "higher-better",
      },
    ],
    narrationText:
      "GEMINI: артериальная гипертония и сахарный диабет второго типа. На фоне блокаторов РААС гликемический контроль и чувствительность к инсулину сохраняются лучше, чем на метопрололе.",
  },
  {
    id: "portal-hypertension",
    code: "Tripathi & Reiberger",
    year: "2009–2013",
    domain: "portal",
    domainLabel: "Портальная гипертензия",
    population: "Цирроз печени с варикозным расширением вен пищевода",
    sampleSize: null,
    sampleSizeDisplay: "Гепатология",
    headlineMetric: "10% vs 23%",
    headlineLabel: "первое варикозное кровотечение",
    secondaryMetric: "Снижение HVPG сильнее пропранолола",
    comparator: "Эндоскопическое лигирование (Tripathi) и пропранолол (Reiberger)",
    summary:
      "В исследовании Tripathi первое кровотечение из варикозных вен пищевода случилось у 10% пациентов на карведилоле против 23% при эндоскопическом лигировании. По данным Reiberger, карведилол снижает печёночный венозный градиент давления (HVPG) сильнее пропранолола.",
    clinicalNuance:
      "За счёт α₁-блокады карведилол снижает не только портальный приток (β₁/β₂), но и внутрипечёночное сосудистое сопротивление.",
    bars: [
      {
        label: "Частота первого кровотечения из варикозных вен (Tripathi)",
        carvedilolValue: 10,
        comparatorValue: 23,
        comparatorLabel: "Лигирование вен",
        unit: "%",
        direction: "lower-better",
      },
    ],
    narrationText:
      "И портальная гипертензия. В исследовании Tripathi первое кровотечение из варикозных вен случилось у 10 процентов на карведилоле и у 23 процентов при лигировании. А по данным Reiberger, карведилол снижает печёночный венозный градиент давления сильнее пропранолола.",
    hasPortalVisual: true,
  },
];

export const AUDIO_CHAPTERS: AudioChapter[] = [
  {
    id: "full",
    title: "Полный клинический обзор (весь текст)",
    durationHint: "~1:15",
    text: FULL_MONOGRAPH_TEXT,
  },
  {
    id: "intro-mechanism",
    title: "01. Введение и механизм действия",
    durationHint: "~0:20",
    text: "Карведилол — один из самых изученных бета-блокаторов. Более 10 000 пациентов в крупных клинических исследованиях. Чем он отличается? Блокирует бета-1 и бета-2 рецепторы, а также альфа-1 рецепторы сосудов и обладает антиоксидантным действием. Поэтому снижает и нагрузку на сердце, и сосудистое сопротивление.",
  },
  {
    id: "hf-trials",
    title: "02. Сердечная недостаточность: US Carvedilol, COPERNICUS, COMET",
    durationHint: "~0:30",
    text: "1996 год, программа US Carvedilol: при сердечной недостаточности смертность снизилась примерно на 65 процентов. COPERNICUS: тяжёлая сердечная недостаточность, 2289 пациентов. Смертность ниже на 35 процентов, а риск смерти или госпитализации — на 24. Исследование остановили досрочно из-за выраженной пользы. COMET: 3029 пациентов. Карведилол против метопролола тартрата: смертность 34 процента против 40. Важно помнить, что сравнивали именно тартрат.",
  },
  {
    id: "post-mi-gemini",
    title: "03. CAPRICORN и исследование GEMINI",
    durationHint: "~0:20",
    text: "CAPRICORN: после инфаркта миокарда со сниженной фракцией выброса общая смертность ниже на 23 процента. GEMINI: артериальная гипертония и сахарный диабет второго типа. На фоне блокаторов РААС гликемический контроль и чувствительность к инсулину сохраняются лучше, чем на метопрололе.",
  },
  {
    id: "portal-outro",
    title: "04. Портальная гипертензия и резюме",
    durationHint: "~0:22",
    text: "И портальная гипертензия. В исследовании Tripathi первое кровотечение из варикозных вен случилось у 10 процентов на карведилоле и у 23 процентов при лигировании. А по данным Reiberger, карведилол снижает печёночный венозный градиент давления сильнее пропранолола. Два десятилетия исследований. Карведилол — доказательства в кардиологии и не только.",
  },
];

export const DIALOGUE_LINES_PRESET = [
  {
    speaker: "Ведущий",
    voiceName: "Kore" as const,
    style: "Clear, engaged Russian medical conference moderator",
    text: "Коллеги, почему карведилол за два десятилетия собрал более десяти тысяч пациентов в ключевых клинических исследованиях?",
  },
  {
    speaker: "Кардиолог",
    voiceName: "Charon" as const,
    style: "Authoritative, calm Russian professor of cardiology",
    text: "Дело в его тройном профиле: он блокирует бета-1, бета-2 и альфа-1 рецепторы сосудов, а также действует как антиоксидант. <breath> В COPERNICUS у тяжёлых пациентов смертность снизилась на 35 процентов, в CAPRICORN после инфаркта — на 23, а в гепатологии карведилол превзошёл пропранолол и лигирование вен.",
  },
];

export const TTS_VOICES: TtsVoiceOption[] = [
  { id: "Charon", label: "Charon", character: "Глубокий академический голос" },
  { id: "Kore", label: "Kore", character: "Чёткий клинический диктор" },
  { id: "Fenrir", label: "Fenrir", character: "Уверенный мужской баритон" },
  { id: "Zephyr", label: "Zephyr", character: "Мягкий повествовательный" },
  { id: "Puck", label: "Puck", character: "Динамичный лектор" },
];
