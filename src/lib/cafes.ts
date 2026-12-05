import { PURPOSES, type AppState, type Purpose, type Visit } from "./types";

export const FIRST_HOUR = 7;
export const LAST_HOUR = 21;

export type BusyHour = { hour: number; level: number; reason: Purpose };

export type Noise = "quiet" | "moderate" | "lively";

export type Cafe = {
  id: string;
  name: string;
  neighborhood: string;
  busy: BusyHour[];
  /** Study facts (demo values). Cafés with a floor plan match its seat and outlet counts. */
  outlets: number;
  seats: number;
  noise: Noise;
  /** Typical minutes from ordering to drink in hand. */
  wait: number;
};

export const NOISE_LABEL: Record<Noise, string> = {
  quiet: "quiet room",
  moderate: "some chatter",
  lively: "lively room",
};

const REASON: Record<string, Purpose> = { s: "study", o: "social", g: "grab" };

/** levels: one digit (1 quiet – 9 packed) per hour 7am–9pm; reasons: s/o/g per hour. */
function busy(levels: string, reasons: string): BusyHour[] {
  return [...levels].map((digit, i) => ({
    hour: FIRST_HOUR + i,
    level: Number(digit),
    reason: REASON[reasons[i] ?? "g"] ?? "grab",
  }));
}

export const CAFES: Cafe[] = [
  { id: "starbucks", name: "Starbucks", neighborhood: "IIT · 35th & State", busy: busy("898655665654322", "gggsssgssssooos"), outlets: 8, seats: 34, noise: "moderate", wait: 6 },
  { id: "dunkin", name: "Dunkin'", neighborhood: "Bronzeville · 35th St", busy: busy("997544433322211", "gggggggggggoogg"), outlets: 2, seats: 12, noise: "lively", wait: 3 },
  { id: "matcha-loop", name: "Matcha (Loop)", neighborhood: "The Loop", busy: busy("235567789876432", "ggssgoooooooogg"), outlets: 3, seats: 18, noise: "lively", wait: 7 },
  { id: "bueno-days", name: "Bueno Days", neighborhood: "Pilsen", busy: busy("356787665678752", "gssoooossoooooo"), outlets: 4, seats: 30, noise: "lively", wait: 8 },
  { id: "post-card", name: "Post Card", neighborhood: "South Loop", busy: busy("246788877665432", "gsssssssssssooo"), outlets: 5, seats: 24, noise: "quiet", wait: 6 },
  { id: "paper-tiger", name: "Paper Tiger Cafe", neighborhood: "Bridgeport", busy: busy("245688987766543", "gsssssssssoosss"), outlets: 6, seats: 21, noise: "quiet", wait: 7 },
  { id: "good-ambler", name: "Good Ambler", neighborhood: "Fulton Market", busy: busy("367876567898753", "ggssoooosoooooo"), outlets: 4, seats: 40, noise: "lively", wait: 6 },
  { id: "olive-oak", name: "Olive and Oak", neighborhood: "Bronzeville", busy: busy("245676656776432", "gssssosssoooooo"), outlets: 7, seats: 26, noise: "moderate", wait: 5 },
  { id: "froth", name: "Froth", neighborhood: "South Loop", busy: busy("578654455543221", "gggssgsssgooooo"), outlets: 5, seats: 20, noise: "moderate", wait: 4 },
  { id: "marshalls-landing", name: "Marshall's Landing", neighborhood: "River North · The Mart", busy: busy("378887787654321", "ggsssossssooooo"), outlets: 5, seats: 27, noise: "moderate", wait: 9 },
  { id: "wormhole", name: "Wormhole", neighborhood: "Wicker Park", busy: busy("246677788998764", "gssssooooooooos"), outlets: 6, seats: 36, noise: "lively", wait: 8 },
  { id: "metric", name: "Metric by Mili", neighborhood: "West Town", busy: busy("689765544332111", "ggggssgsssggggg"), outlets: 3, seats: 14, noise: "moderate", wait: 4 },
];

export function getCafe(id: string): Cafe | undefined {
  return CAFES.find((c) => c.id === id);
}

