import { Link, useLocation } from "@tanstack/react-router";
import { Bookmark, Compass, Plus, User } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { to: "/", label: "Explore", icon: Compass, also: ["/study", "/events"] },
  { to: "/spots", label: "My spots", icon: Bookmark, also: [] },
  { to: "/profile", label: "Me", icon: User, also: [] },
] as const;

export function BottomNav() {
  const pathname = useLocation({ select: (l) => l.pathname });
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 mx-auto max-w-md">
      <Link
        to="/rank"
        className="pointer-events-auto absolute -top-16 right-4 inline-flex h-12 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground"
      >
        <Plus aria-hidden="true" className="size-4" strokeWidth={1.5} />
        Rank
      </Link>
      <nav
        aria-label="Main"
        className="pointer-events-auto flex border-t border-border bg-card pb-[env(safe-area-inset-bottom)]"
      >
        {ITEMS.map(({ to, label, icon: Icon, also }) => {
          const active =
            (to === "/" ? pathname === "/" : pathname.startsWith(to)) || also.some((path) => pathname.startsWith(path));
          return (
            <Link
              key={to}
              to={to}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-xs",
                active ? "font-medium text-foreground" : "text-muted-foreground",
              )}
            >
              {active && <span aria-hidden="true" className="absolute inset-x-6 top-0 h-0.5 bg-foreground" />}
              <Icon aria-hidden="true" className="size-5" strokeWidth={1.5} />
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
