import { createFileRoute, Link } from "@tanstack/react-router";
import { PurposeDot, Score } from "@/components/purpose";
import { CAFES, friendTake } from "@/lib/cafes";
import { PURPOSES, PURPOSE_LABEL, parsePurpose, type Purpose } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/explore")({
  validateSearch: (search: Record<string, unknown>): { purpose?: Purpose } => {
    const purpose = parsePurpose(search["purpose"]);
    return purpose ? { purpose } : {};
  },
  head: () => ({
    meta: [
      { title: "Explore cafés — One Piece Café" },
      { name: "description", content: "Browse Chicago and IIT-area cafés by what they are best for: Study, Social or Grab-and-go." },
      { property: "og:title", content: "Explore cafés — One Piece Café" },
      { property: "og:description", content: "Browse Chicago and IIT-area cafés by what they are best for: Study, Social or Grab-and-go." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ExplorePage,
});

function ExplorePage() {
  const { purpose } = Route.useSearch();
  const cafes = purpose
    ? [...CAFES].sort((a, b) => (friendTake(b.id, purpose).score ?? 0) - (friendTake(a.id, purpose).score ?? 0))
    : CAFES;

  const chip = (active: boolean) =>
    cn(
      "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border px-3 text-sm",
      active ? "border-foreground font-medium text-foreground" : "border-border text-muted-foreground",
    );

  return (
    <div>
      <header className="px-5 pt-8">
        <h1 className="text-2xl font-semibold tracking-tight">Explore</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {purpose ? `Best for ${PURPOSE_LABEL[purpose]}, by your friends’ scores.` : "Cafés around IIT and Chicago, with your friends’ scores."}
        </p>
      </header>

      <nav aria-label="Filter by purpose" className="mt-4 flex gap-2 overflow-x-auto px-5 pb-1">
        <Link to="/explore" search={{}} replace aria-current={purpose ? undefined : "true"} className={chip(!purpose)}>
          All
        </Link>
        {PURPOSES.map((p) => (
          <Link
            key={p}
            to="/explore"
            search={{ purpose: p }}
            replace
            aria-current={p === purpose ? "true" : undefined}
            className={chip(p === purpose)}
          >
            <PurposeDot purpose={p} />
            {PURPOSE_LABEL[p]}
          </Link>
        ))}
      </nav>

      <ul className="mt-2 divide-y divide-border px-5">
        {cafes.map((cafe) => {
          const take = purpose ? friendTake(cafe.id, purpose) : null;
          return (
            <li key={cafe.id}>
              <Link
                to="/cafe/$cafeId"
                params={{ cafeId: cafe.id }}
                className="grid min-h-[72px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{cafe.name}</span>
                  <span className="block truncate text-sm text-muted-foreground">{cafe.neighborhood}</span>
                  {!purpose && (
                    <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      {PURPOSES.map((p) => {
                        const t = friendTake(cafe.id, p);
                        return (
                          <span key={p} className="inline-flex items-center gap-1.5">
                            <PurposeDot purpose={p} />
                            {PURPOSE_LABEL[p]}{" "}
                            <span className="font-mono text-foreground">{t.score !== null ? t.score.toFixed(1) : "–"}</span>
                          </span>
                        );
                      })}
                    </span>
                  )}
                </span>
                {purpose && take && (
                  <span className="text-right">
                    {take.score !== null ? (
                      <Score purpose={purpose} value={take.score} className="text-lg" />
                    ) : (
                      <span className="text-sm text-muted-foreground">No scores</span>
                    )}
                    <span className="block text-xs text-muted-foreground">
                      <span className="font-mono">{take.count}</span> {take.count === 1 ? "friend" : "friends"}
                    </span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
