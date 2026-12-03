import { useMemo, useState } from "react";
import {
  ArrowDownRight,
  Check,
  Loader2,
  Pause,
  Play,
  Volume2,
} from "lucide-react";
import {
  CLINICAL_TRIALS,
  FULL_MONOGRAPH_TEXT,
  HERO_IMAGE_PATH,
  PORTAL_IMAGE_PATH,
  RECEPTOR_PROFILES,
  type ClinicalDomain,
  type ClinicalTrial,
} from "./data/carvedilolData";
import { RadarMechanismChart } from "./components/RadarMechanismChart";
import { TrialComparisonChart } from "./components/TrialComparisonChart";
import { TtsStudioSection } from "./components/TtsStudioSection";
import { StickyAudioBar } from "./components/StickyAudioBar";
import { useGeminiTtsPlayer } from "./hooks/useGeminiTtsPlayer";

const DOMAIN_FILTERS: Array<{ id: ClinicalDomain; label: string }> = [
  { id: "all", label: "Все области" },
  { id: "hf", label: "Сердечная недостаточность" },
  { id: "post-mi", label: "После инфаркта" },
  { id: "metabolic", label: "Диабет и АГ" },
  { id: "portal", label: "Портальная гипертензия" },
];

export default function App() {
  const [selectedReceptorId, setSelectedReceptorId] = useState<string>(
    RECEPTOR_PROFILES[0].id
  );
  const [domainFilter, setDomainFilter] = useState<ClinicalDomain>("all");
  const [selectedTrialId, setSelectedTrialId] = useState<string>(
    CLINICAL_TRIALS[1].id // COPERNICUS default highlight, all selectable
  );
  const [tableSort, setTableSort] = useState<"chronological" | "cohort">(
    "chronological"
  );
  const [heroImgError, setHeroImgError] = useState(false);
  const [portalImgError, setPortalImgError] = useState(false);

  const player = useGeminiTtsPlayer();

  const activeReceptor = useMemo(
    () =>
      RECEPTOR_PROFILES.find((r) => r.id === selectedReceptorId) ||
      RECEPTOR_PROFILES[0],
    [selectedReceptorId]
  );

  const filteredTrials = useMemo(() => {
    if (domainFilter === "all") return CLINICAL_TRIALS;
    return CLINICAL_TRIALS.filter((t) => t.domain === domainFilter);
  }, [domainFilter]);

  const activeTrial: ClinicalTrial = useMemo(() => {
    const matchInFilter = filteredTrials.find((t) => t.id === selectedTrialId);
    if (matchInFilter) return matchInFilter;
    return filteredTrials[0] || CLINICAL_TRIALS[0];
  }, [filteredTrials, selectedTrialId]);

  const sortedTrialsForTable = useMemo(() => {
    const copy = [...CLINICAL_TRIALS];
    if (tableSort === "cohort") {
      return copy.sort((a, b) => (b.sampleSize || 0) - (a.sampleSize || 0));
    }
    return copy.sort((a, b) => a.year.localeCompare(b.year));
  }, [tableSort]);

  const handlePlayFullOverview = () => {
    player.playOrToggle({
      trackId: "full-overview",
      title: "Карведилол — полный клинический обзор",
      mode: "single",
      text: FULL_MONOGRAPH_TEXT,
      voiceName: "Charon",
      style:
        "Clear, authoritative Russian professor of cardiology explaining clinical evidence calmly and precisely",
    });
  };

  const isFullPlaying =
    player.activeTrackId === "full-overview" && player.isPlaying;
  const isFullLoading =
    player.activeTrackId === "full-overview" && player.isLoading;

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Карведилол
          </a>

          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
            aria-label="Навигация по разделам"
          >
            <a
              href="#mechanism"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Механизм
            </a>
            <a
              href="#trials"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Исследования
            </a>
            <a
              href="#comparison"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Сводная таблица
            </a>
            <a
              href="#audio-studio"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Студия речи
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handlePlayFullOverview}
              disabled={isFullLoading}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isFullLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  Синтез…
                </>
              ) : isFullPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  Пауза
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Слушать обзор
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split + 4-Column KPI Strip */}
        <section className="py-12 lg:py-16 bg-white">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 mb-4">
                  <span>Клиническое досье</span>
                  <span aria-hidden="true">·</span>
                  <span>β₁ / β₂ / α₁-блокатор</span>
                  <span aria-hidden="true">·</span>
                  <span>1996–2026</span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-slate-900 leading-[1.14] text-balance">
                  Карведилол: доказательства в кардиологии и не только
                </h1>

                <p className="mt-5 text-base lg:text-[17px] text-slate-600 leading-relaxed max-w-xl">
                  Один из самых изученных бета-блокаторов. Более 10 000 пациентов
                  в крупных клинических исследованиях: от хронической сердечной
                  недостаточности и постинфарктной защиты до сахарного диабета
                  2 типа и портальной гипертензии.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handlePlayFullOverview}
                    disabled={isFullLoading}
                    className="inline-flex items-center gap-2 px-5 py-3 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isFullLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        Подготовка аудио…
                      </>
                    ) : isFullPlaying ? (
                      <>
                        <Pause className="w-4 h-4" aria-hidden="true" />
                        Пауза обзора
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" aria-hidden="true" />
                        Озвучить весь обзор
                      </>
                    )}
                  </button>

                  <a
                    href="#trials"
                    className="inline-flex items-center gap-1.5 px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Изучить исследования
                    <ArrowDownRight className="w-4 h-4 text-slate-500" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col">
                <figure className="flex-1 flex flex-col bg-slate-50 border border-slate-200 rounded-xl overflow-hidden">
                  <div className="relative flex-1 min-h-[260px] lg:min-h-[340px]">
                    {!heroImgError ? (
                      <img
                        src={HERO_IMAGE_PATH}
                        alt="Трёхмерная научная модель взаимодействия молекулы карведилола с адренорецепторами клеточной мембраны"
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImgError(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full min-h-[260px] bg-gradient-to-br from-slate-100 to-blue-50 flex flex-col items-center justify-center p-8 text-center">
                        <span className="font-mono text-2xl font-bold text-blue-700">
                          β₁ · β₂ · α₁ · AOX
                        </span>
                        <span className="text-sm text-slate-600 mt-2">
                          Мультитаргетный адреноблокатор третьего поколения
                        </span>
                      </div>
                    )}
                  </div>
                  <figcaption className="px-4 py-3 text-xs text-slate-600 border-t border-slate-200 bg-white">
                    Рис. 1 — Молекулярное связывание карведилола с трансмембранными
                    комплексами β₁-, β₂- и α₁-адренорецепторов.
                  </figcaption>
                </figure>
              </div>
            </div>

            {/* Full-width 4-column KPI strip */}
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-xl bg-slate-50 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
              <div className="p-5">
                <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
                  Доказательная база
                </p>
                <p className="mt-2 text-2xl lg:text-3xl font-mono tabular-nums font-bold text-slate-900">
                  &gt; 10 000
                  <span className="text-xs font-normal text-slate-500 ml-1.5">
                    пациентов
                  </span>
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  В ключевых рандомизированных исследованиях
                </p>
              </div>

              <div className="p-5">
                <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
                  US Carvedilol · 1996
                </p>
                <p className="mt-2 text-2xl lg:text-3xl font-mono tabular-nums font-bold text-emerald-700">
                  −65%
                  <span className="text-xs font-normal text-slate-500 ml-1.5">
                    смертность
                  </span>
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Снижение смертности при ХСН
                </p>
              </div>

              <div className="p-5">
                <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
                  COPERNICUS · n=2 289
                </p>
                <p className="mt-2 text-2xl lg:text-3xl font-mono tabular-nums font-bold text-emerald-700">
                  −35%
                  <span className="text-xs font-normal text-slate-500 ml-1.5">
                    смертность
                  </span>
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  И −24% риск смерти или госпитализации
                </p>
              </div>

              <div className="p-5">
                <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
                  Tripathi · Порт. гипертензия
                </p>
                <p className="mt-2 text-2xl lg:text-3xl font-mono tabular-nums font-bold text-blue-700">
                  10% vs 23%
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Первое кровотечение (vs лигирование)
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 1: Mechanism of Action */}
        <section
          id="mechanism"
          className="py-16 border-t border-slate-200 bg-slate-50/60"
        >
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
                01. Фармакодинамика
              </p>
              <h2 className="text-2xl lg:text-3xl font-bold text-slate-900 mt-1 text-balance">
                Чем отличается механизм действия карведилола
              </h2>
              <p className="text-slate-600 mt-2 text-base leading-relaxed">
                Карведилол блокирует β₁- и β₂-рецепторы, а также α₁-рецепторы сосудов
                и обладает антиоксидантным действием. Поэтому он одновременно
                снижает и нагрузку на сердце, и сосудистое сопротивление.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left 6 cols: Interactive Receptor Selector + Active Card */}
              <div className="lg:col-span-6 space-y-5">
                <div
                  className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                  role="tablist"
                  aria-label="Мишени действия карведилола"
                >
                  {RECEPTOR_PROFILES.map((rec) => {
                    const isSelected = rec.id === activeReceptor.id;
                    return (
                      <button
                        key={rec.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setSelectedReceptorId(rec.id)}
                        className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-blue-700 border-blue-700 text-white"
                            : "bg-white border-slate-200 text-slate-900 hover:border-slate-300"
                        }`}
                      >
                        <span
                          className={`block font-mono text-lg font-bold ${
                            isSelected ? "text-white" : "text-blue-700"
                          }`}
                        >
                          {rec.symbol}
                        </span>
                        <span
                          className={`block text-xs mt-1 truncate ${
                            isSelected ? "text-blue-100" : "text-slate-600"
                          }`}
                        >
                          {rec.id === "antioxidant"
                            ? "Антиоксидант"
                            : "Рецепторы"}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
                        Мишень: {activeReceptor.target}
                      </p>
                      <h3 className="text-xl font-bold text-slate-900 mt-1">
                        {activeReceptor.title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        player.playOrToggle({
                          trackId: `receptor-${activeReceptor.id}`,
                          title: activeReceptor.title,
                          mode: "single",
                          text: activeReceptor.narrationText,
                          voiceName: "Charon",
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {player.activeTrackId === `receptor-${activeReceptor.id}` &&
                      player.isLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : player.activeTrackId === `receptor-${activeReceptor.id}` &&
                        player.isPlaying ? (
                        <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      Озвучить
                    </button>
                  </div>

                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    <div>
                      <p className="text-xs font-mono uppercase tracking-wider text-slate-400">
                        Гемодинамический эффект
                      </p>
                      <p className="text-sm text-slate-700 leading-relaxed mt-1">
                        {activeReceptor.hemodynamicEffect}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-mono uppercase tracking-wider text-slate-400">
                        Клиническое значение
                      </p>
                      <p className="text-sm text-slate-700 leading-relaxed mt-1">
                        {activeReceptor.clinicalSignificance}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Integrative Dual-Effect Summary */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
                      Сердечный компонент
                    </p>
                    <p className="text-sm font-medium text-slate-900 mt-1">
                      Снижение ЧСС, преднагрузки и потребности миокарда в O₂
                    </p>
                  </div>
                  <div className="sm:border-l sm:border-slate-200 sm:pl-4">
                    <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
                      Сосудистый компонент
                    </p>
                    <p className="text-sm font-medium text-slate-900 mt-1">
                      Снижение ОПСС, постнагрузки и портального давления
                    </p>
                  </div>
                </div>
              </div>

              {/* Right 6 cols: Precision Spider Chart */}
              <div className="lg:col-span-6">
                <RadarMechanismChart />
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Interactive Clinical Trials Explorer */}
        <section id="trials" className="py-16 border-t border-slate-200 bg-white">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="flex flex-wrap items-end justify-between gap-6 mb-8">
              <div className="max-w-2xl">
                <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
                  02. Клинические исследования
                </p>
                <h2 className="text-2xl lg:text-3xl font-bold text-slate-900 mt-1 text-balance">
                  Доказательная база по нозологиям
                </h2>
                <p className="text-slate-600 mt-2 text-base leading-relaxed">
                  Выберите клиническую программу для детального анализа дизайна,
                  размера когорты, конечных точек и методологических особенностей.
                </p>
              </div>

              {/* Functional domain filter controls */}
              <div
                className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg"
                role="group"
                aria-label="Фильтр исследований по клиническим областям"
              >
                {DOMAIN_FILTERS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDomainFilter(item.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      domainFilter === item.id
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left 4 cols: Trial Selector List */}
              <div className="lg:col-span-4 space-y-2">
                {filteredTrials.map((trial) => {
                  const isActive = trial.id === activeTrial.id;
                  return (
                    <button
                      key={trial.id}
                      type="button"
                      onClick={() => setSelectedTrialId(trial.id)}
                      className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                        isActive
                          ? "bg-slate-900 border-slate-900 text-white"
                          : "bg-slate-50 border-slate-200 text-slate-900 hover:bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-mono">
                        <span
                          className={
                            isActive ? "text-slate-300" : "text-slate-500"
                          }
                        >
                          {trial.year} · {trial.domainLabel}
                        </span>
                        {trial.sampleSize && (
                          <span
                            className={`tabular-nums ${
                              isActive ? "text-slate-300" : "text-slate-500"
                            }`}
                          >
                            n={trial.sampleSizeDisplay}
                          </span>
                        )}
                      </div>

                      <div className="mt-1.5 flex items-baseline justify-between gap-3">
                        <span className="text-base font-bold">{trial.code}</span>
                        <span
                          className={`font-mono tabular-nums text-sm font-semibold whitespace-nowrap ${
                            isActive ? "text-emerald-300" : "text-emerald-700"
                          }`}
                        >
                          {trial.headlineMetric}
                        </span>
                      </div>

                      <p
                        className={`text-xs mt-1 line-clamp-1 ${
                          isActive ? "text-slate-300" : "text-slate-600"
                        }`}
                      >
                        {trial.population}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Right 8 cols: Detailed Trial Viewport */}
              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 lg:p-8 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500">
                      <span>{activeTrial.domainLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>Год: {activeTrial.year}</span>
                      {activeTrial.sampleSize && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            Когорта: {activeTrial.sampleSizeDisplay} пациентов
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="text-2xl lg:text-3xl font-bold text-slate-900 mt-1.5">
                      {activeTrial.code}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">
                      {activeTrial.population}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      player.playOrToggle({
                        trackId: `trial-${activeTrial.id}`,
                        title: `Исследование ${activeTrial.code}`,
                        mode: "single",
                        text: activeTrial.narrationText,
                        voiceName: "Charon",
                      })
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {player.activeTrackId === `trial-${activeTrial.id}` &&
                    player.isLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        Синтез…
                      </>
                    ) : player.activeTrackId === `trial-${activeTrial.id}` &&
                      player.isPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                        Пауза
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Озвучить исследование
                      </>
                    )}
                  </button>
                </div>

                {/* Key Metrics Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                    <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
                      Главный результат
                    </p>
                    <p className="mt-1.5 text-2xl font-mono tabular-nums font-bold text-emerald-700">
                      {activeTrial.headlineMetric}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {activeTrial.headlineLabel}
                    </p>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                    <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
                      Дополнительно
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-slate-900">
                      {activeTrial.secondaryMetric || activeTrial.sampleSizeDisplay}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Конечная точка / статус
                    </p>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                    <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
                      Препарат сравнения
                    </p>
                    <p className="mt-1.5 text-sm font-medium text-slate-900">
                      {activeTrial.comparator}
                    </p>
                  </div>
                </div>

                {/* Summary Narrative & Clinical Nuance */}
                <div className="space-y-4">
                  <p className="text-base text-slate-800 leading-relaxed">
                    {activeTrial.summary}
                  </p>

                  <div className="bg-blue-50/70 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
                    <Check
                      className="w-4 h-4 text-blue-700 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs font-mono uppercase tracking-wider text-blue-800">
                        Клинический контекст
                      </p>
                      <p className="text-sm text-slate-800 leading-relaxed mt-1">
                        {activeTrial.clinicalNuance}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quantitative Bars */}
                <TrialComparisonChart
                  bars={activeTrial.bars}
                  trialCode={activeTrial.code}
                />

                {/* Portal Hypertension Anatomical Schematic when Tripathi & Reiberger selected */}
                {activeTrial.hasPortalVisual && (
                  <figure className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden">
                    <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
                      <div className="md:col-span-5 bg-white">
                        {!portalImgError ? (
                          <img
                            src={PORTAL_IMAGE_PATH}
                            alt="Схема сердечно-сосудистой и портальной печёночной гемодинамики"
                            referrerPolicy="no-referrer"
                            onError={() => setPortalImgError(true)}
                            className="w-full h-full max-h-[240px] object-cover"
                          />
                        ) : (
                          <div className="w-full h-full min-h-[180px] bg-slate-100 flex items-center justify-center p-4 text-xs text-slate-500">
                            Схема портального кровотока (HVPG)
                          </div>
                        )}
                      </div>
                      <div className="md:col-span-7 p-5 flex flex-col justify-center">
                        <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
                          Данные Reiberger · Гемодинамика печени
                        </p>
                        <h4 className="text-base font-bold text-slate-900 mt-1">
                          Снижение печёночного венозного градиента давления (HVPG)
                        </h4>
                        <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                          По данным Reiberger, карведилол снижает печёночный венозный
                          градиент давления сильнее пропранолола благодаря сочетанию
                          неселективной β-блокады и α₁-дилатации внутрипечёночных
                          сосудов.
                        </p>
                      </div>
                    </div>
                  </figure>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Tabular Comparison Matrix */}
        <section
          id="comparison"
          className="py-16 border-t border-slate-200 bg-slate-50/60"
        >
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
                  03. Систематизация данных
                </p>
                <h2 className="text-2xl lg:text-3xl font-bold text-slate-900 mt-1">
                  Сводная матрица исследований
                </h2>
              </div>

              <div
                className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg"
                role="group"
                aria-label="Сортировка таблицы"
              >
                <button
                  type="button"
                  onClick={() => setTableSort("chronological")}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    tableSort === "chronological"
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  По хронологии
                </button>
                <button
                  type="button"
                  onClick={() => setTableSort("cohort")}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    tableSort === "cohort"
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  По размеру выборки
                </button>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-mono uppercase tracking-wider text-slate-500">
                      <th className="py-3.5 px-4 font-medium">Исследование</th>
                      <th className="py-3.5 px-4 font-medium">Год</th>
                      <th className="py-3.5 px-4 font-medium">Нозология</th>
                      <th className="py-3.5 px-4 font-medium text-right">Когорта (n)</th>
                      <th className="py-3.5 px-4 font-medium">Ключевой эффект</th>
                      <th className="py-3.5 px-4 font-medium">Примечание</th>
                      <th className="py-3.5 px-4 font-medium text-right">Аудио</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {sortedTrialsForTable.map((row) => {
                      const isRowPlaying =
                        player.activeTrackId === `trial-${row.id}` &&
                        player.isPlaying;
                      return (
                        <tr
                          key={row.id}
                          className="hover:bg-slate-50/80 transition-colors"
                        >
                          <td className="py-3.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => {
                                setDomainFilter("all");
                                setSelectedTrialId(row.id);
                                document
                                  .getElementById("trials")
                                  ?.scrollIntoView({ behavior: "smooth" });
                              }}
                              className="hover:text-blue-700 hover:underline underline-offset-4 text-left cursor-pointer"
                            >
                              {row.code}
                            </button>
                          </td>
                          <td className="py-3.5 px-4 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                            {row.year}
                          </td>
                          <td className="py-3.5 px-4 text-slate-700">
                            {row.population}
                          </td>
                          <td className="py-3.5 px-4 font-mono tabular-nums text-slate-900 text-right whitespace-nowrap">
                            {row.sampleSize ? row.sampleSizeDisplay : "—"}
                          </td>
                          <td className="py-3.5 px-4 font-mono tabular-nums font-semibold text-emerald-700 whitespace-nowrap">
                            {row.headlineMetric}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-600 max-w-xs">
                            {row.secondaryMetric}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() =>
                                player.playOrToggle({
                                  trackId: `trial-${row.id}`,
                                  title: `Исследование ${row.code}`,
                                  mode: "single",
                                  text: row.narrationText,
                                  voiceName: "Charon",
                                })
                              }
                              aria-label={`Озвучить исследование ${row.code}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-blue-700 bg-slate-100 hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
                            >
                              {isRowPlaying ? (
                                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                              <span>{isRowPlaying ? "Пауза" : "Слушать"}</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Gemini TTS Studio */}
        <TtsStudioSection
          activeTrackId={player.activeTrackId}
          isLoading={player.isLoading}
          isPlaying={player.isPlaying}
          currentTime={player.currentTime}
          duration={player.duration}
          playbackRate={player.playbackRate}
          error={player.error}
          hasAudio={player.hasAudio}
          onPlay={player.playOrToggle}
          onSeek={player.seek}
          onChangeRate={player.changePlaybackRate}
          onDownload={player.downloadActiveWav}
        />
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 py-10 pb-20">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Два десятилетия исследований. Карведилол — доказательства в
              кардиологии и не только.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Справочный клинический обзор: US Carvedilol (1996), COPERNICUS,
              COMET, CAPRICORN, GEMINI, Tripathi, Reiberger.
            </p>
          </div>
          <a
            href="#top"
            className="text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            Наверх ↑
          </a>
        </div>
      </footer>

      <StickyAudioBar
        title={player.activeTitle}
        isLoading={player.isLoading}
        isPlaying={player.isPlaying}
        currentTime={player.currentTime}
        duration={player.duration}
        hasAudio={player.hasAudio}
        onTogglePlayPause={player.togglePlayPause}
        onSeek={player.seek}
        onDownload={player.downloadActiveWav}
        onClose={player.stop}
      />
    </div>
  );
}
