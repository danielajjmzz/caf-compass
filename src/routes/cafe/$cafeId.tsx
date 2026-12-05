import { createFileRoute, Link, notFound, useCanGoBack, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { BusyBar } from "@/components/BusyBar";
import { FloorPlanView } from "@/components/FloorPlanView";
import { Loading, PurposeDot, Score, Signature } from "@/components/purpose";
import { EventRow } from "@/components/rows";
import { NOISE_LABEL, friendTake, getCafe } from "@/lib/cafes";
import { upcomingEvents } from "@/lib/events";
import { getFloorPlan } from "@/lib/floorplans";
import { listSize, rankOf, scoreOf, scoresUnlocked } from "@/lib/ranking";
import { useAppState } from "@/lib/store";
import { PURPOSES, PURPOSE_LABEL } from "@/lib/types";

export const Route = createFileRoute("/cafe/$cafeId")({
  loader: ({ params }) => {
    const cafe = getCafe(params.cafeId);
    if (!cafe) throw notFound();
    return { name: cafe.name, neighborhood: cafe.neighborhood };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Café not found — One Piece Café" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.name} — One Piece Café`;
    const description = `${loaderData.name} in ${loaderData.neighborhood}: your ranks for Study, Social and Grab-and-go, friends' take, busy hours, floor plan and upcoming events.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: CafePage,
  notFoundComponent: CafeNotFound,
  errorComponent: CafeError,
});

function CafeNotFound() {
  return (
    <div className="px-5 pt-16">
      <h1 className="text-2xl font-semibold tracking-tight">Café not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">That café isn’t in the list.</p>
      <Link to="/" className="mt-6 inline-flex min-h-11 items-center underline underline-offset-4">
        Browse all cafés
      </Link>
    </div>
  );
}

function CafeError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="px-5 pt-16">
      <h1 className="text-2xl font-semibold tracking-tight">This café didn’t load</h1>
      <button
        type="button"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
        className="mt-6 inline-flex min-h-11 items-center underline underline-offset-4"
      >
        Try again
      </button>
    </div>
  );
}

function SectionTitle({ children }: { children: string }) {
  return <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{children}</h2>;
}

function CafePage() {
  const { cafeId } = Route.useParams();
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const state = useAppState();
  const cafe = getCafe(cafeId);
  if (!cafe) return <CafeNotFound />;
  const plan = getFloorPlan(cafe.id);

  return (
    <div>
      <div className="px-2 pt-2">
        <button
          type="button"
          aria-label="Back"
          onClick={() => (canGoBack ? router.history.back() : void router.navigate({ to: "/" }))}
          className="grid size-11 place-items-center"
        >
          <ArrowLeft aria-hidden="true" className="size-5" strokeWidth={1.5} />
        </button>
      </div>
      {plan && (
        <div className="px-5 pt-1">
          <FloorPlanView plan={plan} />
        </div>
      )}
      <header className={plan ? "px-5 pt-6" : "px-5 pt-2"}>
        <h1 className="text-3xl font-semibold tracking-tight">{cafe.name}</h1>
        <p className="mt-1 text-muted-foreground">{cafe.neighborhood}</p>
        <dl className="mt-4 grid grid-cols-3 border-y border-border text-sm">
          <div className="py-3">
            <dt className="text-muted-foreground">Outlets</dt>
            <dd className="font-mono text-lg">{cafe.outlets}</dd>
          </div>
          <div className="border-x border-border px-3 py-3">
            <dt className="text-muted-foreground">Seats</dt>
            <dd className="font-mono text-lg">{cafe.seats}</dd>
          </div>
          <div className="py-3 pl-3">
            <dt className="text-muted-foreground">Noise</dt>
            <dd className="text-base">{NOISE_LABEL[cafe.noise]}</dd>
          </div>
        </dl>
        <Link
          to="/rank"
          search={{ cafe: cafe.id }}
          className="mt-5 inline-flex min-h-11 items-center rounded-xl border border-foreground px-4 text-sm font-medium"
        >
          Rank a visit here
        </Link>
      </header>

      {!state ? (
        <Loading />
      ) : (
        <>
          <section aria-label="Signature" className="mt-8 flex items-center justify-between gap-4 px-5">
            <p className="text-sm text-muted-foreground">
              Its three-line signature: solid is your ranking, dashed is your friends’.
            </p>
            <Signature lists={state.lists} cafeId={cafe.id} className="w-28" />
          </section>

          <section aria-labelledby="my-ranks" className="mt-8 px-5">
            <h2 id="my-ranks" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Your rankings
            </h2>
            <ul className="mt-2 divide-y divide-border border-y border-border">
              {PURPOSES.map((p) => {
                const list = state.lists[p];
                const rank = rankOf(list, cafe.id);
                const score = scoreOf(list, cafe.id);
                return (
                  <li key={p} className="flex min-h-14 items-center gap-3">
                    <PurposeDot purpose={p} />
                    <span className="flex-1">{PURPOSE_LABEL[p]}</span>
                    {rank === null ? (
                      <span className="text-sm text-muted-foreground">Not ranked</span>
                    ) : (
                      <>
                        <span className="text-sm text-muted-foreground">
                          <span className="font-mono text-base font-medium text-foreground">#{rank}</span> of{" "}
                          <span className="font-mono">{listSize(list)}</span>
                        </span>
                        {scoresUnlocked(list) && score !== null && (
                          <Score purpose={p} value={score} className="w-14 justify-end" />
                        )}
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="friends-take" className="mt-8 px-5">
            <h2 id="friends-take" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Friends’ Take
            </h2>
            <ul className="mt-2 divide-y divide-border border-y border-border">
              {PURPOSES.map((p) => {
                const take = friendTake(cafe.id, p);
                return (
                  <li key={p} className="flex min-h-14 items-center gap-3 py-2">
                    <PurposeDot purpose={p} />
                    <span className="min-w-0 flex-1">
                      <span className="block">{PURPOSE_LABEL[p]}</span>
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                        <span>
                          <span className="font-mono">{take.count}</span> {take.count === 1 ? "friend" : "friends"}
                        </span>
                        {take.disagree && (
                          <span className="rounded border border-dashed border-muted-foreground px-1.5 py-0.5 text-xs text-foreground">
                            friends disagree
                          </span>
                        )}
                      </span>
                    </span>
                    {take.score !== null ? (
                      <Score purpose={p} value={take.score} className="text-lg" />
                    ) : (
                      <span className="text-sm text-muted-foreground">No scores yet</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-label="How busy it gets" className="mt-8 px-5">
            <SectionTitle>How busy · 7 am – 9 pm</SectionTitle>
            <div className="mt-3">
              <BusyBar busy={cafe.busy} />
            </div>
          </section>

          <CafeEvents cafeId={cafe.id} />

          {!plan && (
            <section aria-label="Floor plan" className="mt-8 px-5">
              <SectionTitle>Floor plan</SectionTitle>
              <p className="mt-3 rounded-lg border border-dashed border-muted-foreground px-4 py-8 text-center text-sm text-muted-foreground">
                Floor plan coming soon
              </p>
            </section>
          )}
        </>
      )}
    </div>
  );
}

/** Rendered only after hydration (event dates depend on today). */
function CafeEvents({ cafeId }: { cafeId: string }) {
  const events = upcomingEvents(Date.now()).filter((e) => e.cafeId === cafeId);
  return (
    <section aria-label="Gatherings and events" className="mt-8 px-5">
      <SectionTitle>Gatherings & events</SectionTitle>
      {events.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">Nothing announced here yet.</p>
      ) : (
        <ul className="mt-1 divide-y divide-border border-b border-border">
          {events.map((event) => (
            <EventRow key={event.id} event={event} showCafe={false} />
          ))}
        </ul>
      )}
    </section>
  );
}
