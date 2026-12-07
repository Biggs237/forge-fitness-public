import type { MeditationDef } from "./types";

const ARA = "Ara";

export const MEDITATIONS: MeditationDef[] = [
  {
    id: "breath_1",
    title: "One-minute reset",
    subtitle: "Ara guides box breathing for a quick clear",
    minutes: 1,
    guide: ARA,
    intro:
      "Hi, I'm Ara. Let's take one minute together. Sit tall, and we'll reset with the breath.",
    outro: "Well done. That minute is yours. Carry this calm into whatever comes next.",
    script: [
      "Soften your jaw. Let the shoulders drop away from your ears.",
      "Inhale gently for four… hold for four… exhale for four… hold for four.",
      "Again. In for four… hold… out for four… hold. Smooth and unforced.",
      "If the mind wanders, that's fine. Come back to the count with me.",
      "One last cycle. Long, easy exhale. And release.",
    ],
  },
  {
    id: "breath_3",
    title: "Steady breath",
    subtitle: "Three minutes of calm focus with Ara",
    minutes: 3,
    guide: ARA,
    intro:
      "I'm Ara. For the next three minutes, nothing to fix — just you and the breath.",
    outro: "Three minutes complete. Open your eyes when you're ready. You're steadier than when you began.",
    script: [
      "Close your eyes, or soften your gaze a few feet ahead.",
      "Feel the weight of your body fully supported — seat, feet, hands.",
      "Breathe in through the nose… and out through the mouth. Easy pace.",
      "Notice the cool air in… warmer air out. Stay with that sensation.",
      "When thoughts show up, label them gently: thinking… then return to the breath.",
      "Lengthen the exhale just a little longer than the inhale.",
      "Body quiet. Mind spacious. Rest here for a few breaths.",
      "Begin to deepen the breath. Feel the room again around you.",
    ],
  },
  {
    id: "post_workout",
    title: "Post-workout cool-down",
    subtitle: "Ara helps you downshift after training",
    minutes: 5,
    guide: ARA,
    intro:
      "I'm Ara. You finished the work. Now let's help your body shift into recovery.",
    outro: "Cool-down complete. Hydrate, eat if you need to, and let recovery do its job.",
    script: [
      "You showed up. Let the effort go now — there's nothing left to prove.",
      "Scan from forehead to jaw… soften. Shoulders melt down the back.",
      "Feel your heartbeat. No need to change it — just notice it gradually slow.",
      "Breathe into any area that still feels charged. In… and easy out.",
      "Arms and hands heavy. Legs and feet heavy. Supported fully.",
      "Thank your body for the sets you logged today — strength is built in recovery too.",
      "Choose one recovery intention: water, protein, sleep, or quiet rest.",
      "Deepen the breath. Wiggle fingers and toes. Return slowly, calm intact.",
    ],
  },
  {
    id: "focus_5",
    title: "Pre-session focus",
    subtitle: "Ara primes attention before you train",
    minutes: 5,
    guide: ARA,
    intro:
      "I'm Ara. Before you train, we'll sharpen focus — five minutes to show up clear.",
    outro: "You're primed. Open your eyes, take one strong breath, and go train with purpose.",
    script: [
      "Sit or stand tall. Plant your feet. Feel the ground under you.",
      "Three strong breaths with me — sharp in… full out. Again. One more.",
      "Picture the first lift of your session. Clean setup. Clean lockout.",
      "Drop the scoreboard for a moment. Process over ego. Quality over noise.",
      "Choose one cue for today: brace, tempo, or depth. Hold it lightly.",
      "Feel readiness in the body — not rush, not drag. Steady heat.",
      "If doubt appears, note it and return to your cue.",
      "Deepen the breath. Eyes open when ready. You're prepared to train.",
    ],
  },
  {
    id: "deep_10",
    title: "Deep recovery",
    subtitle: "Ten minutes of stillness, guided by Ara",
    minutes: 10,
    guide: ARA,
    intro:
      "I'm Ara. This is ten minutes of deep recovery. Get comfortable — nothing to achieve.",
    outro: "Deep recovery complete. Rejoin the room gently. Your nervous system thanks you.",
    script: [
      "Find a position you can stay in. Soften the eyes. Unclench the hands.",
      "Follow the natural rhythm of your breath — no forcing, no counting yet.",
      "On each exhale, settle a little deeper into the seat or the floor.",
      "Sounds arrive and leave. Let them pass like weather.",
      "If restlessness appears, greet it without fighting. Space around the feeling.",
      "Body heavy. Mind open. Breath as a quiet anchor.",
      "Scan slowly: head… neck… chest… belly… legs… feet. Soften what you can.",
      "Return to the breath anytime you drift. That's the practice — returning.",
      "Rest in open awareness for a few breaths. Whole body. Whole room.",
      "In these last moments, deepen the breath slightly.",
      "Wiggle fingers and toes. When you're ready, open your eyes slowly.",
    ],
  },
  {
    id: "mindful_20",
    title: "Long mindfulness",
    subtitle: "Twenty minutes of open awareness with Ara",
    minutes: 20,
    guide: ARA,
    intro:
      "I'm Ara. We'll sit together for twenty minutes of mindfulness. Arrive fully — no rush.",
    outro: "Twenty minutes complete. Take one calm breath with you into the rest of your day.",
    script: [
      "Settle into a steady seat. Spine long, shoulders soft, face relaxed.",
      "Close your eyes or lower your gaze. Take three slow breaths to arrive.",
      "Feel contact points: seat, feet, hands. Let the body be held.",
      "You don't have to hold yourself up. Support is already here.",
      "Bring attention to the breath wherever it's easiest — nose, chest, or belly.",
      "No need to change the breath. Simply observe the rising and falling.",
      "When thoughts pull you away, notice kindly, then return to the next inhale.",
      "You can label lightly if it helps: thinking… planning… remembering… then breath.",
      "Expand awareness to include sound. Waves of noise, no need to follow them.",
      "Scan the body from head to toe, curious, without fixing anything.",
      "If you find tightness, breathe toward it — soft, not forcing.",
      "Rest for a while in open awareness. Whole body. Whole moment.",
      "If the mind is busy, that's okay. Presence is returning, not perfection.",
      "Come home to the breath again as your base.",
      "Notice any shift in mood or energy since you began — even a small one.",
      "In these later minutes, sit with simple stillness. Nothing to add.",
      "Deepen the breath. Feel the room. Wiggle fingers and toes.",
      "When you're ready, open your eyes. Carry one calm breath forward.",
    ],
  },
];

export function getMeditation(id: string) {
  return MEDITATIONS.find((m) => m.id === id);
}
