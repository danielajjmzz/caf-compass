import { friendTake } from "./cafes";
import { listSize, rankOf } from "./ranking";
import type { Lists, Purpose } from "./types";

/** How a café stands for one purpose: my rank when I ranked it, else friends' score. */
export type Standing =
  | { source: "mine"; value: number; rank: number; size: number }
  | { source: "friends"; value: number; score: number; count: number }
  | null;

export function standing(lists: Lists, cafeId: string, purpose: Purpose): Standing {
  const list = lists[purpose];
  const rank = rankOf(list, cafeId);
  if (rank !== null) {
    const size = listSize(list);
    return { source: "mine", value: (size - rank + 1) / size, rank, size };
  }
  const take = friendTake(cafeId, purpose);
  if (take.score !== null) {
    return { source: "friends", value: take.score / 10, score: take.score, count: take.count };
  }
  return null;
}
