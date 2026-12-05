import { nowPhrase, slotAt, type BusyHour } from "@/lib/cafes";
import { cn } from "@/lib/utils";

/** A tiny day-shape of the busy bar with a tick at the current hour, plus "steady now". */
export function MiniBusy({ busy, hour, className }: { busy: BusyHour[]; hour: number; className?: string }) {
  const { index } = slotAt(busy, hour);
  return (
    <span className={cn("flex items-center gap-2 text-xs text-muted-foreground", className)}>
      <span aria-hidden="true" className="flex items-end gap-px">
        {busy.map((b, i) => (
          <span key={b.hour} className="flex flex-col items-center gap-[2px]">
            <span
              className={cn("block w-[3px]", i === index ? "bg-foreground" : "bg-muted-foreground")}
              style={{ height: Math.max(2, Math.round((b.level / 9) * 14)) }}
            />
            <span className={cn("block size-[3px]", i === index ? "bg-foreground" : "bg-transparent")} />
          </span>
        ))}
      </span>
      <span>{nowPhrase(busy, hour)}</span>
    </span>
  );
}
