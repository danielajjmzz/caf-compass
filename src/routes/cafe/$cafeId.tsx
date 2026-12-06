import { createFileRoute, Link, notFound, useCanGoBack, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowLeft, MapPin } from "lucide-react";
import { AddPhoto } from "@/components/AddPhoto";
import { BusyBar } from "@/components/BusyBar";
import { CafeMap } from "@/components/CafeMap";
import { FloorPlanView } from "@/components/FloorPlanView";
import { Loading, PurposeDot, Score, ScoreKey, ScoreTable } from "@/components/purpose";
import { EventRow, SaveButton } from "@/components/rows";
import { NOISE_LABEL, friendTake, getCafe, mapsUrl } from "@/lib/cafes";
import { upcomingEvents } from "@/lib/events";
import { getFloorPlan } from "@/lib/floorplans";
import { cafePhotos } from "@/lib/photos";
import { listSize, rankOf, scoreOf, scoresUnlocked } from "@/lib/ranking";
import { useAppState } from "@/lib/store";
import { PURPOSES, PURPOSE_LABEL, type DrinkPhoto } from "@/lib/types";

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
    const description = `${loaderData.name} in ${loaderData.neighborhood}: scores for Study, Social and Grab-and-go, photos, a map, busy hours, floor plan and upcoming events.`;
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
      <header className="px-5 pt-2">
        <h1 className="text-3xl font-semibold tracking-tight">{cafe.name}</h1>
        <p className="mt-1 text-muted-foreground">{cafe.neighborhood}</p>
        <p className="mt-1 flex items-start gap-1.5 text-sm">
          <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
          {cafe.address}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            to="/rank"
            search={{ cafe: cafe.id }}
            className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground"
          >
            Rank a visit here
          </Link>
          {state && <SaveButton cafeId={cafe.id} name={cafe.name} saved={state.saved.includes(cafe.id)} withLabel />}
        </div>
      </header>

      {!state ? (
        <Loading />
      ) : (
        <>
          <section aria-label="Scores" className="mt-8 px-5">
            <SectionTitle>Scores</SectionTitle>
            <ScoreTable lists={state.lists} cafeId={cafe.id} size="lg" className="mt-3 border-y border-border py-4" />
            <div className="pt-2">
              <ScoreKey />
            </div>
          </section>

          <CafePhotos cafeId={cafe.id} name={cafe.name} mine={state.photos.filter((p) => p.cafeId === cafe.id)} canAdd={state.gameMode} />

          <section aria-label="Location" className="mt-8 px-5">
            <SectionTitle>Where it is</SectionTitle>
            <CafeMap pins={[cafe]} label={`Map showing ${cafe.name}`} className="mt-3 h-48" />
            <p className="mt-3">{cafe.address}</p>
            <a
              href={mapsUrl(cafe)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
            >
              Open in Google Maps
            </a>
          </section>

          <section aria-label="How busy it gets" className="mt-6 px-5">
            <SectionTitle>How busy · 7 am – 9 pm</SectionTitle>
            <div className="mt-3">
              <BusyBar busy={cafe.busy} seats={cafe.seats} />
            </div>
          </section>

          <section aria-label="Study facts and floor plan" className="mt-8 px-5">
            <SectionTitle>Inside</SectionTitle>
            <dl className="mt-2 grid grid-cols-3 border-y border-border text-sm">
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
            {plan ? (
              <div className="mt-4">
                <FloorPlanView plan={plan} />
              </div>
            ) : (
              <p className="mt-4 rounded-lg border border-dashed border-muted-foreground px-4 py-8 text-center text-sm text-muted-foreground">
                Floor plan coming soon
              </p>
            )}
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

          <CafeEvents cafeId={cafe.id} />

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

function CafePhotos({ cafeId, name, mine, canAdd }: { cafeId: string; name: string; mine: DrinkPhoto[]; canAdd: boolean }) {
  const samples = cafePhotos(cafeId);
  const tile = "block size-36 rounded-lg object-cover";
  return (
    <section aria-label="Photos" className="mt-8">
      <div className="px-5">
        <SectionTitle>Photos</SectionTitle>
      </div>
      <ul className="mt-3 flex gap-2 overflow-x-auto px-5 pb-1">
        {mine.map((p) => (
          <li key={p.id} className="shrink-0">
            <img src={p.dataUrl} alt={`Your photo at ${name}`} width={144} height={144} className={tile} />
            <span className="mt-1 block text-xs font-medium">You</span>
          </li>
        ))}
        {samples.map((p) => (
          <li key={p.id} className="shrink-0">
            <img src={p.src} alt={p.alt} width={144} height={144} loading="lazy" className={tile} />
            <span className="mt-1 block text-xs text-muted-foreground">{p.by}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 px-5 text-xs text-muted-foreground">Sample photos for now, until people can upload their own.</p>
      {canAdd && (
        <div className="mt-3 px-5">
          <AddPhoto cafeId={cafeId} at={() => Date.now()} label="Add your drink photo" />
        </div>
      )}
    </section>
  );
}
