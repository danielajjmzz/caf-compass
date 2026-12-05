import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import {
  BUSY_REASON_LABEL,
  FIRST_HOUR,
  LAST_HOUR,
  busySummary,
  busyWord,
  hourLabel,
  type BusyHour,
} from "@/lib/cafes";
import { PURPOSES } from "@/lib/types";
import { cn } from "@/lib/utils";
import { PURPOSE_BG, PurposeDot } from "./purpose";

const BAR_MAX = 80;

/** Rendered only after hydration (it reads the clock for the starting hour). */
export function BusyBar({ busy }: { busy: BusyHour[] }) {
  const [index, setIndex] = useState(
    () => Math.min(Math.max(new Date().getHours(), FIRST_HOUR), LAST_HOUR) - FIRST_HOUR,
  );
  const slot = busy[index] ?? busy[0];
  if (!slot) return null;

  return (
    <div>
      <div className="flex items-end gap-[3px]">
        {busy.map((b, i) => (
          <button
            key={b.hour}
            type="button"
            onClick={() => setIndex(i)}
            aria-pressed={i === index}
            aria-label={`${hourLabel(b.hour)}: ${busyWord(b.level)}, ${BUSY_REASON_LABEL[b.reason].toLowerCase()}`}
            className="flex flex-1 flex-col justify-end pt-2"
            style={{ height: BAR_MAX + 14 }}
          >
            <span
              className={cn("block w-full rounded-[2px]", PURPOSE_BG[b.reason])}
              style={{ height: Math.round((b.level / 9) * BAR_MAX) }}
            />
            <span className={cn("mt-1 block h-0.5 w-full", i === index ? "bg-foreground" : "bg-transparent")} />
          </button>
        ))}
      </div>
      <div aria-hidden="true" className="mt-1 flex gap-[3px] font-mono text-[10px] text-muted-foreground">
        {busy.map((b, i) => (
          <span key={b.hour} className="flex-1 text-center">
            {i % 3 === 0 ? hourLabel(b.hour).replace(" ", "").replace("m", "") : ""}
          </span>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-1">
        <button
          type="button"
          aria-label="Earlier hour"
          disabled={index === 0}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          className="grid size-11 shrink-0 place-items-center rounded-lg text-foreground disabled:text-muted-foreground"
        >
          <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={1.5} />
        </button>
        <p aria-live="polite" className="min-w-0 flex-1 text-sm leading-snug">
          {busySummary(slot)}
        </p>
        <button
          type="button"
          aria-label="Later hour"
          disabled={index === busy.length - 1}
          onClick={() => setIndex((i) => Math.min(busy.length - 1, i + 1))}
          className="grid size-11 shrink-0 place-items-center rounded-lg text-foreground disabled:text-muted-foreground"
        >
          <ChevronRight aria-hidden="true" className="size-5" strokeWidth={1.5} />
        </button>
      </div>

      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {PURPOSES.map((p) => (
          <li key={p} className="inline-flex items-center gap-1.5">
            <PurposeDot purpose={p} />
            {BUSY_REASON_LABEL[p]}
          </li>
        ))}
      </ul>
    </div>
  );
}
