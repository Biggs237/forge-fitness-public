type SoundKind = "click" | "start" | "success";

let ctx: AudioContext | null = null;
let unlocked = false;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

/** Call from first user gesture if needed; safe to call often. */
export function unlockAudio() {
  const c = getCtx();
  if (!c) return;
  if (c.state === "suspended") {
    void c.resume();
  }
  unlocked = true;
}

function tone(
  c: AudioContext,
  {
    freq,
    start,
    dur,
    type = "sine",
    gain = 0.08,
    freqEnd,
  }: {
    freq: number;
    start: number;
    dur: number;
    type?: OscillatorType;
    gain?: number;
    freqEnd?: number;
  },
) {
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (freqEnd != null) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, freqEnd),
      start + dur,
    );
  }
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(gain, start + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

function playClick(c: AudioContext) {
  const t = c.currentTime;
  // Soft UI tick
  tone(c, { freq: 880, start: t, dur: 0.04, type: "triangle", gain: 0.045 });
  tone(c, { freq: 1320, start: t, dur: 0.03, type: "sine", gain: 0.025 });
}

function playStart(c: AudioContext) {
  const t = c.currentTime;
  // Assertive two-step "go" cue
  tone(c, {
    freq: 220,
    start: t,
    dur: 0.09,
    type: "square",
    gain: 0.04,
    freqEnd: 280,
  });
  tone(c, {
    freq: 440,
    start: t + 0.07,
    dur: 0.14,
    type: "triangle",
    gain: 0.07,
    freqEnd: 660,
  });
  tone(c, {
    freq: 880,
    start: t + 0.16,
    dur: 0.12,
    type: "sine",
    gain: 0.05,
  });
}

function playSuccess(c: AudioContext) {
  const t = c.currentTime;
  // Short celebratory arpeggio
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
  notes.forEach((freq, i) => {
    tone(c, {
      freq,
      start: t + i * 0.08,
      dur: 0.18,
      type: i === notes.length - 1 ? "triangle" : "sine",
      gain: 0.055 + i * 0.008,
    });
  });
  // Soft shimmer on top
  tone(c, {
    freq: 1568,
    start: t + 0.28,
    dur: 0.25,
    type: "sine",
    gain: 0.03,
    freqEnd: 2093,
  });
}

export function playSound(kind: SoundKind = "click") {
  try {
    const c = getCtx();
    if (!c) return;
    if (c.state === "suspended") {
      void c.resume().then(() => {
        unlocked = true;
        playSound(kind);
      });
      return;
    }
    unlocked = true;
    if (kind === "start") playStart(c);
    else if (kind === "success") playSuccess(c);
    else playClick(c);
  } catch {
    // Audio optional — never block UI
  }
}

export type { SoundKind };
