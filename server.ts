import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_VOICES = new Set(["Puck", "Charon", "Kore", "Fenrir", "Zephyr"]);

// Dedicated TTS client at module scope using v1beta as required for speechMetadata/speechConfig
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

interface DialogueLine {
  speaker: string;
  voiceName: string;
  style: string;
  text: string;
}

interface TtsRequestBody {
  text?: string;
  mode?: "single" | "dialogue";
  voiceName?: string;
  style?: string;
  dialogueLines?: DialogueLine[];
}

interface CachedAudio {
  audioBase64: string;
  mimeType: string;
  model: string;
}

const audioCache = new Map<string, CachedAudio>();
const MAX_CACHE_ITEMS = 40;

function setCache(key: string, value: CachedAudio): void {
  if (audioCache.size >= MAX_CACHE_ITEMS) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey) {
      audioCache.delete(oldestKey);
    }
  }
  audioCache.set(key, value);
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post("/api/tts", async (req: Request, res: Response) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: "Серверный ключ GEMINI_API_KEY не настроен.",
      });
      return;
    }

    const body = (req.body || {}) as TtsRequestBody;
    const mode = body.mode === "dialogue" ? "dialogue" : "single";

    try {
      if (mode === "dialogue") {
        const lines = Array.isArray(body.dialogueLines) ? body.dialogueLines : [];
        if (lines.length < 2) {
          res.status(400).json({
            error: "Для режима диалога требуется как минимум две реплики двух спикеров.",
          });
          return;
        }

        const speakerConfigsMap = new Map<string, string>();
        for (const line of lines) {
          const speakerName = String(line.speaker || "").trim();
          const voice = ALLOWED_VOICES.has(line.voiceName) ? line.voiceName : "Charon";
          if (speakerName && !speakerConfigsMap.has(speakerName)) {
            speakerConfigsMap.set(speakerName, voice);
          }
        }

        if (speakerConfigsMap.size !== 2) {
          res.status(400).json({
            error: "Диалог должен содержать ровно двух уникальных спикеров.",
          });
          return;
        }

        const cacheKey = JSON.stringify({ mode, lines });
        const cached = audioCache.get(cacheKey);
        if (cached) {
          res.json({ ...cached, cached: true });
          return;
        }

        const parts = lines.map((line) => ({
          text: `${String(line.speaker).trim()}: ${String(line.text || "").trim()}`,
          speechMetadata: {
            speaker: String(line.speaker).trim(),
            style: String(line.style || "Calm, authoritative Russian medical podcast dialogue").trim(),
          },
        }));

        const speakerVoiceConfigs = Array.from(speakerConfigsMap.entries()).map(
          ([speaker, voiceName]) => ({
            speaker,
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          })
        );

        const response = await ttsAi.models.generateContent({
          model: "gemini-3.8-flash-tts",
          contents: [
            {
              role: "user",
              parts,
            },
          ],
          config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              multiSpeakerVoiceConfig: {
                speakerVoiceConfigs,
              },
            },
          },
        });

        const base64Audio =
          response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

        if (!base64Audio) {
          res.status(502).json({
            error: "Не удалось получить аудиоданные от модели синтеза речи.",
          });
          return;
        }

        const result: CachedAudio = {
          audioBase64: base64Audio,
          mimeType: "audio/wav",
          model: "gemini-3.8-flash-tts",
        };
        setCache(cacheKey, result);
        res.json({ ...result, cached: false });
        return;
      }

      // Single-speaker mode
      const text = String(body.text || "").trim();
      if (!text) {
        res.status(400).json({ error: "Введите текст для озвучивания." });
        return;
      }
      if (text.length > 5000) {
        res.status(400).json({
          error: "Текст превышает допустимый лимит 5000 символов за один запрос.",
        });
        return;
      }

      const voiceName =
        body.voiceName && ALLOWED_VOICES.has(body.voiceName)
          ? body.voiceName
          : "Charon";
      const style = String(
        body.style ||
          "Clear, measured Russian clinical professor narrating medical evidence with accurate terminology"
      ).trim();

      const cacheKey = JSON.stringify({ mode: "single", text, voiceName, style });
      const cached = audioCache.get(cacheKey);
      if (cached) {
        res.json({ ...cached, cached: true });
        return;
      }

      const response = await ttsAi.models.generateContent({
        model: "gemini-3.8-flash-lite-tts",
        contents: [
          {
            role: "user",
            parts: [
              {
                text,
                speechMetadata: {
                  style,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.status(502).json({
          error: "Модель не вернула аудиопоток WAV.",
        });
        return;
      }

      const result: CachedAudio = {
        audioBase64: base64Audio,
        mimeType: "audio/wav",
        model: "gemini-3.8-flash-lite-tts",
      };
      setCache(cacheKey, result);
      res.json({ ...result, cached: false });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status = typeof errorObj?.status === "number" ? errorObj.status : 500;
      const message = errorObj?.message || "Ошибка при обращении к сервису синтеза речи.";
      console.error("TTS generation error:", message);
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: message,
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
