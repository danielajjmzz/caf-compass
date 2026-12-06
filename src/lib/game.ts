import { listSize, rankedCafeIds } from "./ranking";
import { PURPOSES, type DrinkPhoto, type Lists, type Visit } from "./types";

export type Badge = { id: string; name: string; detail: string; progress: number; goal: number };

export const BADGE_GOAL = 5;

export function badges(lists: Lists): Badge[] {
  const inAll = rankedCafeIds(lists).some((id) =>
    PURPOSES.every((p) => [...lists[p].liked, ...lists[p].fine, ...lists[p].disliked].includes(id)),
  );
  const count = (n: number) => Math.min(n, BADGE_GOAL);
  return [
    { id: "study", name: "Study Scout", detail: "Rank 5 cafés for Study", progress: count(listSize(lists.study)), goal: BADGE_GOAL },
    { id: "social", name: "Social Butterfly", detail: "Rank 5 cafés for Social", progress: count(listSize(lists.social)), goal: BADGE_GOAL },
    { id: "grab", name: "Quick Sip", detail: "Rank 5 cafés for Grab-and-go", progress: count(listSize(lists.grab)), goal: BADGE_GOAL },
    { id: "all", name: "All-Rounder", detail: "Rank one café in all three lists", progress: inAll ? 1 : 0, goal: 1 },
  ];
}

export type Collection = { id: string; name: string; count: number; goal: number };

const COLLECTIONS: { id: string; name: string; match: RegExp }[] = [
  { id: "matcha", name: "Matcha Tour", match: /matcha/i },
  { id: "latte", name: "Latte Loop", match: /latte/i },
  { id: "cold-brew", name: "Cold Brew Circuit", match: /cold\s*brew/i },
];

/** Counts different cafés where a matching drink was noted. */
export function collections(visits: Visit[]): Collection[] {
  return COLLECTIONS.map(({ id, name, match }) => ({
    id,
    name,
    goal: 10,
    count: new Set(visits.filter((v) => v.drink && match.test(v.drink)).map((v) => v.cafeId)).size,
  }));
}

const WEEK = 7 * 24 * 60 * 60 * 1000;

/** Monday-based local week number. */
export function weekIndex(timestamp: number): number {
  const d = new Date(timestamp);
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
  return Math.floor(monday.getTime() / WEEK);
}

/** Weeks in a row with a visit. The current week never breaks it while still open. */
export function weeklyStreak(visits: Visit[], now: number): number {
  const weeks = new Set(visits.map((v) => weekIndex(v.at)));
  const current = weekIndex(now);
  let week = weeks.has(current) ? current : current - 1;
  let streak = 0;
  while (weeks.has(week)) {
    streak++;
    week--;
  }
  return streak;
}

/* ---------- Drink calendar ---------- */

export type CalendarDay = { day: number; visits: Visit[]; photos: DrinkPhoto[] };

export type MonthCalendar = {
  /** Empty cells before the 1st, in a Monday-first week. */
  leading: number;
  days: CalendarDay[];
  /** Days in the month with at least one visit or drink photo. */
  outings: number;
  /** Visits whose drink was a matcha, and visits with any other drink. */
  matcha: number;
  coffee: number;
};

/** month is 0-based, like Date. */
export function monthCalendar(visits: Visit[], photos: DrinkPhoto[], year: number, month: number): MonthCalendar {
  const count = new Date(year, month + 1, 0).getDate();
  const days: CalendarDay[] = Array.from({ length: count }, (_, i) => ({ day: i + 1, visits: [], photos: [] }));
  const dayOf = (at: number) => {
    const d = new Date(at);
    return d.getFullYear() === year && d.getMonth() === month ? days[d.getDate() - 1] : undefined;
  };
  let matcha = 0;
  let coffee = 0;
  for (const visit of visits) {
    const day = dayOf(visit.at);
    if (!day) continue;
    day.visits.push(visit);
    if (visit.drink) {
      if (/matcha/i.test(visit.drink)) matcha++;
      else coffee++;
    }
  }
  for (const photo of photos) dayOf(photo.at)?.photos.push(photo);
  return {
    leading: (new Date(year, month, 1).getDay() + 6) % 7,
    days,
    outings: days.filter((d) => d.visits.length > 0 || d.photos.length > 0).length,
    matcha,
    coffee,
  };
}
