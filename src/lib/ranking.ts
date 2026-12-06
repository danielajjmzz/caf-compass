import {
  BUCKETS,
  PURPOSES,
  type AppState,
  type Bucket,
  type Lists,
  type Purpose,
  type PurposeLists,
  type Visit,
  type WouldReturn,
} from "./types";

/** Scores stay hidden until a purpose list holds this many cafés. */
export const UNLOCK_AT = 5;

const SCORE_RANGE: Record<Bucket, [number, number]> = {
  liked: [6.7, 10],
  fine: [3.4, 6.6],
  disliked: [0.5, 3.3],
};

export function flatList(list: PurposeLists): string[] {
  return [...list.liked, ...list.fine, ...list.disliked];
}

export function listSize(list: PurposeLists): number {
  return list.liked.length + list.fine.length + list.disliked.length;
}

export function scoresUnlocked(list: PurposeLists): boolean {
  return listSize(list) >= UNLOCK_AT;
}

export function toUnlock(list: PurposeLists): number {
  return Math.max(0, UNLOCK_AT - listSize(list));
}

/** 1-based position in the whole purpose list, or null when not ranked there. */
export function rankOf(list: PurposeLists, cafeId: string): number | null {
  const index = flatList(list).indexOf(cafeId);
  return index === -1 ? null : index + 1;
}

export function bucketOf(list: PurposeLists, cafeId: string): Bucket | null {
  return BUCKETS.find((b) => list[b].includes(cafeId)) ?? null;
}

/** Score from the café's place inside its like-bucket; null when not ranked. */
export function scoreOf(list: PurposeLists, cafeId: string): number | null {
  for (const bucket of BUCKETS) {
    const ids = list[bucket];
    const index = ids.indexOf(cafeId);
    if (index === -1) continue;
    const [lo, hi] = SCORE_RANGE[bucket];
    const raw = lo + ((hi - lo) * (ids.length - index)) / ids.length;
    return Math.round(raw * 10) / 10;
  }
  return null;
}

/** The purpose to file under automatically: only when the last 3 visits share one. */
export function autoPurpose(visits: Visit[]): Purpose | null {
  const last = [...visits].sort((a, b) => b.at - a.at).slice(0, 3);
  const first = last[0];
  if (last.length < 3 || !first) return null;
  return last.every((v) => v.purpose === first.purpose) ? first.purpose : null;
}

/* ---------- Head-to-head binary insertion ---------- */

export type Insertion = {
  /** The bucket's cafés, best first, without the café being placed. */
  opponents: string[];
  lo: number;
  hi: number;
  skipped: string[];
  asked: number;
  done: boolean;
  /** Where the café lands among opponents once done. */
  index: number;
};

export type Answer = "new" | "existing" | "tie" | "skip";

function nextOpponentIndex(ins: Insertion): number | null {
  const mid = (ins.lo + ins.hi) >> 1;
  let best: number | null = null;
  for (let i = ins.lo; i < ins.hi; i++) {
    const id = ins.opponents[i];
    if (id === undefined || ins.skipped.includes(id)) continue;
    if (best === null || Math.abs(i - mid) < Math.abs(best - mid)) best = i;
  }
  return best;
}

function settle(ins: Insertion): Insertion {
  if (ins.done) return ins;
  if (ins.lo >= ins.hi) return { ...ins, done: true, index: ins.lo };
  if (nextOpponentIndex(ins) === null) {
    return { ...ins, done: true, index: (ins.lo + ins.hi + 1) >> 1 };
  }
  return ins;
}

export function startInsertion(opponents: string[]): Insertion {
  return settle({
    opponents,
    lo: 0,
    hi: opponents.length,
    skipped: [],
    asked: 0,
    done: false,
    index: 0,
  });
}

export function currentOpponent(ins: Insertion): string | null {
  if (ins.done) return null;
  const index = nextOpponentIndex(ins);
  return index === null ? null : (ins.opponents[index] ?? null);
}

export function answerInsertion(ins: Insertion, answer: Answer): Insertion {
  const index = nextOpponentIndex(ins);
  const opponent = index === null ? undefined : ins.opponents[index];
  if (ins.done || index === null || opponent === undefined) return settle(ins);
  switch (answer) {
    case "new":
      return settle({ ...ins, hi: index, asked: ins.asked + 1 });
    case "existing":
      return settle({ ...ins, lo: index + 1, asked: ins.asked + 1 });
    case "tie":
      // Too close to call: sit directly below the café it tied with.
      return { ...ins, asked: ins.asked + 1, done: true, index: index + 1 };
    case "skip":
      return settle({ ...ins, skipped: [...ins.skipped, opponent] });
  }
}

/** Roughly how many taps a placement needs (binary search depth). */
export function estimatedComparisons(opponentCount: number): number {
  return Math.ceil(Math.log2(opponentCount + 1));
}

/* ---------- Applying a ranked visit ---------- */

export type Placement = { purpose: Purpose; bucket: Bucket; index: number };

export function placeCafe(lists: Lists, cafeId: string, placement: Placement): Lists {
  const current = lists[placement.purpose];
  const cleaned: PurposeLists = {
    liked: current.liked.filter((id) => id !== cafeId),
    fine: current.fine.filter((id) => id !== cafeId),
    disliked: current.disliked.filter((id) => id !== cafeId),
  };
  const target = [...cleaned[placement.bucket]];
  target.splice(Math.min(Math.max(placement.index, 0), target.length), 0, cafeId);
  return { ...lists, [placement.purpose]: { ...cleaned, [placement.bucket]: target } };
}

export type VisitInput = {
  cafeId: string;
  /** First placement is the visit's purpose; the rest are "also rank for". */
  placements: Placement[];
  drink: string | null;
  wouldReturn: WouldReturn | null;
};

export function applyVisit(state: AppState, input: VisitInput, now: number): AppState {
  const primary = input.placements[0];
  if (!primary) return state;
  let lists = state.lists;
  for (const placement of input.placements) {
    lists = placeCafe(lists, input.cafeId, placement);
  }
  const visit: Visit = {
    id: `v${now}`,
    cafeId: input.cafeId,
    purpose: primary.purpose,
    drink: input.drink,
    wouldReturn: input.wouldReturn,
    at: now,
  };
  return { ...state, lists, visits: [visit, ...state.visits] };
}

export function rankedCafeIds(lists: Lists): string[] {
  const ids = new Set<string>();
  for (const purpose of PURPOSES) for (const id of flatList(lists[purpose])) ids.add(id);
  return [...ids];
}

/* ---------- Saved cafés ---------- */

/** Saving puts the café first; saving it again removes it. */
export function toggleSaved(saved: string[], cafeId: string): string[] {
  return saved.includes(cafeId) ? saved.filter((id) => id !== cafeId) : [cafeId, ...saved];
}
