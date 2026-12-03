import { useState } from "react";
import { Download, Loader2, Pause, Play, Volume2 } from "lucide-react";
import {
  AUDIO_CHAPTERS,
  DIALOGUE_LINES_PRESET,
  TTS_VOICES,
  type TtsVoiceOption,
} from "../data/carvedilolData";
import type { DialogueTurn, PlayTtsOptions } from "../hooks/useGeminiTtsPlayer";

interface TtsStudioSectionProps {
  activeTrackId: string | null;
  isLoading: boolean;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  error: string | null;
  hasAudio: boolean;
  onPlay: (options: PlayTtsOptions) => void;
  onSeek: (timeSec: number) => void;
  onChangeRate: (rate: number) => void;
  onDownload: () => void;
}

const STYLE_PRESETS = [
  {
    id: "professor",
    label: "Академический лектор",
    prompt:
      "Clear, authoritative Russian professor of cardiology explaining clinical evidence calmly and precisely",
  },
  {
    id: "narrator",
    label: "Научный диктор",
    prompt:
      "Warm, articulate Russian medical documentary narrator with crisp diction and natural pauses",
  },
  {
    id: "briefing",
    label: "Клинический брифинг",
    prompt:
      "Confident, concise Russian clinical briefing voice for physicians, emphasizing key trial numbers",
  },
];

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function TtsStudioSection({
  activeTrackId,
  isLoading,
  isPlaying,
  currentTime,
  duration,
  playbackRate,
  error,
  hasAudio,
  onPlay,
  onSeek,
  onChangeRate,
  onDownload,
}: TtsStudioSectionProps) {
  const [mode, setMode] = useState<"single" | "dialogue">("single");
  const [selectedChapterId, setSelectedChapterId] = useState<string>("full");
  const [customText, setCustomText] = useState<string>(AUDIO_CHAPTERS[0].text);
  const [voiceName, setVoiceName] = useState<TtsVoiceOption["id"]>("Charon");
  const [styleId, setStyleId] = useState<string>("professor");

  const [line1Text, setLine1Text] = useState<string>(DIALOGUE_LINES_PRESET[0].text);
  const [line2Text, setLine2Text] = useState<string>(DIALOGUE_LINES_PRESET[1].text);
  const [speaker1Voice, setSpeaker1Voice] = useState<TtsVoiceOption["id"]>("Kore");
  const [speaker2Voice, setSpeaker2Voice] = useState<TtsVoiceOption["id"]>("Charon");

  const studioTrackId = mode === "single" ? `studio-${selectedChapterId}` : "studio-dialogue";
  const isThisPlaying = activeTrackId === studioTrackId && isPlaying;
  const isThisLoading = activeTrackId === studioTrackId && isLoading;

  const handleSelectChapter = (chapterId: string) => {
    setSelectedChapterId(chapterId);
    const found = AUDIO_CHAPTERS.find((c) => c.id === chapterId);
    if (found) {
      setCustomText(found.text);
    }
  };

  const handleSynthesize = () => {
    if (mode === "single") {
      const stylePrompt =
        STYLE_PRESETS.find((s) => s.id === styleId)?.prompt ?? STYLE_PRESETS[0].prompt;
      const chapter = AUDIO_CHAPTERS.find((c) => c.id === selectedChapterId);
      onPlay({
        trackId: studioTrackId,
        title: chapter ? chapter.title : "Пользовательский фрагмент",
        mode: "single",
        text: customText,
        voiceName,
        style: stylePrompt,
      });
    } else {
      const dialogueLines: DialogueTurn[] = [
        {
          speaker: "Ведущий",
          voiceName: speaker1Voice,
          style: "Clear, engaged Russian medical conference moderator",
          text: line1Text,
        },
        {
          speaker: "Кардиолог",
          voiceName: speaker2Voice,
          style: "Authoritative, calm Russian professor of cardiology",
          text: line2Text,
        },
      ];
      onPlay({
        trackId: "studio-dialogue",
        title: "Научный диалог · Ведущий и Кардиолог",
        mode: "dialogue",
        dialogueLines,
      });
    }
  };

  return (
    <section
      id="audio-studio"
      className="py-16 border-t border-slate-200 bg-white"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
              Студия синтеза речи
            </p>
            <h2 className="text-2xl lg:text-3xl font-bold text-slate-900 mt-1 text-balance">
              Аудио-озвучка клинического обзора
            </h2>
            <p className="text-slate-600 mt-2 text-base leading-relaxed">
              Прослушайте полную монографию, выберите конкретный раздел или сгенерируйте
              двухголосый разбор исследований с выбором диктора и темпа воспроизведения.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg"
            role="tablist"
            aria-label="Режим озвучки"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "single"}
              onClick={() => setMode("single")}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === "single"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Один диктор
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "dialogue"}
              onClick={() => setMode("dialogue")}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === "dialogue"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Научный диалог (2 голоса)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left column: Chapters & voice parameters */}
          <div className="lg:col-span-5 space-y-6">
            {mode === "single" ? (
              <>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                  <h3 className="text-sm font-semibold text-slate-900 mb-3">
                    Готовые фрагменты монографии
                  </h3>
                  <div className="space-y-1.5">
                    {AUDIO_CHAPTERS.map((chapter) => {
                      const isSelected = selectedChapterId === chapter.id;
                      const isRowPlaying =
                        activeTrackId === `studio-${chapter.id}` && isPlaying;
                      return (
                        <button
                          key={chapter.id}
                          type="button"
                          onClick={() => handleSelectChapter(chapter.id)}
                          className={`w-full text-left px-3.5 py-2.5 rounded-lg border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                            isSelected
                              ? "bg-white border-blue-700 text-slate-900"
                              : "bg-transparent border-transparent hover:bg-white hover:border-slate-200 text-slate-700"
                          }`}
                        >
                          <span className="text-sm font-medium truncate">
                            {chapter.title}
                          </span>
                          <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
                            {isRowPlaying ? "Играет" : chapter.durationHint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                  <div>
                    <label
                      htmlFor="voice-select"
                      className="block text-xs font-mono uppercase tracking-wider text-slate-500 mb-2"
                    >
                      Голос диктора
                    </label>
                    <select
                      id="voice-select"
                      value={voiceName}
                      onChange={(e) =>
                        setVoiceName(e.target.value as TtsVoiceOption["id"])
                      }
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                    >
                      {TTS_VOICES.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.label} — {v.character}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <span className="block text-xs font-mono uppercase tracking-wider text-slate-500 mb-2">
                      Интонационный стиль
                    </span>
                    <div className="grid grid-cols-1 gap-1.5">
                      {STYLE_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setStyleId(preset.id)}
                          className={`px-3 py-2 text-left text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                            styleId === preset.id
                              ? "bg-blue-50 border-blue-700 text-blue-900"
                              : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-semibold text-slate-900">
                  Настройка голосов диалога
                </h3>
                <div>
                  <label
                    htmlFor="speaker1-voice"
                    className="block text-xs font-mono uppercase tracking-wider text-slate-500 mb-1.5"
                  >
                    Спикер 1 · Ведущий
                  </label>
                  <select
                    id="speaker1-voice"
                    value={speaker1Voice}
                    onChange={(e) =>
                      setSpeaker1Voice(e.target.value as TtsVoiceOption["id"])
                    }
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                  >
                    {TTS_VOICES.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label} — {v.character}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="speaker2-voice"
                    className="block text-xs font-mono uppercase tracking-wider text-slate-500 mb-1.5"
                  >
                    Спикер 2 · Кардиолог
                  </label>
                  <select
                    id="speaker2-voice"
                    value={speaker2Voice}
                    onChange={(e) =>
                      setSpeaker2Voice(e.target.value as TtsVoiceOption["id"])
                    }
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                  >
                    {TTS_VOICES.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label} — {v.character}
                      </option>
                    ))}
                  </select>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-200">
                  Двухголосый синтез генерирует единый аудиопоток WAV с естественными
                  паузами и сменой интонаций между ведущим и экспертом.
                </p>
              </div>
            )}
          </div>

          {/* Right column: Script editor & WAV player */}
          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-5">
            {mode === "single" ? (
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label
                    htmlFor="tts-script-textarea"
                    className="text-xs font-mono uppercase tracking-wider text-slate-500"
                  >
                    Текст для озвучивания (редактируемый)
                  </label>
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    {customText.length} / 5000 симв.
                  </span>
                </div>
                <textarea
                  id="tts-script-textarea"
                  rows={10}
                  maxLength={5000}
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg p-4 text-sm text-slate-900 leading-relaxed focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 resize-y"
                />
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="dialogue-line-1"
                    className="block text-xs font-mono uppercase tracking-wider text-slate-500 mb-1.5"
                  >
                    Реплика 1 · Ведущий
                  </label>
                  <textarea
                    id="dialogue-line-1"
                    rows={3}
                    value={line1Text}
                    onChange={(e) => setLine1Text(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-3.5 text-sm text-slate-900 leading-relaxed focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                  />
                </div>
                <div>
                  <label
                    htmlFor="dialogue-line-2"
                    className="block text-xs font-mono uppercase tracking-wider text-slate-500 mb-1.5"
                  >
                    Реплика 2 · Кардиолог
                  </label>
                  <textarea
                    id="dialogue-line-2"
                    rows={5}
                    value={line2Text}
                    onChange={(e) => setLine2Text(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-3.5 text-sm text-slate-900 leading-relaxed focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                  />
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="bg-rose-50 border border-rose-200 text-rose-800 rounded-lg px-4 py-3 text-sm"
              >
                {error}
              </div>
            )}

            {/* Playback & action bar */}
            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleSynthesize}
                  disabled={isThisLoading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isThisLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      Генерация аудио...
                    </>
                  ) : isThisPlaying ? (
                    <>
                      <Pause className="w-4 h-4" aria-hidden="true" />
                      Пауза
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" aria-hidden="true" />
                      Озвучить фрагмент
                    </>
                  )}
                </button>

                <div className="flex items-center gap-2">
                  <div
                    className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-lg"
                    role="group"
                    aria-label="Скорость речи"
                  >
                    {[0.85, 1, 1.15, 1.25].map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => onChangeRate(rate)}
                        className={`px-2 py-1 text-xs font-mono tabular-nums rounded transition-colors cursor-pointer ${
                          playbackRate === rate
                            ? "bg-white text-slate-900 font-semibold shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {rate}x
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={onDownload}
                    disabled={!hasAudio}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    Скачать WAV
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Volume2 className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  step={0.1}
                  value={Math.min(currentTime, duration || 100)}
                  onChange={(e) => onSeek(Number(e.target.value))}
                  disabled={!hasAudio}
                  aria-label="Позиция воспроизведения"
                  className="w-full accent-blue-700 cursor-pointer disabled:opacity-40"
                />
                <span className="text-xs font-mono tabular-nums text-slate-600 whitespace-nowrap shrink-0">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
