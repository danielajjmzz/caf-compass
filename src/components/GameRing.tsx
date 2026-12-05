import type { Purpose } from "@/lib/types";
import { cn } from "@/lib/utils";
import { PURPOSE_STROKE } from "./purpose";

/** Game mode only: thin progress ring toward unlocking scores. */
export function GameRing({ purpose, value, max, size = 44 }: { purpose: Purpose; value: number; max: number; size?: number }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  const done = Math.min(value, max) / max;
  return (
    <span className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 44 44" aria-hidden="true" className="absolute inset-0 size-full -rotate-90">
        <circle cx={22} cy={22} r={r} fill="none" className="stroke-border" strokeWidth={2} />
        <circle
          cx={22}
          cy={22}
          r={r}
          fill="none"
          className={cn(PURPOSE_STROKE[purpose])}
          strokeWidth={2}
          strokeLinecap="round"
          strokeDasharray={`${c * done} ${c}`}
        />
      </svg>
      <span className="font-mono text-[11px] tabular-nums">
        {Math.min(value, max)}/{max}
      </span>
    </span>
  );
}
