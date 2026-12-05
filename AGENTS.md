<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- All app data lives in the browser: `src/lib/store.ts` (localStorage via `useSyncExternalStore`). `useAppState()` is `null` on the server and during hydration, so pages render a placeholder until it is set. Why: no backend, and no hydration mismatch.
- Rules that decide ranks, scores, auto-filing and game progress are pure functions in `src/lib/ranking.ts` and `src/lib/game.ts`, tested in `src/test/ranking.test.ts`. Why: components stay presentational and the rules stay testable.
- Seeded cafés, friends, busy hours and the demo state live in `src/lib/cafes.ts`; floor plans in `src/lib/floorplans.ts`. Why: one place to swap demo content for real data.
- Café events live in `src/lib/events.ts`, dated relative to today, so anything showing them or the current hour renders only after hydration (`useAppState()` or `useHydrated()`). Why: clock-dependent content must not mismatch the server render.
- Café and event rows shared by several screens live in `src/components/rows.tsx`. Why: Now, Study spots, Events and the café page show the same rows.
- The bottom nav and the "+ Rank" button live in `src/routes/__root.tsx` and are hidden on `/rank`. Why: the rank flow is full-screen.
- Purpose colors are only applied through `src/components/purpose.tsx`, always beside a text label. Why: color is never the only signal.
