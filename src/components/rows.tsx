import { Link } from "@tanstack/react-router";
import { Bookmark, BookOpen, Music, PenLine, Store, Users, type LucideIcon } from "lucide-react";
import { NOISE_LABEL, friendTake, getCafe, type Cafe } from "@/lib/cafes";
import { EVENT_KIND_LABEL, formatEventDate, type CafeEvent, type EventKind } from "@/lib/events";
import { MiniBusy } from "./MiniBusy";
import { toggleSave } from "@/lib/store";
import type { Lists } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Score, ScoreTable } from "./purpose";

/** Bookmark toggle. Sits beside a row's link, never inside it. */
export function SaveButton({ cafeId, name, saved, withLabel = false }: { cafeId: string; name: string; saved: boolean; withLabel?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={withLabel ? undefined : saved ? `Remove ${name} from saved` : `Save ${name}`}
      onClick={() => toggleSave(cafeId)}
      className={cn(
        "inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 text-sm",
        withLabel ? "rounded-xl border border-foreground px-4 font-medium" : "w-11",
      )}
    >
      <Bookmark aria-hidden="true" className={cn("size-5", saved && "fill-foreground")} strokeWidth={1.5} />
      {withLabel && (saved ? "Saved" : "Save")}
    </button>
  );
}

/** A café with its score table and a save button: Explore's list and the Saved list. */
export function CafeRow({ cafe, lists, saved }: { cafe: Cafe; lists: Lists; saved: boolean }) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-1 py-3">
      <Link to="/cafe/$cafeId" params={{ cafeId: cafe.id }} className="block min-w-0">
        <span className="block truncate font-medium">{cafe.name}</span>
        <span className="block truncate text-sm text-muted-foreground">{cafe.neighborhood}</span>
        <ScoreTable lists={lists} cafeId={cafe.id} className="mt-2.5" />
      </Link>
      <SaveButton cafeId={cafe.id} name={cafe.name} saved={saved} />
    </li>
  );
}

export function SectionHeader({ title, to, linkLabel }: { title: string; to?: "/study" | "/events"; linkLabel?: string }) {
  return (
    <div className="flex items-end justify-between">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      {to && linkLabel && (
        <Link to={to} className="-my-2 inline-flex min-h-11 items-center text-sm underline underline-offset-4">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}

/** Pass hour to add the small "busy now" bar (the Study spots page does; Explore does not). */
export function StudySpotRow({ cafe, hour }: { cafe: Cafe; hour?: number }) {
  const take = friendTake(cafe.id, "study");
  return (
    <li>
      <Link
        to="/cafe/$cafeId"
        params={{ cafeId: cafe.id }}
        className="grid min-h-[72px] grid-cols-[minmax(0,1fr)_auto] items-start gap-3 py-3"
      >
        <span className="min-w-0">
          <span className="block truncate font-medium">{cafe.name}</span>
          <span className="block truncate text-sm text-muted-foreground">{cafe.neighborhood}</span>
          <span className="mt-1 block text-sm">
            <span className="font-mono">{cafe.outlets}</span> outlets · <span className="font-mono">{cafe.seats}</span>{" "}
            seats · {NOISE_LABEL[cafe.noise]}
          </span>
          {hour !== undefined && <MiniBusy busy={cafe.busy} hour={hour} className="mt-1.5" />}
        </span>
        <span className="pt-0.5 text-right">
          {take.score !== null ? (
            <Score purpose="study" value={take.score} />
          ) : (
            <span className="text-sm text-muted-foreground">–</span>
          )}
          <span className="block text-xs text-muted-foreground">friends</span>
        </span>
      </Link>
    </li>
  );
}

const KIND_ICON: Record<EventKind, LucideIcon> = {
  popup: Store,
  music: Music,
  meetup: Users,
  workshop: PenLine,
  study: BookOpen,
};

export function EventRow({ event, showCafe = true }: { event: CafeEvent; showCafe?: boolean }) {
  const cafe = getCafe(event.cafeId);
  const date = formatEventDate(event.date);
  const Icon = KIND_ICON[event.kind];
  const body = (
    <>
      <span className="font-mono leading-tight">
        <span className="block text-xs uppercase text-muted-foreground">{date.weekday}</span>
        <span className="block text-sm">{date.day}</span>
      </span>
      <span className="min-w-0">
        <span className="block font-medium">{event.title}</span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground">
          <Icon aria-hidden="true" className="size-3.5" strokeWidth={1.5} />
          <span className="text-foreground">{EVENT_KIND_LABEL[event.kind]}</span>
          {showCafe && cafe && <span>· {cafe.name}</span>}
          <span>
            · <span className="font-mono">{event.time}</span>
          </span>
        </span>
        <span className="mt-1 block text-sm text-muted-foreground">{event.blurb}</span>
      </span>
    </>
  );
  const layout = "grid min-h-[72px] grid-cols-[3.5rem_minmax(0,1fr)] items-start gap-3 py-3";
  return (
    <li>
      {showCafe ? (
        <Link to="/cafe/$cafeId" params={{ cafeId: event.cafeId }} className={layout}>
          {body}
        </Link>
      ) : (
        <div className={layout}>{body}</div>
      )}
    </li>
  );
}
