import { PURPOSE_LABEL, type Purpose } from "@/lib/types";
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
