import { createFileRoute, Link } from "@tanstack/react-router";
import { GameRing } from "@/components/GameRing";
import { MiniBusy } from "@/components/MiniBusy";
import { Loading, PURPOSE_BG, PurposeDot, Score, Signature, SignatureKey } from "@/components/purpose";
import { getCafe } from "@/lib/cafes";
import { UNLOCK_AT, flatList, listSize, scoreOf, scoresUnlocked, toUnlock } from "@/lib/ranking";
import { useAppState } from "@/lib/store";
import { BUCKETS, PURPOSES, PURPOSE_LABEL, parsePurpose, type AppState, type Bucket, type Purpose } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/spots")({
  validateSearch: (search: Record<string, unknown>): { list?: Purpose } => {
    const list = parsePurpose(search["list"]);
    return list ? { list } : {};
  },
  head: () => ({
    meta: [
      { title: "My spots — One Piece Café" },
      { name: "description", content: "Your cafés ranked three ways: for Study, Social and Grab-and-go." },
      { property: "og:title", content: "My spots — One Piece Café" },
      { property: "og:description", content: "Your cafés ranked three ways: for Study, Social and Grab-and-go." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SpotsPage,
});

const GROUP_LABEL: Record<Bucket, string> = { liked: "Liked", fine: "Fine", disliked: "Not for me" };

function SpotsPage() {
  const { list } = Route.useSearch();
  const purpose = list ?? "study";
  const state = useAppState();

  return (
    <div>
      <header className="px-5 pt-8">
        <h1 className="text-2xl font-semibold tracking-tight">My spots</h1>
      </header>

      <div role="tablist" aria-label="Ranking purpose" className="mt-4 flex border-b border-border px-5">
        {PURPOSES.map((p) => (
          <Link
            key={p}
            to="/spots"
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
                        <span className="flex flex-col items-end gap-2 pt-1">
                          {unlocked && score !== null && <Score purpose={purpose} value={score} className="text-sm" />}
                          <Signature lists={state.lists} cafeId={id} />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
          <div className="pt-5">
            <SignatureKey />
          </div>
        </>
      )}
    </section>
  );
}
