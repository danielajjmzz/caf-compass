import { createFileRoute, Link } from "@tanstack/react-router";
import { MiniBusy } from "@/components/MiniBusy";
import { Loading, PURPOSE_BG, PurposeDot, Signature, SignatureKey } from "@/components/purpose";
import { EventRow, SectionHeader, StudySpotRow } from "@/components/rows";
import { CAFES, decidingFact, friendTake, getCafe, type Cafe } from "@/lib/cafes";
import { upcomingEvents } from "@/lib/events";
import { flatList } from "@/lib/ranking";
import { useAppState } from "@/lib/store";
import { PURPOSES, PURPOSE_LABEL, parsePurpose, type AppState, type Purpose } from "@/lib/types";
import { cn } from "@/lib/utils";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { for?: Purpose } => {
    const purpose = parsePurpose(search["for"]);
    return purpose ? { for: purpose } : {};
  },
  head: () => ({
    meta: [
      { title: "One Piece Café — where to go right now" },
      {
        name: "description",
        content: "Tell it what you are doing — studying, meeting friends or grabbing a coffee — and get the right café, plus study spots and upcoming café events.",
      },
      { property: "og:title", content: "One Piece Café — where to go right now" },
      {
        property: "og:description",
        content: "Tell it what you are doing — studying, meeting friends or grabbing a coffee — and get the right café, plus study spots and upcoming café events.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NowPage,
});

const DOING: Record<Purpose, string> = { study: "studying", social: "meeting up", grab: "a quick coffee" };

function NowPage() {
  const search = Route.useSearch();
  const chosen = search.for;
  const state = useAppState();

  return (
    <div>
      <header className="px-5 pt-8">
        <p className="text-sm text-muted-foreground">One Piece Café</p>
        <h1 className="mt-2 text-[2.25rem] font-semibold leading-[1.05] tracking-tight">
          What are you doing right now?
        </h1>
      </header>

      <nav aria-label="What you are doing" className="mt-5 flex border-b border-border px-5">
        {PURPOSES.map((p) => (
          <Link
            key={p}
            to="/"
            search={{ for: p }}
            replace
            aria-current={p === chosen ? "true" : undefined}
            className={cn(
              "relative flex min-h-12 flex-1 items-center justify-center gap-2 text-sm",
              p === chosen ? "font-medium text-foreground" : "text-muted-foreground",
            )}
          >
            <PurposeDot purpose={p} />
            {PURPOSE_LABEL[p]}
            {p === chosen && (
              <span aria-hidden="true" className={cn("absolute inset-x-0 -bottom-px h-0.5", PURPOSE_BG[p])} />
            )}
          </Link>
        ))}
      </nav>

      {state ? <NowBody state={state} chosen={chosen ?? null} /> : <Loading />}
    </div>
  );
}

function NowBody({ state, chosen }: { state: AppState; chosen: Purpose | null }) {
  // Rendered only after hydration, so reading the clock here is safe.
  const now = new Date();
  const hour = now.getHours();
  const byFriends = (purpose: Purpose) =>
    [...CAFES].sort((a, b) => (friendTake(b.id, purpose).score ?? 0) - (friendTake(a.id, purpose).score ?? 0));
  const studySpots = byFriends("study").slice(0, 3);
  const events = upcomingEvents(now.getTime()).slice(0, 3);
  const allCafes = chosen ? byFriends(chosen) : CAFES;

  return (
    <>
      {chosen ? (
        <Answer state={state} purpose={chosen} hour={hour} />
      ) : (
        <p className="px-5 pt-4 text-sm text-muted-foreground">Pick one to see where to go.</p>
      )}

      <section aria-label="Study spots" className="mt-10 px-5">
        <SectionHeader title="Study spots" to="/study" linkLabel="All study spots" />
        <p className="mt-1 text-sm text-muted-foreground">Outlets, seats and how loud it gets.</p>
        <ul className="mt-2 divide-y divide-border border-t border-border">
          {studySpots.map((cafe) => (
            <StudySpotRow key={cafe.id} cafe={cafe} hour={hour} />
          ))}
        </ul>
      </section>

      <section aria-label="Gatherings and events" className="mt-10 px-5">
        <SectionHeader title="Gatherings & events" to="/events" linkLabel="All events" />
        <p className="mt-1 text-sm text-muted-foreground">Pop-ups, live music and meetups coming up.</p>
        <ul className="mt-2 divide-y divide-border border-t border-border">
          {events.map((event) => (
            <EventRow key={event.id} event={event} />
          ))}
        </ul>
      </section>

      <section aria-label="All cafés" className="mt-10 px-5">
        <SectionHeader title="All cafés" />
        <p className="mt-1 text-sm text-muted-foreground">
          {chosen ? `Best for ${PURPOSE_LABEL[chosen]} first, by your friends’ scores.` : "Every café and its three-line signature."}
        </p>
        <ul className="mt-2 divide-y divide-border border-t border-border">
          {allCafes.map((cafe) => (
            <li key={cafe.id}>
              <Link
                to="/cafe/$cafeId"
                params={{ cafeId: cafe.id }}
                className="grid min-h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{cafe.name}</span>
                  <span className="block truncate text-sm text-muted-foreground">{cafe.neighborhood}</span>
                </span>
                <Signature lists={state.lists} cafeId={cafe.id} />
              </Link>
            </li>
          ))}
        </ul>
        <div className="pt-4">
          <SignatureKey />
        </div>
      </section>
    </>
  );
}

function Answer({ state, purpose, hour }: { state: AppState; purpose: Purpose; hour: number }) {
  const list = state.lists[purpose];
  // My own picks, best first, leaving out places I did not like.
  const mine = flatList({ ...list, disliked: [] })
    .map((id) => getCafe(id))
    .filter((c): c is Cafe => c !== undefined);
  const friendsTop = [...CAFES].sort(
    (a, b) => (friendTake(b.id, purpose).score ?? 0) - (friendTake(a.id, purpose).score ?? 0),
  )[0];
  const pick = mine[0] ?? friendsTop;
  if (!pick) return null;
  const fromMine = mine.length > 0;
  const next = mine.slice(1, 3);

  return (
    <section aria-label="Where to go" className="px-5 pt-6">
      <p className="text-sm text-muted-foreground">
        {fromMine ? (
          <>
            Your <span className="font-mono">#1</span> for {DOING[purpose]}
          </>
        ) : (
          `You have not ranked any yet — your friends’ top pick for ${DOING[purpose]}`
        )}
      </p>
      <Link to="/cafe/$cafeId" params={{ cafeId: pick.id }} className="mt-1 block">
        <span className="block text-[2rem] font-semibold leading-tight tracking-tight underline decoration-1 underline-offset-[6px]">
          {pick.name}
        </span>
        <span className="mt-1 block text-muted-foreground">{pick.neighborhood}</span>
      </Link>
      <p className="mt-3">{decidingFact(pick, purpose, hour)}</p>
      <MiniBusy busy={pick.busy} hour={hour} className="mt-2" />

      {next.length > 0 && (
        <>
          <h2 className="mt-6 text-xs font-medium uppercase tracking-wider text-muted-foreground">Next on your list</h2>
          <ul className="mt-1 divide-y divide-border border-y border-border">
            {next.map((cafe, i) => (
              <li key={cafe.id}>
                <Link
                  to="/cafe/$cafeId"
                  params={{ cafeId: cafe.id }}
                  className="grid min-h-16 grid-cols-[1.25rem_minmax(0,1fr)] items-start gap-3 py-3"
                >
                  <span className="pt-1 font-mono text-xs text-muted-foreground">{i + 2}</span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{cafe.name}</span>
                    <span className="block truncate text-sm text-muted-foreground">
                      {decidingFact(cafe, purpose, hour)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
      <Link
        to="/spots"
        search={{ list: purpose }}
        className="mt-1 inline-flex min-h-11 items-center text-sm underline underline-offset-4"
      >
        See your full {PURPOSE_LABEL[purpose]} list
      </Link>
    </section>
  );
}
