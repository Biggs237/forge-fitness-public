import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createServerFn } from "@tanstack/react-start";

export type TtsInput = {
  text: string;
  /** Calm coach for mind; firmer for train */
  style?: "coach" | "guide";
};

export type TtsResult =
  | {
      ok: true;
      source: "grok";
      contentType: string;
      audioBase64: string;
    }
  | { ok: false; error: string; fallback: true };

/** Grok Voice — Ara for all workout cues and guided meditations */
const VOICE_ID = "ara";

function speedForStyle(style: "coach" | "guide") {
  return style === "guide" ? 0.9 : 1.0;
}

/** Resolve xAI key from process env or local secrets file (server only). */
function resolveApiKey(): string | undefined {
  if (process.env.XAI_API_KEY?.trim()) {
    return process.env.XAI_API_KEY.trim();
  }
  // Dev / sandbox: load from .env.local without requiring a full restart dance
  try {
    const candidates = [
      resolve(process.cwd(), ".env.local"),
      resolve("/workspace/.env.local"),
    ];
    for (const file of candidates) {
      if (!existsSync(file)) continue;
      const raw = readFileSync(file, "utf8");
      for (const line of raw.split("\n")) {
        const m = line.match(/^\s*XAI_API_KEY\s*=\s*(.+)\s*$/);
        if (m?.[1]) {
          const v = m[1].trim().replace(/^["']|["']$/g, "");
          if (v) {
            process.env.XAI_API_KEY = v;
            return v;
          }
        }
      }
    }
  } catch {
    // ignore filesystem errors
  }
  return undefined;
}

/**
 * Grok Text-to-Speech (same stack as Grok Voice).
 * Returns base64 audio, or signals client to use browser speech fallback.
 */
export const synthesizeSpeech = createServerFn({ method: "POST" })
  .validator((input: TtsInput) => input)
  .handler(async ({ data }): Promise<TtsResult> => {
    const apiKey = resolveApiKey();
    const style = data.style ?? "coach";
    const text = (data.text ?? "").trim().slice(0, 2000);
    if (!text) {
      return { ok: false, error: "Empty text", fallback: true };
    }

    if (!apiKey) {
      return {
        ok: false,
        error: "Grok Voice not configured in this environment",
        fallback: true,
      };
    }

    try {
      const res = await fetch("https://api.x.ai/v1/tts", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
          voice_id: VOICE_ID,
          language: "en",
          speed: speedForStyle(style),
          text_normalization: true,
          output_format: {
            codec: "mp3",
            sample_rate: 24000,
            bit_rate: 128000,
          },
        }),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        return {
          ok: false,
          error: `TTS ${res.status}: ${errText.slice(0, 120)}`,
          fallback: true,
        };
      }

      const buf = Buffer.from(await res.arrayBuffer());
      return {
        ok: true,
        source: "grok",
        contentType: res.headers.get("content-type") || "audio/mpeg",
        audioBase64: buf.toString("base64"),
      };
    } catch (e) {
      return {
        ok: false,
        error: e instanceof Error ? e.message : "TTS failed",
        fallback: true,
      };
    }
  });
