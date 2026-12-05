export const EVENT_KINDS = ["popup", "music", "meetup", "workshop", "study"] as const;
export type EventKind = (typeof EVENT_KINDS)[number];

export const EVENT_KIND_LABEL: Record<EventKind, string> = {
  popup: "Pop-up",
  music: "Live music",
  meetup: "Meetup",
  workshop: "Workshop",
  study: "Study session",
};

export type CafeEvent = {
  id: string;
  cafeId: string;
  title: string;
  kind: EventKind;
  /** Local midnight of the event day. */
  date: number;
  time: string;
  blurb: string;
};

export function parseEventKind(value: unknown): EventKind | null {
  return EVENT_KINDS.find((k) => k === value) ?? null;
}

type Seed = Omit<CafeEvent, "date"> & { inDays: number };

/** Demo events, dated relative to today so they are always upcoming. */
const SEED: Seed[] = [
  { id: "vinyl-night", cafeId: "wormhole", kind: "music", inDays: 2, time: "7–10 pm", title: "Vinyl night with local DJs", blurb: "Bring a record, get a turn on the decks." },
  { id: "pan-dulce", cafeId: "bueno-days", kind: "popup", inDays: 3, time: "9 am–1 pm", title: "Weekend pan dulce pop-up", blurb: "Conchas and orejas from a guest baker, until they sell out." },
  { id: "finals-hall", cafeId: "paper-tiger", kind: "study", inDays: 5, time: "6–11 pm", title: "Finals study hall, open late", blurb: "Quiet tables, extra power strips, free drip refills." },
  { id: "tasting", cafeId: "good-ambler", kind: "workshop", inDays: 6, time: "4–5:30 pm", title: "Chocolate and pastry tasting", blurb: "Six small plates with coffee pairings. Limited seats." },
  { id: "open-mic", cafeId: "post-card", kind: "music", inDays: 8, time: "7–9 pm", title: "Open mic: poetry and acoustic sets", blurb: "Sign-up sheet at the counter from 6:30." },
  { id: "founders", cafeId: "marshalls-landing", kind: "meetup", inDays: 9, time: "5–6:30 pm", title: "Student founders coffee hour", blurb: "Informal meetup for students building something." },
  { id: "whisking", cafeId: "matcha-loop", kind: "workshop", inDays: 12, time: "2–3 pm", title: "Matcha whisking workshop", blurb: "Learn to whisk a bowl and take home a starter tin." },
  { id: "ceramics", cafeId: "olive-oak", kind: "popup", inDays: 15, time: "10 am–3 pm", title: "Ceramics market pop-up", blurb: "Mugs and planters from four local makers." },
  { id: "group-study", cafeId: "starbucks", kind: "study", inDays: 16, time: "3–6 pm", title: "IIT group study tables", blurb: "Back tables held for study groups of 3 or more." },
  { id: "latte-art", cafeId: "froth", kind: "meetup", inDays: 19, time: "6–8 pm", title: "Latte art throwdown", blurb: "Baristas compete, the crowd judges." },
  { id: "jazz", cafeId: "metric", kind: "music", inDays: 22, time: "11 am–1 pm", title: "Sunday jazz trio", blurb: "Low-key live set over brunch hours." },
];

export function upcomingEvents(now: number): CafeEvent[] {
  const today = new Date(now);
  return SEED.map(({ inDays, ...event }) => ({
    ...event,
    date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + inDays).getTime(),
  })).sort((a, b) => a.date - b.date);
}

export function formatEventDate(date: number): { weekday: string; day: string } {
  const d = new Date(date);
  return {
    weekday: d.toLocaleDateString("en-US", { weekday: "short" }),
    day: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
  };
}
