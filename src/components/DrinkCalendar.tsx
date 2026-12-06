import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { cafeName } from "@/lib/cafes";
import { monthCalendar } from "@/lib/game";
import { removeDrinkPhoto } from "@/lib/store";
import { PURPOSE_LABEL, type DrinkPhoto, type Visit } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AddPhoto } from "./AddPhoto";
import { PurposeDot } from "./purpose";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Game mode's drink diary: a month of drink photos and café visits. Rendered only after hydration. */
export function DrinkCalendar({ visits, photos }: { visits: Visit[]; photos: DrinkPhoto[] }) {
  const [today] = useState(() => new Date());
  const [view, setView] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [selected, setSelected] = useState<number | null>(today.getDate());
  const cal = monthCalendar(visits, photos, view.year, view.month);
  const isThisMonth = view.year === today.getFullYear() && view.month === today.getMonth();
  const monthName = new Date(view.year, view.month, 1).toLocaleDateString("en-US", { month: "long" });
  const isFuture = (day: number) => isThisMonth && day > today.getDate();
  const picked = selected === null ? undefined : cal.days[selected - 1];

  const move = (by: number) => {
    const next = new Date(view.year, view.month + by, 1);
    setView({ year: next.getFullYear(), month: next.getMonth() });
    setSelected(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Previous month" onClick={() => move(-1)} className="grid size-11 place-items-center">
          <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={1.5} />
        </button>
        <p aria-live="polite" className="font-medium">
          {monthName} <span className="font-mono text-sm text-muted-foreground">{view.year}</span>
        </p>
        <button
          type="button"
          aria-label="Next month"
          disabled={isThisMonth}
          onClick={() => move(1)}
          className="grid size-11 place-items-center disabled:text-muted-foreground"
        >
          <ChevronRight aria-hidden="true" className="size-5" strokeWidth={1.5} />
        </button>
      </div>

      <p className="mt-1 text-sm">
        {cal.outings === 0 ? (
          <span className="text-muted-foreground">No drinks logged in {monthName} yet.</span>
        ) : (
          <>
            Out for a drink on <span className="font-mono">{cal.outings}</span> {cal.outings === 1 ? "day" : "days"} in{" "}
            {monthName}
            <span className="text-muted-foreground">
              {" "}
              · matcha <span className="font-mono">{cal.matcha}</span> · coffee and other drinks{" "}
              <span className="font-mono">{cal.coffee}</span>
            </span>
          </>
        )}
      </p>

      <div aria-hidden="true" className="mt-3 grid grid-cols-7 gap-1 text-center text-[10px] uppercase text-muted-foreground">
        {WEEKDAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <ul className="mt-1 grid grid-cols-7 gap-1">
        {Array.from({ length: cal.leading }, (_, i) => (
          <li key={`blank-${i}`} aria-hidden="true" />
        ))}
        {cal.days.map((d) => {
          const photo = d.photos[0];
          const isToday = isThisMonth && d.day === today.getDate();
          const summary = [
            d.visits.length > 0 ? `${d.visits.length} ${d.visits.length === 1 ? "visit" : "visits"}` : null,
            d.photos.length > 0 ? `${d.photos.length} ${d.photos.length === 1 ? "photo" : "photos"}` : null,
          ]
            .filter(Boolean)
            .join(", ");
          return (
            <li key={d.day}>
              <button
                type="button"
                aria-pressed={selected === d.day}
                aria-label={`${monthName} ${d.day}${isToday ? ", today" : ""}${summary ? `: ${summary}` : ""}`}
                onClick={() => setSelected(d.day)}
                className={cn(
                  "relative flex aspect-square w-full flex-col items-start justify-between overflow-hidden rounded-lg border p-1 text-left",
                  selected === d.day ? "border-foreground" : "border-border",
                  isFuture(d.day) && "text-muted-foreground",
                )}
              >
                {photo && <img src={photo.dataUrl} alt="" className="absolute inset-0 size-full object-cover" />}
                <span
                  className={cn(
                    "relative rounded px-1 font-mono text-[11px] leading-4",
                    photo && "bg-card text-foreground",
                    isToday && "font-medium underline underline-offset-2",
                  )}
                >
                  {d.day}
                </span>
                {!photo && d.visits.length > 0 && (
                  <span className="relative flex gap-0.5">
                    {d.visits.slice(0, 3).map((v) => (
                      <PurposeDot key={v.id} purpose={v.purpose} className="size-1.5" />
                    ))}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-xs text-muted-foreground">A dot is a café visit; a picture is a drink photo you added.</p>

      {picked && (
        <div className="mt-4 border-t border-border pt-3">
          <h4 className="text-sm font-medium">
            {new Date(view.year, view.month, picked.day).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </h4>
          {picked.visits.length === 0 && picked.photos.length === 0 && (
            <p className="mt-1 text-sm text-muted-foreground">Nothing logged this day.</p>
          )}
          {picked.visits.length > 0 && (
            <ul className="mt-1 text-sm">
              {picked.visits.map((v) => (
                <li key={v.id} className="flex items-center gap-2 py-1">
                  <PurposeDot purpose={v.purpose} />
                  <span className="min-w-0 flex-1 truncate">
                    {cafeName(v.cafeId)}
                    <span className="text-muted-foreground">
                      {" "}
                      · {v.drink ?? "no drink noted"} · {PURPOSE_LABEL[v.purpose]}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
          {picked.photos.length > 0 && (
            <ul className="mt-2 grid grid-cols-3 gap-2">
              {picked.photos.map((p) => (
                <li key={p.id}>
                  <img
                    src={p.dataUrl}
                    alt={p.cafeId ? `Your drink at ${cafeName(p.cafeId)}` : "Your drink"}
                    className="aspect-square w-full rounded-lg object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeDrinkPhoto(p.id)}
                    className="inline-flex min-h-11 items-center text-xs text-muted-foreground underline underline-offset-4"
                  >
                    Remove photo
                  </button>
                </li>
              ))}
            </ul>
          )}
          {!isFuture(picked.day) && (
            <div className="mt-3">
              <AddPhoto
                cafeId={picked.visits[0]?.cafeId ?? null}
                at={() => {
                  const now = new Date();
                  const sameDay = now.getFullYear() === view.year && now.getMonth() === view.month && now.getDate() === picked.day;
                  return sameDay ? now.getTime() : new Date(view.year, view.month, picked.day, 12).getTime();
                }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
