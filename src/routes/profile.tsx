import { createFileRoute } from "@tanstack/react-router";
import { Check, ChevronDown } from "lucide-react";
import { useState } from "react";
import { DrinkCalendar } from "@/components/DrinkCalendar";
import { GameRing } from "@/components/GameRing";
import { Loading, PURPOSE_BG, PurposeDot } from "@/components/purpose";
import { CAFES } from "@/lib/cafes";
import { badges, collections, weeklyStreak } from "@/lib/game";
import { UNLOCK_AT, listSize, rankedCafeIds } from "@/lib/ranking";
import { resetDemo, setGameMode, useAppState } from "@/lib/store";
import { PURPOSES, PURPOSE_LABEL, type AppState } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Me — One Piece Café" },
      { name: "description", content: "Your café stats, settings and the optional Game mode." },
      { property: "og:title", content: "Me — One Piece Café" },
      { property: "og:description", content: "Your café stats, settings and the optional Game mode." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const state = useAppState();
  return (
    <div>
      <header className="px-5 pt-8">
        <h1 className="text-2xl font-semibold tracking-tight">Me</h1>
        <p className="mt-1 text-sm text-muted-foreground">Demo student · saved on this device only</p>
      </header>
      {state ? <ProfileBody state={state} /> : <Loading />}
    </div>
  );
}

const sectionTitle = "text-xs font-medium uppercase tracking-wider text-muted-foreground";

