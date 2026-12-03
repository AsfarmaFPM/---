import { Download, Loader2, Pause, Play, X } from "lucide-react";

interface StickyAudioBarProps {
  title: string | null;
  isLoading: boolean;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  hasAudio: boolean;
  onTogglePlayPause: () => void;
  onSeek: (timeSec: number) => void;
  onDownload: () => void;
  onClose: () => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function StickyAudioBar({
  title,
  isLoading,
  isPlaying,
  currentTime,
  duration,
  hasAudio,
  onTogglePlayPause,
  onSeek,
  onDownload,
  onClose,
}: StickyAudioBarProps) {
  if (!title && !isLoading) return null;

  return (
    <div
      className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-sm border-t border-slate-200 shadow-sm"
      role="region"
      aria-label="Аудиоплеер"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onTogglePlayPause}
            disabled={isLoading || !hasAudio}
            aria-label={isPlaying ? "Пауза" : "Воспроизвести"}
            className="w-9 h-9 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : isPlaying ? (
              <Pause className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-900 truncate max-w-[220px] sm:max-w-[340px]">
              {isLoading ? "Синтез речи…" : title}
            </p>
            <p className="text-[11px] font-mono tabular-nums text-slate-500">
              {formatTime(currentTime)} / {formatTime(duration)}
            </p>
          </div>
        </div>

        <div className="hidden md:flex items-center flex-1 max-w-md">
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={Math.min(currentTime, duration || 100)}
            onChange={(e) => onSeek(Number(e.target.value))}
            disabled={!hasAudio}
            aria-label="Перемотка аудио"
            className="w-full accent-blue-700 cursor-pointer"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onDownload}
            disabled={!hasAudio}
            aria-label="Скачать WAV"
            className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть плеер"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
