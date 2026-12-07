/**
 * YouTube video IDs for form demos (public educational clips).
 * Fallback by movement pattern when an exercise has no specific clip.
 */
const BY_EXERCISE: Record<string, string> = {
  // Bodyweight
  bw_pushup: "IODxDxX7oi4",
  bw_incline_pushup: "cfns5rVtmZM",
  bw_decline_pushup: "SKPab2YC8BE",
  bw_diamond_pushup: "J0DnG1_S92I",
  bw_pike_pushup: "xumkzlbXqJk",
  bw_dip: "0326dy_-CzM",
  bw_pullup: "eGo4IYlbE5g",
  bw_chinup: "brhRXlOhsAM",
  bw_inverted_row: "hXTc1mDnZCw",
  bw_superman: "z6PJMT2y8GQ",
  bw_squat: "aclHkVaku9U",
  bw_lunge: "QOVaHwm-Q6U",
  bw_glute_bridge: "OUgsJ8-Vi0E",
  bw_hip_thrust: "ZaoBvztcfvE",
  bw_calf_raise: "gwLzBJYoWlI",
  bw_plank: "ASdvN_XEl_c",
  bw_dead_bug: "4XLEnwUr1d8",
  bw_side_plank: "K2VljzCC16g",
  bw_hollow: "LlDNef_Ztsc",
  bw_burpee: "TU8QYVW0gDU",
  bw_mountain: "nmwgirgXLYM",
  bw_jump_squat: "YGGq0AE5Uyc",

  // Dumbbells
  db_bench: "VmB1G1K7v94",
  db_floor_press: "uUGDRwge4F8",
  db_ohp: "qEwKCR5JCog",
  db_lateral: "3VcKaXpzqRo",
  db_fly: "eozdVDA78K0",
  db_tricep_ext: "YbX7Wd8jQ-A",
  db_row: "roCP6wCXPqo",
  db_rdl: "hY2m1TlyLwE",
  db_goblet: "MeIiIdhvXT4",
  db_split_squat: "2C-uNgKwPLE",
  // legacy id if an in-progress session still references the old bodyweight entry
  bw_split_squat: "2C-uNgKwPLE",
  db_lunge: "D7KaRcUTQeE",
  db_curl: "ykJmrZ5v0Oo",
  db_hammer: "zC3nLlEvin4",
  db_shrug: "cJRVVxmytaM",
  db_hip_thrust: "xDmFkJxPzeM",
  db_pullover: "FK4rHfWKEac",
  db_bulgarian: "2C-uNgKwPLE",
  db_farmers: "p5MNNosenJc",

  // Full gym
  bb_bench: "rT7DgCr-3pg",
  bb_ohp: "2yjwXTZQDDI",
  bb_incline: "DbFgADa2PL8",
  cable_fly: "Iwe6AmxVf7o",
  tricep_pushdown: "2-LAMcpzODU",
  bb_row: "FWJR5Ve8bnQ",
  lat_pulldown: "CAwf7n6Luuc",
  seated_row: "GZbfZ033f74",
  face_pull: "rep-yM_bHks",
  bb_squat: "ultWJxNdNQQ",
  bb_deadlift: "op9kVnSso6Q",
  bb_rdl: "JCXUYuzztFD",
  leg_press: "IZxyjW7MPJQ",
  leg_curl: "1Tq3QdYUuHs",
  leg_ext: "YyvSfVjQeL0",
  hack_squat: "0tn5K9NlCfo",
  cable_crunch: "ToJeyydE_AM",
  hanging_knee: "RD_A-Z15ER4",
};

const BY_PATTERN: Record<string, string> = {
  horizontal_push: "IODxDxX7oi4",
  vertical_push: "qEwKCR5JCog",
  horizontal_pull: "roCP6wCXPqo",
  vertical_pull: "eGo4IYlbE5g",
  squat: "aclHkVaku9U",
  hinge: "hY2m1TlyLwE",
  lunge: "QOVaHwm-Q6U",
  calves: "gwLzBJYoWlI",
  isolation: "3VcKaXpzqRo",
  anti_extension: "ASdvN_XEl_c",
  anti_lateral: "K2VljzCC16g",
  posterior: "z6PJMT2y8GQ",
  conditioning: "TU8QYVW0gDU",
  carry: "p5MNNosenJc",
  flexion: "ToJeyydE_AM",
};

const FALLBACK = "IODxDxX7oi4";

export function demoVideoIdFor(
  exerciseId: string,
  pattern?: string,
): string {
  return (
    BY_EXERCISE[exerciseId] ??
    (pattern ? BY_PATTERN[pattern] : undefined) ??
    FALLBACK
  );
}

export function demoEmbedUrl(videoId: string): string {
  const params = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
    playsinline: "1",
  });
  return `https://www.youtube-nocookie.com/embed/${videoId}?${params}`;
}
