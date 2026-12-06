import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { CafeMap } from "@/components/CafeMap";
import { Loading, PurposeDot, ScoreKey } from "@/components/purpose";
import { CafeRow, EventRow, SectionHeader, StudySpotRow } from "@/components/rows";
import { CAFES, friendTake } from "@/lib/cafes";
import { upcomingEvents } from "@/lib/events";
import { useAppState } from "@/lib/store";
import { PURPOSES, PURPOSE_LABEL, parsePurpose, type AppState, type Purpose } from "@/lib/types";
import { cn } from "@/lib/utils";

type ExploreSearch = { for?: Purpose; q?: string };

const DESCRIPTION =
  "Explore cafés around IIT and Chicago: a map, friends' scores for studying, meeting up and grab-and-go, study spots and upcoming café events.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): ExploreSearch => {
    const out: ExploreSearch = {};
    const purpose = parsePurpose(search["for"]);
    if (purpose) out.for = purpose;
    const q = search["q"];
    if (typeof q === "string" && q.trim() !== "") out.q = q.slice(0, 40);
    return out;
  },
  head: () => ({
    meta: [
      { title: "Explore cafés — One Piece Café" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Explore cafés — One Piece Café" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ExplorePage,
});

function ExplorePage() {
  const { for: chosen, q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const state = useAppState();

  const chip = (active: boolean) =>
    cn(
      "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border px-3 text-sm",
      active ? "border-foreground font-medium text-foreground" : "border-border text-muted-foreground",
    );

  return (
    <div>
      <header className="px-5 pt-8">
        <p className="text-sm text-muted-foreground">One Piece Café</p>
        <h1 className="mt-2 text-[2.25rem] font-semibold leading-[1.05] tracking-tight">Explore</h1>
        <p className="mt-2 text-muted-foreground">Cafés around IIT and Chicago, and what is happening in them.</p>
      </header>

      <div className="mt-5 px-5">
        <label className="flex min-h-12 items-center gap-2 rounded-xl border border-input bg-card px-3 focus-within:border-foreground">
          <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
          <span className="sr-only">Search cafés</span>
          <input
            type="search"
            value={q ?? ""}
            placeholder="Search a café or neighborhood"
            onChange={(event) => {
              const value = event.currentTarget.value;
              void navigate({
                to: ".",
                replace: true,
                search: (prev) => {
                  const { q: _q, ...rest } = prev;
                  return value === "" ? rest : { ...rest, q: value };
                },
              });
            }}
            className="min-w-0 flex-1 bg-transparent py-2 outline-hidden placeholder:text-muted-foreground"
          />
        </label>
      </div>

      <nav aria-label="Best for" className="mt-3 flex gap-2 overflow-x-auto px-5 pb-1">
        <Link
          to="/"
          replace
          search={(prev) => {
            const { for: _for, ...rest } = prev;
            return rest;
          }}
          aria-current={chosen ? undefined : "true"}
          className={chip(!chosen)}
        >
          All
        </Link>
        {PURPOSES.map((p) => (
          <Link
            key={p}
            to="/"
            replace
            search={(prev) => ({ ...prev, for: p })}
            aria-current={p === chosen ? "true" : undefined}
            className={chip(p === chosen)}
          >
            <PurposeDot purpose={p} />
            {PURPOSE_LABEL[p]}
          </Link>
        ))}
      </nav>

      {state ? <ExploreBody state={state} chosen={chosen ?? null} query={(q ?? "").trim().toLowerCase()} /> : <Loading />}
    </div>
  );
}

function ExploreBody({ state, chosen, query }: { state: AppState; chosen: Purpose | null; query: string }) {
  // Rendered only after hydration, so reading the clock here is safe.
  const now = Date.now();
  const byFriends = (purpose: Purpose) =>
    [...CAFES].sort((a, b) => (friendTake(b.id, purpose).score ?? 0) - (friendTake(a.id, purpose).score ?? 0));
  const cafes = (chosen ? byFriends(chosen) : CAFES).filter(
    (c) =>
      query === "" ||
      c.name.toLowerCase().includes(query) ||
      c.neighborhood.toLowerCase().includes(query) ||
      c.address.toLowerCase().includes(query),
  );
  const searching = query !== "";

  return (
    <>
      {cafes.length > 0 && (
        <section aria-label="Map of cafés" className="mt-4 px-5">
          <CafeMap pins={cafes} label="Map of cafés" className="h-56" />
          <p className="mt-2 text-xs text-muted-foreground">
            <span className="font-mono">{cafes.length}</span> {cafes.length === 1 ? "café" : "cafés"} on the map. Tap a dot
            to open it.
          </p>
        </section>
      )}

      {!searching && (
        <>
          <section aria-label="Study spots" className="mt-10 px-5">
            <SectionHeader title="Study spots" to="/study" linkLabel="All study spots" />
            <p className="mt-1 text-sm text-muted-foreground">Outlets, seats and how loud it gets.</p>
            <ul className="mt-2 divide-y divide-border border-t border-border">
              {byFriends("study")
                .slice(0, 3)
                .map((cafe) => (
                  <StudySpotRow key={cafe.id} cafe={cafe} />
                ))}
            </ul>
          </section>

          <section aria-label="Gatherings and events" className="mt-10 px-5">
            <SectionHeader title="Gatherings & events" to="/events" linkLabel="All events" />
            <p className="mt-1 text-sm text-muted-foreground">Pop-ups, live music and meetups coming up.</p>
            <ul className="mt-2 divide-y divide-border border-t border-border">
              {upcomingEvents(now)
                .slice(0, 3)
                .map((event) => (
                  <EventRow key={event.id} event={event} />
                ))}
            </ul>
          </section>
        </>
      )}

      <section aria-label="Cafés" className="mt-10 px-5">
        <SectionHeader title={searching ? "Results" : "All cafés"} />
        <p className="mt-1 text-sm text-muted-foreground">
          {chosen ? `Best for ${PURPOSE_LABEL[chosen]} first, by your friends’ scores.` : "Friends’ scores next to yours."}
        </p>
        {cafes.length === 0 ? (
          <p className="py-8 text-sm text-muted-foreground">No café matches that search.</p>
        ) : (
          <ul className="mt-2 divide-y divide-border border-t border-border">
            {cafes.map((cafe) => (
              <CafeRow key={cafe.id} cafe={cafe} lists={state.lists} saved={state.saved.includes(cafe.id)} />
            ))}
          </ul>
        )}
        <div className="pt-4">
          <ScoreKey />
        </div>
      </section>
    </>
  );
}
