import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Loading } from "@/components/purpose";
import { StudySpotRow } from "@/components/rows";
import { CAFES, friendTake } from "@/lib/cafes";
import { cn } from "@/lib/utils";

type Only = "quiet" | "outlets";

export const Route = createFileRoute("/study")({
  validateSearch: (search: Record<string, unknown>): { only?: Only } => {
    const only = search["only"];
    return only === "quiet" || only === "outlets" ? { only } : {};
  },
  head: () => ({
    meta: [
      { title: "Study spots — One Piece Café" },
      { name: "description", content: "Cafés for studying around IIT and Chicago: outlets, seats, noise and how busy they are right now." },
      { property: "og:title", content: "Study spots — One Piece Café" },
      { property: "og:description", content: "Cafés for studying around IIT and Chicago: outlets, seats, noise and how busy they are right now." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StudyPage,
});

function StudyPage() {
  const { only } = Route.useSearch();
  const hydrated = useHydrated();
  const cafes = [...CAFES]
    .filter((c) => (only === "quiet" ? c.noise === "quiet" : only === "outlets" ? c.outlets >= 5 : true))
    .sort((a, b) => (friendTake(b.id, "study").score ?? 0) - (friendTake(a.id, "study").score ?? 0));

  const chip = (active: boolean) =>
    cn(
      "inline-flex min-h-11 shrink-0 items-center rounded-lg border px-3 text-sm",
      active ? "border-foreground font-medium text-foreground" : "border-border text-muted-foreground",
    );

  return (
    <div>
      <div className="px-2 pt-2">
        <Link to="/" aria-label="Back to Explore" className="grid size-11 place-items-center">
          <ArrowLeft aria-hidden="true" className="size-5" strokeWidth={1.5} />
        </Link>
      </div>
      <header className="px-5 pt-2">
        <h1 className="text-2xl font-semibold tracking-tight">Study spots</h1>
        <p className="mt-1 text-sm text-muted-foreground">Sorted by how your friends rate them for studying.</p>
      </header>

      <nav aria-label="Filter study spots" className="mt-4 flex gap-2 overflow-x-auto px-5 pb-1">
        <Link to="/study" search={{}} replace aria-current={only ? undefined : "true"} className={chip(!only)}>
          All
        </Link>
        <Link to="/study" search={{ only: "quiet" }} replace aria-current={only === "quiet" ? "true" : undefined} className={chip(only === "quiet")}>
          Quiet rooms
        </Link>
        <Link to="/study" search={{ only: "outlets" }} replace aria-current={only === "outlets" ? "true" : undefined} className={chip(only === "outlets")}>
          5+ outlets
        </Link>
      </nav>

      {hydrated ? (
        <ul className="mt-2 divide-y divide-border px-5">
          {cafes.map((cafe) => (
            <StudySpotRow key={cafe.id} cafe={cafe} hour={new Date().getHours()} />
          ))}
        </ul>
      ) : (
        <Loading />
      )}
    </div>
  );
}
