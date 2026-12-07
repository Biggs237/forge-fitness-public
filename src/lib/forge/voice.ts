import { synthesizeSpeech } from "./grok-tts";

export type VoiceStyle = "coach" | "guide";

type SpeakOptions = {
  style?: VoiceStyle;
  /** Prefer browser only (no network) */
  localOnly?: boolean;
  /** Interrupt current speech (default true) */
  interrupt?: boolean;
};

let currentAudio: HTMLAudioElement | null = null;
let speaking = false;
const cache = new Map<string, string>(); // key -> object URL
let speakChain: Promise<unknown> = Promise.resolve();

function cacheKey(text: string, style: VoiceStyle) {
  return `ara::${style}::${text}`;
}

export function stopVoice() {
  if (typeof window === "undefined") return;
  window.speechSynthesis?.cancel();
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.src = "";
    currentAudio = null;
  }
  speaking = false;
  // Reset chain so new speech can start cleanly
  speakChain = Promise.resolve();
}

function speakBrowser(text: string, style: VoiceStyle): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      resolve();
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = style === "guide" ? 0.88 : 1.0;
    u.pitch = style === "guide" ? 0.95 : 1.0;
    u.volume = 1;
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find(
        (v) =>
          /en(-|_)US/i.test(v.lang) &&
          /natural|premium|enhanced|neural/i.test(v.name),
      ) ||
      voices.find((v) => /en(-|_)GB/i.test(v.lang)) ||
      voices.find((v) => /^en/i.test(v.lang));
    if (preferred) u.voice = preferred;
    u.onend = () => {
      speaking = false;
      resolve();
    };
    u.onerror = () => {
      speaking = false;
      resolve();
    };
    speaking = true;
    window.speechSynthesis.speak(u);
  });
}

async function playUrl(url: string): Promise<void> {
  return new Promise((resolve) => {
    const audio = new Audio(url);
    currentAudio = audio;
    speaking = true;
    audio.onended = () => {
      speaking = false;
      currentAudio = null;
      resolve();
    };
    audio.onerror = () => {
      speaking = false;
      currentAudio = null;
      resolve();
    };
    void audio.play().catch(() => {
      speaking = false;
      currentAudio = null;
      resolve();
    });
  });
}

/**
 * Prefetch Ara (Grok TTS) audio into cache without playing.
 * No-ops if API unavailable.
 */
export async function prefetchSpeech(
  text: string,
  style: VoiceStyle = "guide",
): Promise<void> {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return;
  const key = cacheKey(cleaned, style);
  if (cache.has(key)) return;
  try {
    const result = await synthesizeSpeech({
      data: { text: cleaned, style },
    });
    if (!result.ok) return;
    const binary = atob(result.audioBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const blob = new Blob([bytes], { type: result.contentType });
    cache.set(key, URL.createObjectURL(blob));
  } catch {
    // ignore prefetch failures
  }
}

/**
 * Speak text with Ara via Grok TTS when available, else browser speech.
 */
export async function speak(
  text: string,
  options: SpeakOptions = {},
): Promise<"grok" | "browser" | "silent"> {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return "silent";
  const style = options.style ?? "coach";

  if (options.interrupt !== false) stopVoice();

  const run = async (): Promise<"grok" | "browser" | "silent"> => {
    if (options.localOnly) {
      await speakBrowser(cleaned, style);
      return "browser";
    }

    const key = cacheKey(cleaned, style);
    const cachedUrl = cache.get(key);
    if (cachedUrl) {
      await playUrl(cachedUrl);
      return "grok";
    }

    try {
      const result = await synthesizeSpeech({
        data: { text: cleaned, style },
      });
      if (result.ok) {
        const binary = atob(result.audioBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        const blob = new Blob([bytes], { type: result.contentType });
        const url = URL.createObjectURL(blob);
        cache.set(key, url);
        await playUrl(url);
        return "grok";
      }
    } catch {
      // fall through
    }

    await speakBrowser(cleaned, style);
    return "browser";
  };

  // Serialize optional non-interrupt speech; interrupt path already cleared chain
  const job = run();
  speakChain = job.catch(() => undefined);
  return job;
}

/** Speak a sequence of lines with Ara (guide), waiting between each. */
export async function speakGuidedSequence(
  lines: string[],
  options: { style?: VoiceStyle; onLine?: (line: string, index: number) => void } = {},
): Promise<void> {
  const style = options.style ?? "guide";
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    options.onLine?.(line, i);
    // Prefetch next while speaking current
    const next = lines[i + 1];
    if (next) void prefetchSpeech(next, style);
    await speak(line, { style, interrupt: true });
  }
}

export function isSpeaking() {
  return speaking;
}

/** Workout cue helpers */
export function cueRest(seconds: number) {
  return `Rest. ${seconds} seconds.`;
}

export function cueSetDone(setNumber: number, total: number) {
  if (setNumber >= total) return "Exercise complete.";
  return `Set ${setNumber} done.`;
}

export function cueNextExercise(name: string) {
  return `Next exercise. ${name}.`;
}

export function cueStartExercise(name: string, notes?: string) {
  if (notes) return `${name}. ${notes}`;
  return name;
}
