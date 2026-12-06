# Café Compass

Build a mobile-first web app called "One Piece Café" (working name): a café ranking app for students and people who study or work in cafés. It works like Beli's head-to-head ranking, but every café gets THREE separate rankings by purpose: Study, Social, Grab-and-go. Our user testing showed people answer "Which was better for studying?" faster and more confidently than "Which was better?" (3.1s vs 4.8s per comparison, 8% vs 22% "too close to call").

No backend: use localStorage and seeded demo data. No login (one demo user). Mobile-first, works on a phone browser.

SCREENS
1. Lists (home): segmented tabs Study / Social / Grab-and-go. Each shows my ranked cafés: big rank number, café name, neighborhood, score. Scores are hidden until that list has 5 cafés; before that show the order plus a thin progress bar "Rank 2 more to unlock scores."
2. Rank a visit (from a floating "+ Rank" button):
   a. Pick a café (search the seeded list).
   b. "What was this visit for?" Study / Social / Grab-and-go. If my last 3 visits were all the same purpose, skip this and file it there automatically with a small "Filed under Grab-and-go · change" link.
   c. "Did you like it?" Liked it / It was fine / Didn't like it.
   d. Head-to-head comparisons ONLY against cafés in that same purpose list and same like-bucket, using binary insertion (~3 taps): "Better for studying?" Full-screen split, tap a half. "Too close to call" and "Skip" as quiet text buttons.
   e. Optional: note the drink and "Would return?". Then "Also rank for another purpose?" (optional).
   f. Confirmation showing where it landed.
3. Café profile: name, neighborhood, my rank in each purpose list. Friends' Take: a score per purpose from friends' rankings, number of friends, and a dashed "friends disagree" tag when scores are far apart (never red). A busy bar: one bar per hour 7am–9pm, height = how busy, colored by the most common reason people are there, with a one-line summary ("3 pm: busy, mostly friends catching up — better for meeting than focus"). A simple top-down floor plan showing seats, outlets (highlighted) and the restroom (highlighted), with "Layout set by owner, may change."
4. Explore: seeded cafés filterable by purpose (can be simple).
5. Profile: my stats, settings, and a "Game mode" toggle (off by default).

GAME MODE (optional, off by default; turning it off hides all game UI, keeps progress): Café Passport stamps for each ranked café; purpose badges (Study Scout, Social Butterfly, Quick Sip at 5 cafés each; All-Rounder for one café ranked in all 3); score-unlock progress ring; drink collections ("Matcha Tour 3/10"); weekly (not daily) visit streak that resets quietly. No leaderboards, no guilt or loss language, no notifications, never adds steps to ranking.

VISUAL DESIGN — clean, minimal, sleek; must NOT look like Beli:
- Fonts: Geist for text, Geist Mono for all numbers (scores, ranks, times).
- Colors: background #FAFAF8, surface #FFFFFF, ink #111311, muted #6B6F6A, hairlines #E7E7E3. The only colors are the three purpose colors, used small (dots, 2px underlines, thin bars): Study #405952, Social #7E52C9, Grab-and-go #B07A12. No red, no blue, no gradients.
- No circular score badges; scores are plain mono numbers with a small purpose dot. Lists use hairline dividers, no cards, no shadows, no photos in lists. Corners ≤12px. Lucide line icons at 1.5px. Bottom nav: Lists, Explore, Profile + floating black "+ Rank" button. No activity feed.
- Accessibility: WCAG AA contrast (text 4.5:1, small marks 3:1), never color alone (always a text label), visible focus, 44px touch targets, prefers-reduced-motion.

DEMO DATA: ~12 Chicago / IIT-area cafés like (1.starbucks, 2.dunkin, 3. match|a(loop), 4.bueno days, 5. post card, 6. paper tiger cafe 7. good ambler 8.Olive and Oak, 9.Froth, 10.marshall's landing, 11. wormhole 12. Metric by mili), 4–5 fake friends with rankings, made-up hourly busyness, hard-coded floor plans for 2–3 cafés (others show "Floor plan coming soon"). Add a hidden "Reset demo" button in Settings.

Build order: Lists + Rank flow first and make sure it works end to end, then Café profile, then Explore, then Game mode.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/e0dd9df2-ed10-4445-b0a6-c97e45a491dc).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