function ProfileBody({ state }: { state: AppState }) {
  const [advanced, setAdvanced] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const ranked = rankedCafeIds(state.lists);

  return (
    <>
      <section aria-labelledby="stats" className="mt-8 px-5">
        <h2 id="stats" className={sectionTitle}>
          My stats
        </h2>
        <dl className="mt-2 grid grid-cols-2 border-y border-border">
          <div className="border-r border-border py-4">
            <dt className="text-sm text-muted-foreground">Cafés ranked</dt>
            <dd className="mt-1 font-mono text-3xl tabular-nums">{ranked.length}</dd>
          </div>
          <div className="py-4 pl-4">
            <dt className="text-sm text-muted-foreground">Visits logged</dt>
            <dd className="mt-1 font-mono text-3xl tabular-nums">{state.visits.length}</dd>
          </div>
        </dl>
        <dl className="divide-y divide-border border-b border-border">
          {PURPOSES.map((p) => (
            <div key={p} className="flex min-h-12 items-center gap-3">
              <PurposeDot purpose={p} />
              <dt className="flex-1">{PURPOSE_LABEL[p]} list</dt>
              <dd className="font-mono tabular-nums">{listSize(state.lists[p])}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="settings" className="mt-8 px-5">
        <h2 id="settings" className={sectionTitle}>
          Settings
        </h2>
        <div className="mt-2 border-y border-border">
          <div className="flex min-h-16 items-center gap-4 py-3">
            <div className="min-w-0 flex-1">
              <p id="game-mode-label" className="font-medium">
                Game mode
              </p>
              <p className="text-sm text-muted-foreground">
                A drink photo diary, stamps, badges and collections. Optional — your progress is kept either way.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={state.gameMode}
              aria-labelledby="game-mode-label"
              onClick={() => setGameMode(!state.gameMode)}
              className="grid h-11 w-14 shrink-0 place-items-center"
            >
              <span
                className={cn(
                  "flex h-6 w-11 items-center rounded-xl border px-0.5 transition-colors",
                  state.gameMode ? "border-foreground bg-primary" : "border-muted-foreground bg-card",
                )}
              >
                <span
                  className={cn(
                    "size-4.5 rounded-full transition-transform",
                    state.gameMode ? "translate-x-5 bg-primary-foreground" : "translate-x-0 bg-muted-foreground",
                  )}
                />
              </span>
              <span className="sr-only">{state.gameMode ? "On" : "Off"}</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          aria-expanded={advanced}
          onClick={() => {
            setAdvanced(!advanced);
            setConfirming(false);
          }}
          className="mt-1 flex min-h-11 w-full items-center justify-between text-sm text-muted-foreground"
        >
          Advanced
          <ChevronDown aria-hidden="true" className={cn("size-4", advanced && "rotate-180")} strokeWidth={1.5} />
        </button>
        {advanced && (
          <div className="pb-2">
            {confirming ? (
              <div className="flex flex-wrap items-center gap-2">
                <p className="w-full text-sm">Replace your rankings, visits, saved cafés and photos with the original demo data?</p>
                <button
                  type="button"
                  onClick={() => {
                    resetDemo();
                    setConfirming(false);
                    setAdvanced(false);
                  }}
                  className="min-h-11 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
                >
                  Yes, reset
                </button>
                <button type="button" onClick={() => setConfirming(false)} className="min-h-11 rounded-lg border border-border px-4 text-sm">
                  Cancel
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => setConfirming(true)} className="min-h-11 rounded-lg border border-border px-4 text-sm">
                Reset demo
              </button>
            )}
          </div>
        )}
      </section>

      {state.gameMode && <GameSection state={state} rankedIds={ranked} />}
    </>
  );
}

function GameSection({ state, rankedIds }: { state: AppState; rankedIds: string[] }) {
  // Rendered only after hydration, so reading the clock here is safe.
  const streak = weeklyStreak(state.visits, Date.now());
  return (
    <section aria-labelledby="game" className="mt-8 px-5">
      <h2 id="game" className={sectionTitle}>
        Game mode
      </h2>

      <h3 className="mt-5 font-medium">Drink diary</h3>
      <p className="mt-1 text-sm text-muted-foreground">Snap your drink and watch the month fill in.</p>
      <div className="mt-2">
        <DrinkCalendar visits={state.visits} photos={state.photos} />
      </div>

      <h3 className="mt-8 flex items-baseline justify-between font-medium">
        Café Passport
        <span className="font-mono text-sm text-muted-foreground">
          {rankedIds.length}/{CAFES.length}
        </span>
      </h3>
      <ul className="mt-3 grid grid-cols-3 gap-2">
        {CAFES.map((c) => {
          const stamped = rankedIds.includes(c.id);
          return (
            <li
              key={c.id}
              className={cn(
                "flex min-h-20 flex-col justify-between rounded-lg border p-2 text-xs",
                stamped ? "border-foreground bg-card text-foreground" : "border-dashed border-muted-foreground text-muted-foreground",
              )}
            >
              <span className="flex items-center gap-1">
                {stamped && <Check aria-hidden="true" className="size-3.5" strokeWidth={1.5} />}
                {stamped ? "Stamped" : "Open"}
              </span>
              <span className="font-medium leading-tight">{c.name}</span>
            </li>
          );
        })}
      </ul>

      <h3 className="mt-8 font-medium">Badges</h3>
      <ul className="mt-2 divide-y divide-border border-y border-border">
        {badges(state.lists).map((b) => {
          const earned = b.progress >= b.goal;
          return (
            <li key={b.id} className="flex min-h-14 items-center gap-3 py-2">
              <span className="min-w-0 flex-1">
                <span className="block">{b.name}</span>
                <span className="block text-sm text-muted-foreground">{b.detail}</span>
              </span>
              <span className="text-right text-sm">
                <span className="font-mono tabular-nums">
                  {b.progress}/{b.goal}
                </span>
                {earned && <span className="block text-xs font-medium">Earned</span>}
              </span>
            </li>
          );
        })}
      </ul>

      <h3 className="mt-8 font-medium">Score unlocks</h3>
      <ul className="mt-3 grid grid-cols-3 gap-2">
        {PURPOSES.map((p) => {
          const size = listSize(state.lists[p]);
          return (
            <li key={p} className="flex flex-col items-center gap-2 text-center text-xs">
              <GameRing purpose={p} value={size} max={UNLOCK_AT} size={56} />
              <span>{PURPOSE_LABEL[p]}</span>
              <span className="text-muted-foreground">{size >= UNLOCK_AT ? "Scores unlocked" : "In progress"}</span>
            </li>
          );
        })}
      </ul>

      <h3 className="mt-8 font-medium">Drink collections</h3>
      <ul className="mt-2 divide-y divide-border border-y border-border">
        {collections(state.visits).map((c) => (
          <li key={c.id} className="py-3">
            <p className="flex items-baseline justify-between">
              {c.name}
              <span className="font-mono text-sm tabular-nums">
                {Math.min(c.count, c.goal)}/{c.goal}
              </span>
            </p>
            <div className="mt-2 h-0.5 bg-border">
              <div className={cn("h-full", PURPOSE_BG.study)} style={{ width: `${(Math.min(c.count, c.goal) / c.goal) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>

      <h3 className="mt-8 font-medium">Weekly rhythm</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        {streak > 0 ? (
          <>
            <span className="font-mono text-foreground">{streak}</span> {streak === 1 ? "week" : "weeks"} in a row with a
            café visit.
          </>
        ) : (
          "A new run starts with your next café visit."
        )}
      </p>
    </section>
  );
}
