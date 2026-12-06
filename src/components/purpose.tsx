import { friendTake } from "@/lib/cafes";
import { UNLOCK_AT, rankOf, scoreOf, scoresUnlocked } from "@/lib/ranking";
import { PURPOSES, PURPOSE_LABEL, type Lists, type Purpose } from "@/lib/types";
import { cn } from "@/lib/utils";

/** The only place purpose colors are mapped to classes. Always pair with a text label. */
export const PURPOSE_BG: Record<Purpose, string> = {
  study: "bg-study",
  social: "bg-social",
  grab: "bg-grab",
};

export const PURPOSE_STROKE: Record<Purpose, string> = {
  study: "stroke-study",
  social: "stroke-social",
  grab: "stroke-grab",
};

const PURPOSE_SHORT: Record<Purpose, string> = { study: "Study", social: "Social", grab: "Grab" };

/**
 * A café's scores at a glance: one column per purpose, friends' average on the first row and
 * my own on the second (my score once that list is unlocked, my place "#2" before that).
 */
export function ScoreTable({
  lists,
  cafeId,
  size = "sm",
  className,
}: {
  lists: Lists;
  cafeId: string;
  size?: "sm" | "lg";
  className?: string;
}) {
  const cols = PURPOSES.map((p) => {
    const list = lists[p];
    const rank = rankOf(list, cafeId);
    const score = scoresUnlocked(list) ? scoreOf(list, cafeId) : null;
    const friends = friendTake(cafeId, p).score;
    const mine = score !== null ? score.toFixed(1) : rank !== null ? `#${rank}` : "–";
    const mineSpoken =
      score !== null ? `your score ${score.toFixed(1)}` : rank !== null ? `your number ${rank}` : "not ranked by you";
    return {
      p,
      friends: friends !== null ? friends.toFixed(1) : "–",
      mine,
      spoken: `${PURPOSE_LABEL[p]}: friends ${friends !== null ? friends.toFixed(1) : "no score"}, ${mineSpoken}`,
    };
  });
  const value = cn("font-mono tabular-nums", size === "lg" ? "text-xl" : "text-sm");
  const side = cn("text-muted-foreground", size === "lg" ? "text-sm" : "text-xs");
  return (
    <span
      role="img"
      aria-label={cols.map((c) => c.spoken).join("; ")}
      className={cn(
        "grid grid-cols-[3.5rem_repeat(3,minmax(0,1fr))] items-baseline gap-x-2",
        size === "lg" ? "gap-y-2" : "gap-y-0.5",
        className,
      )}
    >
      <span aria-hidden="true" />
      {cols.map(({ p }) => (
        <span key={p} aria-hidden="true" className={cn("flex items-center gap-1.5", side)}>
          <PurposeDot purpose={p} />
          {PURPOSE_SHORT[p]}
        </span>
      ))}
      <span aria-hidden="true" className={side}>
        Friends
      </span>
      {cols.map(({ p, friends }) => (
        <span key={p} aria-hidden="true" className={cn(value, friends === "–" && "text-muted-foreground")}>
          {friends}
        </span>
      ))}
      <span aria-hidden="true" className={side}>
        You
      </span>
      {cols.map(({ p, mine }) => (
        <span key={p} aria-hidden="true" className={cn(value, "font-medium", mine === "–" && "font-normal text-muted-foreground")}>
          {mine}
        </span>
      ))}
    </span>
  );
}

export function ScoreKey() {
  return (
    <p className="text-xs text-muted-foreground">
      Friends: their average score out of 10. You: your score, or your place in your list (#) until you have ranked{" "}
      {UNLOCK_AT} cafés for that purpose.
    </p>
  );
}

export function PurposeDot({ purpose, className }: { purpose: Purpose; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-block size-2 shrink-0 rounded-full", PURPOSE_BG[purpose], className)}
    />
  );
}

/** A plain mono number with a small purpose dot. */
export function Score({
  purpose,
  value,
  className,
}: {
  purpose: Purpose;
  value: number;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1.5 font-mono tabular-nums", className)}>
      <PurposeDot purpose={purpose} />
      <span className="sr-only">{PURPOSE_LABEL[purpose]} score </span>
      {value.toFixed(1)}
    </span>
  );
}

export function Loading() {
  return (
    <p className="px-5 py-10 text-sm text-muted-foreground" aria-busy="true">
      Loading…
    </p>
  );
}
