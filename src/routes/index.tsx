import { createFileRoute, Link } from "@tanstack/react-router";
import { GameRing } from "@/components/GameRing";
import { Loading, PURPOSE_BG, PurposeDot, Score } from "@/components/purpose";
import { getCafe } from "@/lib/cafes";
import { UNLOCK_AT, flatList, listSize, scoreOf, scoresUnlocked, toUnlock } from "@/lib/ranking";
import { useAppState } from "@/lib/store";
import { PURPOSES, PURPOSE_LABEL, parsePurpose, type AppState, type Purpose } from "@/lib/types";
import { cn } from "@/lib/utils";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { list?: Purpose } => {
    const list = parsePurpose(search["list"]);
    return list ? { list } : {};
  },
  head: () => ({
    meta: [
      { title: "Your lists — One Piece Café" },
      {
        name: "description",
        content: "Your café rankings for Study, Social and Grab-and-go, built from quick head-to-head picks.",
      },
      { property: "og:title", content: "Your lists — One Piece Café" },
      {
        property: "og:description",
        content: "Your café rankings for Study, Social and Grab-and-go, built from quick head-to-head picks.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ListsPage,
});

function ListsPage() {
  const { list } = Route.useSearch();
  const purpose = list ?? "study";
  const state = useAppState();

  return (
    <div>
      <header className="px-5 pt-8">
        <p className="text-sm text-muted-foreground">One Piece Café</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Your lists</h1>
      </header>

      <div role="tablist" aria-label="Ranking purpose" className="mt-5 flex border-b border-border px-5">
        {PURPOSES.map((p) => (
          <Link
            key={p}
            to="/"
            search={{ list: p }}
            replace
            role="tab"
            aria-selected={p === purpose}
            className={cn(
              "relative flex min-h-12 flex-1 items-center justify-center gap-2 text-sm",
              p === purpose ? "font-medium text-foreground" : "text-muted-foreground",
            )}
          >
            <PurposeDot purpose={p} />
            {PURPOSE_LABEL[p]}
            {p === purpose && (
              <span aria-hidden="true" className={cn("absolute inset-x-0 -bottom-px h-0.5", PURPOSE_BG[p])} />
            )}
          </Link>
        ))}
      </div>

      {state ? <RankedList state={state} purpose={purpose} /> : <Loading />}
    </div>
  );
}

function RankedList({ state, purpose }: { state: AppState; purpose: Purpose }) {
  const list = state.lists[purpose];
  const ids = flatList(list);
  const unlocked = scoresUnlocked(list);
  const remaining = toUnlock(list);
  const size = listSize(list);

  return (
    <section aria-label={`${PURPOSE_LABEL[purpose]} ranking`} className="px-5">
      {!unlocked && (
        <div className="flex items-center gap-3 pt-4">
          {state.gameMode && <GameRing purpose={purpose} value={size} max={UNLOCK_AT} />}
          <div className="min-w-0 flex-1">
            <p className="text-sm text-muted-foreground">
              Rank <span className="font-mono text-foreground">{remaining}</span> more to unlock scores.
            </p>
            <div
              role="progressbar"
              aria-label="Progress to unlocking scores"
              aria-valuemin={0}
              aria-valuemax={UNLOCK_AT}
              aria-valuenow={size}
              className="mt-2 h-0.5 w-full bg-border"
            >
              <div className={cn("h-full", PURPOSE_BG[purpose])} style={{ width: `${(size / UNLOCK_AT) * 100}%` }} />
            </div>
          </div>
        </div>
      )}

      {ids.length === 0 ? (
        <p className="py-10 text-sm text-muted-foreground">
          Nothing ranked for {PURPOSE_LABEL[purpose]} yet. Tap “Rank” after your next visit.
        </p>
      ) : (
        <ol className="mt-2 divide-y divide-border">
          {ids.map((id, i) => {
            const cafe = getCafe(id);
            const score = scoreOf(list, id);
            return (
              <li key={id}>
                <Link
                  to="/cafe/$cafeId"
                  params={{ cafeId: id }}
                  className="grid min-h-[72px] grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-3 py-3"
                >
                  <span className="font-mono text-3xl leading-none tracking-tight tabular-nums">{i + 1}</span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{cafe?.name ?? id}</span>
                    <span className="block truncate text-sm text-muted-foreground">{cafe?.neighborhood}</span>
                  </span>
                  {unlocked && score !== null && <Score purpose={purpose} value={score} className="text-lg" />}
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
