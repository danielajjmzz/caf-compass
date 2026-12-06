import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Loading } from "@/components/purpose";
import { EventRow } from "@/components/rows";
import { EVENT_KINDS, EVENT_KIND_LABEL, parseEventKind, upcomingEvents, type EventKind } from "@/lib/events";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/events")({
  validateSearch: (search: Record<string, unknown>): { kind?: EventKind } => {
    const kind = parseEventKind(search["kind"]);
    return kind ? { kind } : {};
  },
  head: () => ({
    meta: [
      { title: "Gatherings & events — One Piece Café" },
      { name: "description", content: "Upcoming pop-ups, live music, meetups, workshops and study sessions at cafés around IIT and Chicago." },
      { property: "og:title", content: "Gatherings & events — One Piece Café" },
      { property: "og:description", content: "Upcoming pop-ups, live music, meetups, workshops and study sessions at cafés around IIT and Chicago." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EventsPage,
});

function EventsPage() {
  const { kind } = Route.useSearch();
  const hydrated = useHydrated();

  const chip = (active: boolean) =>
    cn(
      "inline-flex min-h-11 shrink-0 items-center rounded-lg border px-3 text-sm",
      active ? "border-foreground font-medium text-foreground" : "border-border text-muted-foreground",
    );

  return (
    <div>
      <div className="px-2 pt-2">
        <Link to="/" aria-label="Back to Explore" className="grid size-11 place-items-center">
          <ArrowLeft aria-hidden="true" className="size-5" strokeWidth={1.5} />
        </Link>
      </div>
      <header className="px-5 pt-2">
        <h1 className="text-2xl font-semibold tracking-tight">Gatherings & events</h1>
        <p className="mt-1 text-sm text-muted-foreground">What’s coming up at cafés near you.</p>
      </header>

      <nav aria-label="Filter events" className="mt-4 flex gap-2 overflow-x-auto px-5 pb-1">
        <Link to="/events" search={{}} replace aria-current={kind ? undefined : "true"} className={chip(!kind)}>
          All
        </Link>
        {EVENT_KINDS.map((k) => (
          <Link key={k} to="/events" search={{ kind: k }} replace aria-current={k === kind ? "true" : undefined} className={chip(k === kind)}>
            {EVENT_KIND_LABEL[k]}
          </Link>
        ))}
      </nav>

      {hydrated ? <EventList kind={kind ?? null} /> : <Loading />}
    </div>
  );
}

function EventList({ kind }: { kind: EventKind | null }) {
  const events = upcomingEvents(Date.now()).filter((e) => kind === null || e.kind === kind);
  if (events.length === 0) {
    return <p className="px-5 py-10 text-sm text-muted-foreground">Nothing of this kind coming up yet.</p>;
  }
  return (
    <ul className="mt-2 divide-y divide-border px-5">
      {events.map((event) => (
        <EventRow key={event.id} event={event} />
      ))}
    </ul>
  );
}
