import { standing } from "@/lib/signature";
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

const PURPOSE_BORDER: Record<Purpose, string> = {
  study: "border-study",
  social: "border-social",
  grab: "border-grab",
};

const PURPOSE_SHORT: Record<Purpose, string> = { study: "St", social: "So", grab: "Go" };

/**
 * A café's three-line signature: one line per purpose, as long as its standing.
 * Solid = my ranking, dashed = friends' score when I have not ranked it.
 */
export function Signature({ lists, cafeId, className }: { lists: Lists; cafeId: string; className?: string }) {
  const rows = PURPOSES.map((p) => ({ p, s: standing(lists, cafeId, p) }));
  const label = rows
    .map(({ p, s }) => {
      if (!s) return `${PURPOSE_LABEL[p]}: no ranking yet`;
      return s.source === "mine"
        ? `${PURPOSE_LABEL[p]}: your number ${s.rank} of ${s.size}`
        : `${PURPOSE_LABEL[p]}: friends score ${s.score.toFixed(1)}`;
    })
    .join("; ");
  return (
    <span role="img" aria-label={label} className={cn("inline-flex w-24 shrink-0 flex-col gap-[5px]", className)}>
      {rows.map(({ p, s }) => (
        <span key={p} aria-hidden="true" className="flex items-center gap-1.5">
          <span className="w-4 font-mono text-[10px] leading-none text-muted-foreground">{PURPOSE_SHORT[p]}</span>
          <span className="relative h-[3px] flex-1 bg-border">
            {s?.source === "mine" && (
              <span className={cn("absolute inset-y-0 left-0", PURPOSE_BG[p])} style={{ width: `${s.value * 100}%` }} />
            )}
            {s?.source === "friends" && (
              <span
                className={cn("absolute left-0 top-0 h-0 border-t-[3px] border-dashed bg-background", PURPOSE_BORDER[p])}
                style={{ width: `${s.value * 100}%` }}
              />
            )}
          </span>
        </span>
      ))}
    </span>
  );
}

export function SignatureKey() {
  return (
    <p className="text-xs text-muted-foreground">
      Three lines per café: Study (St), Social (So), Grab-and-go (Go). Solid is your ranking, dashed is your friends’.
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