export function cafeName(id: string): string {
  return getCafe(id)?.name ?? "Unknown café";
}

/* ---------- Friends ---------- */

export const FRIENDS = ["Maya", "Theo", "Priya", "Jordan", "Sam"] as const;

type FriendScores = Record<Purpose, (number | null)[]>;
const _ = null;

/** One score per friend (same order as FRIENDS); null = that friend has not ranked it. */
const FRIEND_SCORES: Record<string, FriendScores> = {
  starbucks: { study: [6.2, 5.8, _, 7.0, 6.5], social: [5.0, _, 4.6, 5.5, _], grab: [8.4, 8.9, 8.1, _, 8.6] },
  dunkin: { study: [3.2, _, 2.8, _, 3.9], social: [3.5, 4.1, _, _, 3.0], grab: [9.1, 8.7, 9.3, 8.8, _] },
  "matcha-loop": { study: [5.5, _, 6.1, _, _], social: [8.8, 9.2, 8.5, _, 9.0], grab: [7.2, 3.9, 8.0, _, 6.8] },
  "bueno-days": { study: [7.4, 7.9, _, 7.1, _], social: [9.0, 8.6, 9.3, 8.8, 8.9], grab: [5.5, _, 6.0, _, _] },
  "post-card": { study: [8.6, 8.9, 8.2, _, 8.8], social: [7.0, _, 6.6, 7.3, _], grab: [_, 5.2, _, 4.8, _] },
  "paper-tiger": { study: [9.2, 5.4, 8.9, 9.5, _], social: [7.8, 8.1, _, 7.5, _], grab: [6.0, _, _, 6.4, _] },
  "good-ambler": { study: [6.8, _, 7.2, _, 6.5], social: [9.1, 9.4, 8.9, 9.0, _], grab: [7.9, 8.2, _, _, 7.7] },
  "olive-oak": { study: [8.0, 8.3, _, 7.8, 8.1], social: [8.4, 4.9, 8.0, _, _], grab: [_, _, 6.2, _, _] },
  froth: { study: [7.6, _, 7.9, _, 7.2], social: [6.9, 7.2, _, _, 6.5], grab: [8.3, 8.0, _, 8.5, _] },
  "marshalls-landing": { study: [8.8, 9.0, _, 8.5, _], social: [8.2, _, 8.6, 8.0, 8.4], grab: [4.5, _, _, 5.1, _] },
  wormhole: { study: [7.0, 3.6, _, 6.8, 7.3], social: [9.3, 9.0, 9.5, _, 9.1], grab: [6.6, _, 7.0, _, _] },
  metric: { study: [7.3, 7.7, 7.0, _, _], social: [7.5, _, 7.9, _, 7.2], grab: [8.9, 9.2, _, 8.7, 9.0] },
};

/** Friends' scores this far apart (highest minus lowest) count as disagreeing. */
export const DISAGREE_SPREAD = 3;

export type FriendTake = { score: number | null; count: number; disagree: boolean };

export function takeFromScores(scores: number[]): FriendTake {
  if (scores.length === 0) return { score: null, count: 0, disagree: false };
  const avg = scores.reduce((sum, s) => sum + s, 0) / scores.length;
  const spread = Math.max(...scores) - Math.min(...scores);
  return {
    score: Math.round(avg * 10) / 10,
    count: scores.length,
    disagree: scores.length >= 2 && spread >= DISAGREE_SPREAD,
  };
}

export function friendTake(cafeId: string, purpose: Purpose): FriendTake {
  const row = FRIEND_SCORES[cafeId];
  const scores = (row ? row[purpose] : []).filter((s): s is number => s !== null);
  return takeFromScores(scores);
}

/* ---------- Busy summary ---------- */

