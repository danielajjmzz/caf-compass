import { createFileRoute, Link } from "@tanstack/react-router";
import { GameRing } from "@/components/GameRing";
import { MiniBusy } from "@/components/MiniBusy";
import { Bookmark } from "lucide-react";
import { Loading, PURPOSE_BG, PurposeDot, Score, ScoreKey, ScoreTable } from "@/components/purpose";
import { CafeRow } from "@/components/rows";
import { getCafe, type Cafe } from "@/lib/cafes";
import { UNLOCK_AT, flatList, listSize, scoreOf, scoresUnlocked, toUnlock } from "@/lib/ranking";
import { useAppState } from "@/lib/store";
import { BUCKETS, PURPOSES, PURPOSE_LABEL, parsePurpose, type AppState, type Bucket, type Purpose } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/spots")({
  validateSearch: (search: Record<string, unknown>): { list?: Purpose | "saved" } => {
    if (search["list"] === "saved") return { list: "saved" };
    const list = parsePurpose(search["list"]);
    return list ? { list } : {};
  },
  head: () => ({
    meta: [
      { title: "My spots — One Piece Café" },
      { name: "description", content: "Your cafés ranked three ways — for Study, Social and Grab-and-go — plus the ones you saved for later." },
      { property: "og:title", content: "My spots — One Piece Café" },
      { property: "og:description", content: "Your cafés ranked three ways — for Study, Social and Grab-and-go — plus the ones you saved for later." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SpotsPage,
});

const GROUP_LABEL: Record<Bucket, string> = { liked: "Liked", fine: "Fine", disliked: "Not for me" };

function SpotsPage() {
  const { list } = Route.useSearch();
  const tab = list ?? "study";
  const state = useAppState();

  return (
    <div>
      <header className="px-5 pt-8">
        <h1 className="text-2xl font-semibold tracking-tight">My spots</h1>
      </header>

      <div role="tablist" aria-label="Your lists" className="mt-4 flex border-b border-border px-5">
        {PURPOSES.map((p) => (
          <Link
            key={p}
            to="/spots"
            search={{ list: p }}
            replace
            role="tab"
            aria-selected={p === tab}
            className={cn(
              "relative flex min-h-12 shrink-0 grow items-center justify-center gap-1.5 whitespace-nowrap px-1 text-[13px]",
              p === tab ? "font-medium text-foreground" : "text-muted-foreground",
            )}
          >
            <PurposeDot purpose={p} />
            {PURPOSE_LABEL[p]}
            {p === tab && (
              <span aria-hidden="true" className={cn("absolute inset-x-0 -bottom-px h-0.5", PURPOSE_BG[p])} />
            )}
          </Link>
        ))}
        <Link
          to="/spots"
          search={{ list: "saved" }}
          replace
          role="tab"
          aria-selected={tab === "saved"}
          className={cn(
            "relative flex min-h-12 shrink-0 grow items-center justify-center gap-1.5 whitespace-nowrap px-1 text-[13px]",
            tab === "saved" ? "font-medium text-foreground" : "text-muted-foreground",
          )}
        >
          <Bookmark aria-hidden="true" className="size-3.5" strokeWidth={1.5} />
          Saved
          {tab === "saved" && <span aria-hidden="true" className="absolute inset-x-0 -bottom-px h-0.5 bg-foreground" />}
        </Link>
      </div>

      {!state ? <Loading /> : tab === "saved" ? <SavedList state={state} /> : <RankedList state={state} purpose={tab} />}
    </div>
  );
}

function RankedList({ state, purpose }: { state: AppState; purpose: Purpose }) {
  const list = state.lists[purpose];
  const order = flatList(list);
  const unlocked = scoresUnlocked(list);
  const remaining = toUnlock(list);
  const size = listSize(list);
  // Rendered only after hydration, so reading the clock here is safe.
  const hour = new Date().getHours();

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

      {order.length === 0 ? (
        <p className="py-10 text-sm text-muted-foreground">
          Nothing ranked for {PURPOSE_LABEL[purpose]} yet. Tap “Rank” after your next visit.
        </p>
      ) : (
        <>
          {BUCKETS.filter((b) => list[b].length > 0).map((b) => (
            <div key={b} className="pt-6">
              <h2 className="flex items-baseline justify-between border-b border-foreground pb-2 text-sm font-medium">
                {GROUP_LABEL[b]}
                <span className="font-mono text-xs text-muted-foreground">{list[b].length}</span>
              </h2>
              <ol className="divide-y divide-border" start={order.indexOf(list[b][0] ?? "") + 1}>
                {list[b].map((id) => {
                  const cafe = getCafe(id);
                  const score = scoreOf(list, id);
                  return (
                    <li key={id}>
                      <Link
                        to="/cafe/$cafeId"
                        params={{ cafeId: id }}
                        className="grid min-h-[72px] grid-cols-[1.25rem_minmax(0,1fr)_auto] items-start gap-3 py-3"
                      >
                        <span className="pt-1 font-mono text-xs tabular-nums text-muted-foreground">
                          {order.indexOf(id) + 1}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{cafe?.name ?? id}</span>
                          <span className="block truncate text-sm text-muted-foreground">{cafe?.neighborhood}</span>
                          {cafe && <MiniBusy busy={cafe.busy} hour={hour} className="mt-1.5" />}
                        </span>
                        <span className="pt-1">
                          {unlocked && score !== null && <Score purpose={purpose} value={score} className="text-sm" />}
                        </span>
                        <span aria-hidden="true" />
                        <ScoreTable lists={state.lists} cafeId={id} className="col-span-2" />
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
          <div className="pt-5">
            <ScoreKey />
          </div>
        </>
      )}
    </section>
  );
}

function SavedList({ state }: { state: AppState }) {
  const cafes = state.saved.map((id) => getCafe(id)).filter((c): c is Cafe => c !== undefined);
  if (cafes.length === 0) {
    return (
      <p className="px-5 py-10 text-sm text-muted-foreground">
        Nothing saved yet. Tap the bookmark on any café to keep it here for later.
      </p>
    );
  }
  return (
    <section aria-label="Saved cafés" className="px-5 pt-2">
      <ul className="divide-y divide-border">
        {cafes.map((cafe) => (
          <CafeRow key={cafe.id} cafe={cafe} lists={state.lists} saved />
        ))}
      </ul>
      <div className="pt-4">
        <ScoreKey />
      </div>
    </section>
  );
}
