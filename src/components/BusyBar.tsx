import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import {
  BUSY_REASON_LABEL,
  FIRST_HOUR,
  LAST_HOUR,
  busyLabel,
  busySummary,
  hourLabel,
  seatsTaken,
  type BusyHour,
} from "@/lib/cafes";
import { PURPOSES } from "@/lib/types";
import { cn } from "@/lib/utils";
import { PURPOSE_BG, PurposeDot } from "./purpose";

const BAR_MAX = 96;

/**
 * Popular-times chart: one bar per hour against a full / half scale, the picked hour spelled
 * out as seats taken. Rendered only after hydration (it reads the clock for the starting hour).
 */
export function BusyBar({ busy, seats }: { busy: BusyHour[]; seats: number }) {
  const [nowHour] = useState(() => new Date().getHours());
  const nowIndex = nowHour >= FIRST_HOUR && nowHour <= LAST_HOUR ? nowHour - FIRST_HOUR : null;
  const [index, setIndex] = useState(() => Math.min(Math.max(nowHour, FIRST_HOUR), LAST_HOUR) - FIRST_HOUR);
  const slot = busy[index] ?? busy[0];
  if (!slot) return null;
  const taken = seatsTaken(seats, slot.level);

  return (
    <div>
      <div aria-live="polite">
        <p className="text-sm text-muted-foreground">
          <span className="font-mono">{hourLabel(slot.hour)}</span>
          {index === nowIndex && " · now"}
        </p>
        <p className="mt-0.5 text-xl font-semibold tracking-tight">{busyLabel(slot.level)}</p>
        <p className="mt-1 text-sm">
          About <span className="font-mono">{taken}</span> of <span className="font-mono">{seats}</span> seats taken
          <span className="text-muted-foreground"> · {BUSY_REASON_LABEL[slot.reason].toLowerCase()}</span>
        </p>
      </div>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_2rem] gap-x-2">
        <div className="relative" style={{ height: BAR_MAX }}>
          <span aria-hidden="true" className="absolute inset-x-0 top-0 border-t border-dashed border-border" />
          <span aria-hidden="true" className="absolute inset-x-0 top-1/2 border-t border-dashed border-border" />
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 border-t border-foreground" />
          <div className="absolute inset-0 flex items-end gap-[3px]">
            {busy.map((b, i) => (
              <button
                key={b.hour}
                type="button"
                onClick={() => setIndex(i)}
                aria-pressed={i === index}
                aria-label={`${hourLabel(b.hour)}: ${busyLabel(b.level)}, about ${seatsTaken(seats, b.level)} of ${seats} seats taken`}
                className="flex h-full flex-1 flex-col justify-end"
              >
                <span
                  className={cn("block w-full rounded-t-[2px]", PURPOSE_BG[b.reason], i !== index && "opacity-40")}
                  style={{ height: Math.max(3, Math.round((b.level / 9) * BAR_MAX)) }}
                />
              </button>
            ))}
          </div>
        </div>
        <div
          aria-hidden="true"
          className="flex flex-col justify-between text-[10px] leading-none text-muted-foreground"
          style={{ height: BAR_MAX }}
        >
          <span>Full</span>
          <span>Half</span>
          <span>Empty</span>
        </div>
        <div aria-hidden="true" className="mt-1 flex gap-[3px]">
          {busy.map((b, i) => (
            <span key={b.hour} className={cn("h-0.5 flex-1", i === index ? "bg-foreground" : "bg-transparent")} />
          ))}
        </div>
        <span />
        <div aria-hidden="true" className="mt-1 flex gap-[3px] font-mono text-[10px] text-muted-foreground">
          {busy.map((b, i) => (
            <span key={b.hour} className={cn("flex-1 text-center", i === nowIndex && "font-medium text-foreground")}>
              {i === nowIndex ? "now" : i % 3 === 0 ? hourLabel(b.hour).replace(" ", "").replace("m", "") : ""}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-2 flex items-center gap-1">
        <button
          type="button"
          aria-label="Earlier hour"
          disabled={index === 0}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          className="grid size-11 shrink-0 place-items-center rounded-lg text-foreground disabled:text-muted-foreground"
        >
          <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={1.5} />
        </button>
        <p className="min-w-0 flex-1 text-sm leading-snug text-muted-foreground">{busySummary(slot)}</p>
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
      <p className="mt-2 text-xs text-muted-foreground">A typical day, not a live count.</p>
    </div>
  );
}