export function hourLabel(hour: number): string {
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h} ${hour < 12 ? "am" : "pm"}`;
}

export function busyWord(level: number): "quiet" | "steady" | "busy" {
  if (level <= 3) return "quiet";
  if (level <= 6) return "steady";
  return "busy";
}

export const BUSY_REASON_LABEL: Record<Purpose, string> = {
  study: "People studying",
  social: "Friends catching up",
  grab: "Quick pickups",
};

const WHO: Record<Purpose, string> = {
  study: "people studying or working",
  social: "friends catching up",
  grab: "quick pickups",
};

const ADVICE: Record<Purpose, Record<"quiet" | "steady" | "busy", string>> = {
  study: {
    quiet: "easy to find a seat near an outlet",
    steady: "good for focus",
    busy: "good focus energy, but seats and outlets go fast",
  },
  social: {
    quiet: "relaxed for a chat, fine for light work",
    steady: "better for meeting than focus",
    busy: "better for meeting than focus",
  },
  grab: {
    quiet: "in and out in a few minutes",
    steady: "short line, tables turn over quickly",
    busy: "expect a line at the counter",
  },
};

export function busySummary(slot: BusyHour): string {
  const word = busyWord(slot.level);
  return `${hourLabel(slot.hour)}: ${word}, mostly ${WHO[slot.reason]} — ${ADVICE[slot.reason][word]}`;
}

/** The busy slot for a clock hour; outside 7am–9pm it clamps and is not "live". */
export function slotAt(busy: BusyHour[], hour: number): { slot: BusyHour | undefined; index: number; live: boolean } {
  const live = hour >= FIRST_HOUR && hour <= LAST_HOUR;
  const index = Math.min(Math.max(hour, FIRST_HOUR), LAST_HOUR) - FIRST_HOUR;
  return { slot: busy[index], index, live };
}

/** "steady now", or "quiet at 9 pm" outside opening hours. */
export function nowPhrase(busy: BusyHour[], hour: number): string {
  const { slot, live } = slotAt(busy, hour);
  if (!slot) return "";
  return live ? `${busyWord(slot.level)} now` : `${busyWord(slot.level)} at ${hourLabel(slot.hour)}`;
}

/** The one fact shown under a café in a head-to-head, chosen by purpose. */
export function decidingFact(cafe: Cafe, purpose: Purpose, hour: number): string {
  switch (purpose) {
    case "study":
      return `${cafe.outlets} outlets · ${NOISE_LABEL[cafe.noise]}`;
    case "social":
      return `${cafe.seats} seats · ${nowPhrase(cafe.busy, hour)}`;
    case "grab":
      return `About ${cafe.wait} min wait · ${nowPhrase(cafe.busy, hour)}`;
  }
}

/* ---------- Seeded demo state ---------- */

const DAY = 24 * 60 * 60 * 1000;

export function createSeedState(now: number): AppState {
  const seedVisits: [string, Purpose, string | null, number][] = [
    ["paper-tiger", "study", "Iced matcha latte", 1],
    ["good-ambler", "social", "Oat latte", 5],
    ["dunkin", "grab", "Cold brew", 9],
    ["matcha-loop", "social", "Matcha latte", 12],
    ["post-card", "study", "Cortado", 16],
    ["froth", "grab", "Matcha lemonade", 19],
    ["marshalls-landing", "study", "Drip coffee", 23],
    ["bueno-days", "social", "Horchata latte", 40],
    ["metric", "grab", "Cold brew", 44],
    ["olive-oak", "study", "Chai latte", 51],
    ["starbucks", "study", "Iced latte", 58],
    ["starbucks", "grab", "Drip coffee", 63],
    ["dunkin", "study", null, 70],
  ];
  const visits: Visit[] = seedVisits.map(([cafeId, purpose, drink, daysAgo], i) => ({
    id: `seed-${i}`,
    cafeId,
    purpose,
    drink,
    wouldReturn: null,
    at: now - daysAgo * DAY,
  }));
  return {
    version: 1,
    gameMode: false,
    visits,
    lists: {
      study: {
        liked: ["post-card", "paper-tiger", "marshalls-landing"],
        fine: ["olive-oak", "starbucks"],
        disliked: ["dunkin"],
      },
      social: { liked: ["bueno-days", "good-ambler"], fine: ["matcha-loop"], disliked: [] },
      grab: { liked: ["dunkin", "metric", "froth"], fine: ["starbucks"], disliked: [] },
    },
  };
}

export { PURPOSES };
