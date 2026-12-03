import { useCallback, useEffect, useRef, useState } from "react";

export interface DialogueTurn {
  speaker: string;
  voiceName: "Charon" | "Kore" | "Fenrir" | "Zephyr" | "Puck";
  style: string;
  text: string;
}

export interface PlayTtsOptions {
  trackId: string;
  title: string;
  mode?: "single" | "dialogue";
  text?: string;
  voiceName?: "Charon" | "Kore" | "Fenrir" | "Zephyr" | "Puck";
  style?: string;
  dialogueLines?: DialogueTurn[];
}

function base64ToWavBlob(base64: string): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  // Unary Gemini TTS output already contains a complete 44-byte RIFF WAV header
  return new Blob([bytes], { type: "audio/wav" });
}

export function useGeminiTtsPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlCacheRef = useRef<Map<string, { url: string; blob: Blob }>>(new Map());

  const [activeTrackId, setActiveTrackId] = useState<string | null>(null);
  const [activeTitle, setActiveTitle] = useState<string | null>(null);
  const [activeModel, setActiveModel] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [activeBlob, setActiveBlob] = useState<Blob | null>(null);

  const ensureAudioElement = useCallback(() => {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.preload = "auto";
      audio.addEventListener("timeupdate", () => {
        setCurrentTime(audio.currentTime || 0);
      });
      audio.addEventListener("loadedmetadata", () => {
        setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
      });
      audio.addEventListener("durationchange", () => {
        setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
      });
      audio.addEventListener("ended", () => {
        setIsPlaying(false);
      });
      audio.addEventListener("pause", () => {
        setIsPlaying(false);
      });
      audio.addEventListener("play", () => {
        setIsPlaying(true);
      });
      audio.addEventListener("error", () => {
        setIsPlaying(false);
        setError("Не удалось воспроизвести аудиофайл WAV.");
      });
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  useEffect(() => {
    const cache = urlCacheRef.current;
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
      for (const entry of cache.values()) {
        URL.revokeObjectURL(entry.url);
      }
      cache.clear();
    };
  }, []);

  const playOrToggle = useCallback(
    async (options: PlayTtsOptions) => {
      const audio = ensureAudioElement();
      setError(null);

      const cacheKey = JSON.stringify({
        mode: options.mode ?? "single",
        text: options.text ?? "",
        voiceName: options.voiceName ?? "Charon",
        style: options.style ?? "",
        dialogueLines: options.dialogueLines ?? [],
      });

      // Toggle pause/play if exact same synthesis request is already loaded
      if (activeTrackId === options.trackId && urlCacheRef.current.has(cacheKey) && audio.src) {
        const cachedEntry = urlCacheRef.current.get(cacheKey);
        if (cachedEntry && audio.src === cachedEntry.url) {
          if (audio.paused) {
            if (audio.ended || (duration > 0 && audio.currentTime >= duration - 0.1)) {
              audio.currentTime = 0;
            }
            audio.playbackRate = playbackRate;
            await audio.play();
          } else {
            audio.pause();
          }
          return;
        }
      }

      // Pause any current playback before fetching/switching
      audio.pause();
      setActiveTrackId(options.trackId);
      setActiveTitle(options.title);

      const existing = urlCacheRef.current.get(cacheKey);
      if (existing) {
        setActiveBlob(existing.blob);
        audio.src = existing.url;
        audio.playbackRate = playbackRate;
        setCurrentTime(0);
        await audio.play();
        return;
      }

      setIsLoading(true);
      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: options.mode ?? "single",
            text: options.text,
            voiceName: options.voiceName ?? "Charon",
            style: options.style,
            dialogueLines: options.dialogueLines,
          }),
        });

        const data = (await res.json()) as {
          audioBase64?: string;
          model?: string;
          error?: string;
        };

        if (!res.ok || !data.audioBase64) {
          throw new Error(data.error || "Ошибка синтеза речи.");
        }

        const blob = base64ToWavBlob(data.audioBase64);
        const url = URL.createObjectURL(blob);
        urlCacheRef.current.set(cacheKey, { url, blob });

        setActiveBlob(blob);
        setActiveModel(data.model || "gemini-3.8-flash-lite-tts");
        audio.src = url;
        audio.playbackRate = playbackRate;
        setCurrentTime(0);
        await audio.play();
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Не удалось озвучить текст.";
        setError(message);
        setIsPlaying(false);
      } finally {
        setIsLoading(false);
      }
    },
    [activeTrackId, duration, ensureAudioElement, playbackRate]
  );

  const togglePlayPause = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !audio.src) return;
    if (audio.paused) {
      if (audio.ended) audio.currentTime = 0;
      audio.playbackRate = playbackRate;
      await audio.play();
    } else {
      audio.pause();
    }
  }, [playbackRate]);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIsPlaying(false);
    setActiveTrackId(null);
    setActiveTitle(null);
    setCurrentTime(0);
    setDuration(0);
  }, []);

  const seek = useCallback((timeSec: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(timeSec)) return;
    audio.currentTime = Math.max(0, Math.min(timeSec, audio.duration || 0));
    setCurrentTime(audio.currentTime);
  }, []);

  const changePlaybackRate = useCallback((rate: number) => {
    setPlaybackRate(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, []);

  const downloadActiveWav = useCallback(() => {
    if (!activeBlob) return;
    const url = URL.createObjectURL(activeBlob);
    const a = document.createElement("a");
    a.href = url;
    const safeName = (activeTitle || "carvedilol-narration")
      .toLowerCase()
      .replace(/[^a-zа-я0-9_-]+/gi, "-")
      .slice(0, 48);
    a.download = `${safeName}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [activeBlob, activeTitle]);

  return {
    activeTrackId,
    activeTitle,
    activeModel,
    isLoading,
    isPlaying,
    currentTime,
    duration,
    playbackRate,
    error,
    hasAudio: Boolean(activeBlob),
    playOrToggle,
    togglePlayPause,
    stop,
    seek,
    changePlaybackRate,
    downloadActiveWav,
  };
}
