import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, ChevronRight, Search, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Loading, PurposeDot, Score } from "@/components/purpose";
import { CAFES, decidingFact, getCafe } from "@/lib/cafes";
import {
  answerInsertion,
  autoPurpose,
  currentOpponent,
  estimatedComparisons,
  listSize,
  rankOf,
  rankedCafeIds,
  scoreOf,
  scoresUnlocked,
  startInsertion,
  toUnlock,
  type Answer,
  type Insertion,
  type Placement,
} from "@/lib/ranking";
import { recordVisit, useAppState } from "@/lib/store";
import {
  BUCKETS,
  BUCKET_LABEL,
  COMPARE_PROMPT,
  PURPOSES,
  PURPOSE_LABEL,
  type AppState,
  type Bucket,
  type Purpose,
  type WouldReturn,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/rank")({
  validateSearch: (search: Record<string, unknown>): { cafe?: string } => {
    const cafe = search["cafe"];
    return typeof cafe === "string" && getCafe(cafe) ? { cafe } : {};
  },
  head: () => ({
    meta: [
      { title: "Rank a visit — One Piece Café" },
      { name: "description", content: "Rank a café visit for Study, Social or Grab-and-go in about three taps." },
      { property: "og:title", content: "Rank a visit — One Piece Café" },
      { property: "og:description", content: "Rank a café visit for Study, Social or Grab-and-go in about three taps." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RankPage,
});

function RankPage() {
  const state = useAppState();
  const { cafe } = Route.useSearch();
  if (!state) return <Loading />;
  return <RankFlow state={state} initialCafe={cafe ?? null} />;
}

type Step = "cafe" | "purpose" | "like" | "compare" | "extras" | "done";

const RETURN_OPTIONS: { value: WouldReturn; label: string }[] = [
  { value: "yes", label: "Yes" },
  { value: "maybe", label: "Maybe" },
  { value: "no", label: "No" },
];

const DRINK_IDEAS = ["Matcha latte", "Latte", "Cold brew", "Drip coffee", "Tea"];

function RankFlow({ state, initialCafe }: { state: AppState; initialCafe: string | null }) {
  const navigate = useNavigate();
  const [initialAuto] = useState(() => (initialCafe ? autoPurpose(state.visits) : null));
  const [step, setStep] = useState<Step>(initialCafe ? (initialAuto ? "like" : "purpose") : "cafe");
  const [cafeId, setCafeId] = useState<string | null>(initialCafe);
  const [purpose, setPurpose] = useState<Purpose | null>(initialAuto);
  const [autoFiled, setAutoFiled] = useState(initialAuto !== null);
  const [bucket, setBucket] = useState<Bucket | null>(null);
  const [insertion, setInsertion] = useState<Insertion | null>(null);
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [drink, setDrink] = useState("");
  const [wouldReturn, setWouldReturn] = useState<WouldReturn | null>(null);
  const [newStamp, setNewStamp] = useState(false);

  function pickCafe(id: string) {
    const auto = autoPurpose(state.visits);
    setCafeId(id);
    setPurpose(auto);
    setAutoFiled(auto !== null);
    setStep(auto ? "like" : "purpose");
  }

  function pickPurpose(p: Purpose) {
    setPurpose(p);
    setAutoFiled(false);
    setStep("like");
  }

  function finishPlacement(p: Purpose, b: Bucket, ins: Insertion) {
    setPlacements((prev) => [...prev.filter((x) => x.purpose !== p), { purpose: p, bucket: b, index: ins.index }]);
    setInsertion(null);
    setStep("extras");
  }

  function pickBucket(b: Bucket) {
    if (!cafeId || !purpose) return;
    // Only cafés in the same purpose list and the same like-bucket are compared.
    const ins = startInsertion(state.lists[purpose][b].filter((id) => id !== cafeId));
    setBucket(b);
    if (ins.done) finishPlacement(purpose, b, ins);
    else {
      setInsertion(ins);
      setStep("compare");
    }
  }

  function answer(a: Answer) {
    if (!insertion || !purpose || !bucket) return;
    const next = answerInsertion(insertion, a);
    if (next.done) finishPlacement(purpose, bucket, next);
    else setInsertion(next);
  }

  function finish() {
    if (!cafeId || placements.length === 0) return;
    setNewStamp(!rankedCafeIds(state.lists).includes(cafeId));
    recordVisit({ cafeId, placements, drink: drink.trim() || null, wouldReturn });
    setStep("done");
  }

  const cafe = cafeId ? getCafe(cafeId) : undefined;

  if (step === "cafe" || !cafe) {
    return <PickCafe state={state} onPick={pickCafe} onBack={() => void navigate({ to: "/" })} />;
  }

  if (step === "purpose" || !purpose) {
    return (
      <StepShell
        eyebrow={cafe.name}
        title="What was this visit for?"
        onBack={placements.length > 0 ? () => setStep("extras") : () => setStep("cafe")}
      >
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {PURPOSES.map((p) => (
            <li key={p}>
              <button type="button" onClick={() => pickPurpose(p)} className="flex min-h-16 w-full items-center gap-3 text-left">
                <PurposeDot purpose={p} />
                <span className="flex-1 text-lg">{PURPOSE_LABEL[p]}</span>
                <ChevronRight aria-hidden="true" className="size-5 text-muted-foreground" strokeWidth={1.5} />
              </button>
            </li>
          ))}
        </ul>
      </StepShell>
    );
  }

  if (step === "like") {
    return (
      <StepShell
        eyebrow={cafe.name}
        title="Did you like it?"
        onBack={() => setStep(placements.length > 0 ? "extras" : autoFiled ? "cafe" : "purpose")}
      >
        <p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground">
          <PurposeDot purpose={purpose} />
          {autoFiled ? (
            <>
              <span>Filed under {PURPOSE_LABEL[purpose]}</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setStep("purpose")}
                className="-my-3 inline-flex min-h-11 items-center text-foreground underline underline-offset-4"
              >
                change
              </button>
            </>
          ) : (
            <span>For {PURPOSE_LABEL[purpose]}</span>
          )}
        </p>
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {BUCKETS.map((b) => (
            <li key={b}>
              <button type="button" onClick={() => pickBucket(b)} className="flex min-h-16 w-full items-center gap-3 text-left">
                <span className="flex-1 text-lg">{BUCKET_LABEL[b]}</span>
                <ChevronRight aria-hidden="true" className="size-5 text-muted-foreground" strokeWidth={1.5} />
              </button>
            </li>
          ))}
        </ul>
      </StepShell>
    );
  }

  if (step === "compare" && insertion) {
    const opponentId = currentOpponent(insertion);
    const opponent = opponentId ? getCafe(opponentId) : undefined;
    const opponentRank = opponentId ? rankOf(state.lists[purpose], opponentId) : null;
    const estimate = Math.max(estimatedComparisons(insertion.opponents.length), insertion.asked + 1);
    // Rendered only after hydration, so reading the clock here is safe.
    const hour = new Date().getHours();
    return (
      <div className="flex h-dvh flex-col">
        <div className="flex items-center justify-between px-2 pt-2">
          <button type="button" aria-label="Back" onClick={() => setStep("like")} className="grid size-11 place-items-center">
            <ArrowLeft aria-hidden="true" className="size-5" strokeWidth={1.5} />
          </button>
          <p className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground">
            <PurposeDot purpose={purpose} />
            <span className="font-sans">{PURPOSE_LABEL[purpose]}</span>
            {insertion.asked + 1} of about {estimate}
          </p>
          <Link to="/" aria-label="Close" className="grid size-11 place-items-center">
            <X aria-hidden="true" className="size-5" strokeWidth={1.5} />
          </Link>
        </div>
        <h1 className="px-5 pb-5 pt-2 text-[2.5rem] font-semibold leading-[1.05] tracking-tight">
          {COMPARE_PROMPT[purpose]}
        </h1>

        <button
          type="button"
          onClick={() => answer("new")}
          className="flex flex-1 flex-col justify-center gap-1 border-y border-border bg-card px-5 text-left active:bg-secondary"
        >
          <span className="text-xs uppercase tracking-wider text-muted-foreground">This visit</span>
          <span className="text-xl font-semibold tracking-tight">{cafe.name}</span>
          <span className="text-sm text-muted-foreground">{decidingFact(cafe, purpose, hour)}</span>
        </button>
        <button
          type="button"
          onClick={() => answer("existing")}
          className="flex flex-1 flex-col justify-center gap-1 border-b border-border px-5 text-left active:bg-secondary"
        >
          <span className="text-xs uppercase tracking-wider text-muted-foreground">
            {opponentRank ? (
              <>
                Your <span className="font-mono">#{opponentRank}</span> for {PURPOSE_LABEL[purpose]}
              </>
            ) : (
              "On your list"
            )}
          </span>
          <span className="text-xl font-semibold tracking-tight">{opponent?.name ?? ""}</span>
          <span className="text-sm text-muted-foreground">{opponent ? decidingFact(opponent, purpose, hour) : ""}</span>
        </button>

        <div className="flex items-center justify-center gap-6 px-5 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <button type="button" onClick={() => answer("tie")} className="min-h-11 px-2 text-sm text-muted-foreground">
            Too close to call
          </button>
          <button type="button" onClick={() => answer("skip")} className="min-h-11 px-2 text-sm text-muted-foreground">
            Skip
          </button>
        </div>
      </div>
    );
  }

  if (step === "done") {
    const first = placements[0];
    return (
      <div className="flex min-h-dvh flex-col px-5 pb-8 pt-16">
        <span className="grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground">
          <Check aria-hidden="true" className="size-5" strokeWidth={1.5} />
        </span>
        <p className="mt-6 text-sm text-muted-foreground">Ranked</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">{cafe.name}</h1>

        <ul className="mt-6 divide-y divide-border border-y border-border">
          {placements.map((p) => {
            const list = state.lists[p.purpose];
            const rank = rankOf(list, cafe.id);
            const score = scoreOf(list, cafe.id);
            const unlocked = scoresUnlocked(list);
            const remaining = toUnlock(list);
            return (
              <li key={p.purpose} className="py-4">
                <div className="flex items-center gap-3">
                  <PurposeDot purpose={p.purpose} />
                  <p className="flex-1">
                    Landed at <span className="font-mono font-medium">#{rank}</span> of{" "}
                    <span className="font-mono">{listSize(list)}</span> in {PURPOSE_LABEL[p.purpose]}
                  </p>
                  {unlocked && score !== null && <Score purpose={p.purpose} value={score} className="text-lg" />}
                </div>
                {!unlocked && (
                  <p className="mt-1 pl-5 text-sm text-muted-foreground">
                    Rank <span className="font-mono">{remaining}</span> more to unlock scores.
                  </p>
                )}
              </li>
            );
          })}
        </ul>

        {state.gameMode && newStamp && (
          <p className="mt-4 text-sm text-muted-foreground">New stamp added to your Café Passport.</p>
        )}

        <div className="mt-auto flex flex-col gap-2 pt-10">
          <Link
            to="/spots"
            search={first ? { list: first.purpose } : {}}
            className="flex min-h-12 items-center justify-center rounded-xl bg-primary px-4 font-medium text-primary-foreground"
          >
            See my {first ? PURPOSE_LABEL[first.purpose] : ""} list
          </Link>
          <Link
            to="/cafe/$cafeId"
            params={{ cafeId: cafe.id }}
            className="flex min-h-12 items-center justify-center rounded-xl border border-border px-4 font-medium"
          >
            View café
          </Link>
        </div>
      </div>
    );
  }

  // extras
  const rankedPurposes = placements.map((p) => p.purpose);
  const otherPurposes = PURPOSES.filter((p) => !rankedPurposes.includes(p));
  return (
    <StepShell eyebrow={cafe.name} title="Anything to add?">
      <p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground">
        Ranked for {rankedPurposes.map((p) => PURPOSE_LABEL[p]).join(", ")}. Everything below is optional.
      </p>

      <div className="mt-8">
        <label htmlFor="drink" className="text-sm font-medium">
          What did you drink?
        </label>
        <input
          id="drink"
          value={drink}
          onChange={(e) => setDrink(e.target.value)}
          maxLength={60}
          autoComplete="off"
          placeholder="e.g. Iced matcha latte"
          className="mt-2 h-12 w-full rounded-lg border border-border bg-card px-3 text-base placeholder:text-muted-foreground"
        />
        <div className="mt-2 flex flex-wrap gap-2">
          {DRINK_IDEAS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDrink(d)}
              className="min-h-11 rounded-lg border border-border px-3 text-sm text-muted-foreground"
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <fieldset className="mt-8">
        <legend className="text-sm font-medium">Would return?</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {RETURN_OPTIONS.map((o) => (
            <button
              key={o.value}
              type="button"
              aria-pressed={wouldReturn === o.value}
              onClick={() => setWouldReturn(wouldReturn === o.value ? null : o.value)}
              className={cn(
                "min-h-11 rounded-lg border text-sm",
                wouldReturn === o.value
                  ? "border-foreground bg-primary font-medium text-primary-foreground"
                  : "border-border bg-card",
              )}
            >
              {o.label}
            </button>
          ))}
        </div>
      </fieldset>

      {otherPurposes.length > 0 && (
        <div className="mt-8">
          <h2 className="text-sm font-medium">Also rank for another purpose?</h2>
          <ul className="mt-2 divide-y divide-border border-y border-border">
            {otherPurposes.map((p) => (
              <li key={p}>
                <button type="button" onClick={() => pickPurpose(p)} className="flex min-h-12 w-full items-center gap-3 text-left">
                  <PurposeDot purpose={p} />
                  <span className="flex-1">{PURPOSE_LABEL[p]}</span>
                  <ChevronRight aria-hidden="true" className="size-5 text-muted-foreground" strokeWidth={1.5} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        type="button"
        onClick={finish}
        className="mt-auto flex min-h-12 w-full items-center justify-center rounded-xl bg-primary px-4 font-medium text-primary-foreground"
      >
        Done
      </button>
    </StepShell>
  );
}

function StepShell({
  eyebrow,
  title,
  onBack,
  children,
}: {
  eyebrow?: string;
  title: string;
  onBack?: () => void;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <div className="flex items-center justify-between px-2 pt-2">
        {onBack ? (
          <button type="button" aria-label="Back" onClick={onBack} className="grid size-11 place-items-center">
            <ArrowLeft aria-hidden="true" className="size-5" strokeWidth={1.5} />
          </button>
        ) : (
          <span className="size-11" />
        )}
        <Link to="/" aria-label="Close" className="grid size-11 place-items-center">
          <X aria-hidden="true" className="size-5" strokeWidth={1.5} />
        </Link>
      </div>
      <div className="flex flex-1 flex-col gap-0 px-5 pb-8 pt-2">
        {eyebrow && <p className="text-sm text-muted-foreground">{eyebrow}</p>}
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">{title}</h1>
        {children}
        <div className="min-h-6" />
      </div>
    </div>
  );
}

function PickCafe({ state, onPick, onBack }: { state: AppState; onPick: (id: string) => void; onBack: () => void }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const results = CAFES.filter(
    (c) => q === "" || c.name.toLowerCase().includes(q) || c.neighborhood.toLowerCase().includes(q),
  );
  return (
    <StepShell title="Which café?" onBack={onBack}>
      <div className="relative mt-5">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          strokeWidth={1.5}
        />
        <input
          type="search"
          aria-label="Search cafés"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search cafés"
          className="h-12 w-full rounded-lg border border-border bg-card pl-9 pr-3 text-base placeholder:text-muted-foreground"
        />
      </div>
      {results.length === 0 ? (
        <p className="py-8 text-sm text-muted-foreground">No cafés match “{query}”.</p>
      ) : (
        <ul className="mt-3 divide-y divide-border">
          {results.map((c) => {
            const inLists = PURPOSES.filter((p) => rankOf(state.lists[p], c.id) !== null);
            return (
              <li key={c.id}>
                <button type="button" onClick={() => onPick(c.id)} className="flex min-h-16 w-full items-center gap-3 py-2 text-left">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{c.name}</span>
                    <span className="block truncate text-sm text-muted-foreground">
                      {c.neighborhood}
                      {inLists.length > 0 && ` · ranked for ${inLists.map((p) => PURPOSE_LABEL[p]).join(", ")}`}
                    </span>
                  </span>
                  <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" strokeWidth={1.5} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </StepShell>
  );
}
