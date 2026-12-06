import { describe, expect, it } from "vitest";
import { CAFES, createSeedState, takeFromScores } from "@/lib/cafes";
import { badges, collections, weeklyStreak } from "@/lib/game";
import {
  answerInsertion,
  applyVisit,
  autoPurpose,
  currentOpponent,
  scoreOf,
  scoresUnlocked,
  startInsertion,
  toUnlock,
} from "@/lib/ranking";
import type { AppState, Purpose, Visit } from "@/lib/types";

const DAY = 86_400_000;
const NOW = new Date(2026, 11, 2, 12).getTime(); // a Wednesday

function visit(purpose: Purpose, daysAgo: number, extra: Partial<Visit> = {}): Visit {
  return { id: `t${daysAgo}`, cafeId: "froth", purpose, drink: null, wouldReturn: null, at: NOW - daysAgo * DAY, ...extra };
}

/** Places `target` by answering honestly against a known true order. */
function place(opponents: string[], trueOrder: string[], target: string) {
  let ins = startInsertion(opponents);
  while (!ins.done) {
    const opp = currentOpponent(ins);
    if (!opp) break;
    ins = answerInsertion(ins, trueOrder.indexOf(target) < trueOrder.indexOf(opp) ? "new" : "existing");
  }
  return ins;
}

describe("head-to-head binary insertion", () => {
  it("lands in the right place in about 3 taps", () => {
    const opponents = ["a", "b", "c", "d", "e", "f", "g"];
    for (let slot = 0; slot <= opponents.length; slot++) {
      const trueOrder = [...opponents];
      trueOrder.splice(slot, 0, "x");
      const ins = place(opponents, trueOrder, "x");
      expect(ins.index).toBe(slot);
      expect(ins.asked).toBeLessThanOrEqual(3);
    }
  });

  it("needs no comparison in an empty bucket", () => {
    expect(startInsertion([])).toMatchObject({ done: true, index: 0, asked: 0 });
  });

  it("puts a too-close-to-call café directly below the one it tied with", () => {
    const ins = answerInsertion(startInsertion(["a", "b", "c"]), "tie");
    expect(ins).toMatchObject({ done: true, index: 2 });
  });

  it("offers another café after a skip and still finishes", () => {
    let ins = startInsertion(["a", "b", "c"]);
    expect(currentOpponent(ins)).toBe("b");
    ins = answerInsertion(ins, "skip");
    expect(ins.done).toBe(false);
    expect(currentOpponent(ins)).not.toBe("b");
    ins = answerInsertion(answerInsertion(ins, "skip"), "skip");
    expect(ins.done).toBe(true);
    expect(ins.asked).toBe(0);
  });
});

describe("scores", () => {
  it("stay hidden until a list has 5 cafés", () => {
    const four = { liked: ["a", "b"], fine: ["c"], disliked: ["d"] };
    expect(scoresUnlocked(four)).toBe(false);
    expect(toUnlock(four)).toBe(1);
    expect(scoresUnlocked({ ...four, fine: ["c", "e"] })).toBe(true);
  });

  it("keep liked above fine above disliked", () => {
    const list = { liked: ["a", "b"], fine: ["c"], disliked: ["d"] };
    const [a, b, c, d] = ["a", "b", "c", "d"].map((id) => scoreOf(list, id) ?? -1);
    expect(a).toBe(10);
    expect(a!).toBeGreaterThan(b!);
    expect(b!).toBeGreaterThan(c!);
    expect(c!).toBeGreaterThan(d!);
    expect(scoreOf(list, "zzz")).toBeNull();
  });
});

describe("auto-filing the purpose", () => {
  it("files automatically only when the last 3 visits share a purpose", () => {
    expect(autoPurpose([visit("grab", 1), visit("grab", 2), visit("grab", 3), visit("study", 4)])).toBe("grab");
    expect(autoPurpose([visit("grab", 1), visit("study", 2), visit("grab", 3)])).toBeNull();
    expect(autoPurpose([visit("grab", 1), visit("grab", 2)])).toBeNull();
  });
});

describe("recording a visit", () => {
  it("only changes the chosen purpose list and bucket", () => {
    const seed = createSeedState(NOW);
    const next = applyVisit(
      seed,
      { cafeId: "wormhole", placements: [{ purpose: "social", bucket: "liked", index: 1 }], drink: "Matcha", wouldReturn: "yes" },
      NOW,
    );
    expect(next.lists.social.liked).toEqual(["bueno-days", "wormhole", "good-ambler"]);
    expect(next.lists.study).toEqual(seed.lists.study);
    expect(next.lists.grab).toEqual(seed.lists.grab);
    expect(next.visits[0]).toMatchObject({ cafeId: "wormhole", purpose: "social", drink: "Matcha" });
  });

  it("moves a café instead of listing it twice when re-ranked", () => {
    const seed = createSeedState(NOW);
    const next = applyVisit(
      seed,
      { cafeId: "starbucks", placements: [{ purpose: "study", bucket: "liked", index: 0 }], drink: null, wouldReturn: null },
      NOW,
    );
    expect(next.lists.study.liked[0]).toBe("starbucks");
    expect(next.lists.study.fine).toEqual(["olive-oak"]);
  });
});

describe("friends' take", () => {
  it("flags disagreement only when scores are far apart", () => {
    expect(takeFromScores([9.2, 5.4, 8.9])).toMatchObject({ count: 3, disagree: true });
    expect(takeFromScores([8.6, 8.9, 8.2])).toMatchObject({ score: 8.6, disagree: false });
    expect(takeFromScores([])).toEqual({ score: null, count: 0, disagree: false });
  });
});

describe("demo data", () => {
  it("has 15 busy hours for each of the 12 cafés and game mode off", () => {
    expect(CAFES).toHaveLength(12);
    for (const cafe of CAFES) expect(cafe.busy).toHaveLength(15);
    expect(createSeedState(NOW).gameMode).toBe(false);
  });
});

describe("game mode progress", () => {
  it("awards purpose badges at 5 cafés and All-Rounder for one café in all 3 lists", () => {
    const seed = createSeedState(NOW);
    const byId = Object.fromEntries(badges(seed.lists).map((b) => [b.id, b]));
    expect(byId["study"]).toMatchObject({ progress: 5, goal: 5 });
    expect(byId["social"]).toMatchObject({ progress: 3 });
    expect(byId["all"]).toMatchObject({ progress: 0 });
    const withAll: AppState = applyVisit(
      seed,
      { cafeId: "starbucks", placements: [{ purpose: "social", bucket: "fine", index: 0 }], drink: null, wouldReturn: null },
      NOW,
    );
    expect(badges(withAll.lists).find((b) => b.id === "all")?.progress).toBe(1);
  });

  it("counts drink collections by café", () => {
    const seed = createSeedState(NOW);
    expect(collections(seed.visits).find((c) => c.id === "matcha")).toMatchObject({ count: 3, goal: 10 });
  });

  it("counts a weekly streak and resets to zero after a missed week", () => {
    expect(weeklyStreak([visit("study", 0), visit("study", 7), visit("study", 14)], NOW)).toBe(3);
    // Nothing yet this week still keeps last week's run.
    expect(weeklyStreak([visit("study", 7), visit("study", 14)], NOW)).toBe(2);
    expect(weeklyStreak([visit("study", 21)], NOW)).toBe(0);
  });
});

describe("saving cafés", () => {
  it("saves a café to the front and removes it when saved again", async () => {
    const { toggleSaved } = await import("@/lib/ranking");
    expect(toggleSaved(["wormhole"], "froth")).toEqual(["froth", "wormhole"]);
    expect(toggleSaved(["froth", "wormhole"], "froth")).toEqual(["wormhole"]);
  });
});

describe("drink calendar", () => {
  it("counts days out, and matcha apart from other drinks, for one month only", async () => {
    const { monthCalendar } = await import("@/lib/game");
    const at = (y: number, m: number, d: number) => new Date(y, m, d, 12).getTime();
    const v = (id: string, when: number, drink: string | null): Visit => ({
      id,
      cafeId: "froth",
      purpose: "grab",
      drink,
      wouldReturn: null,
      at: when,
    });
    const visits = [
      v("a", at(2026, 11, 3), "Iced matcha latte"),
      v("b", at(2026, 11, 3), "Cortado"),
      v("c", at(2026, 11, 9), null),
      v("d", at(2026, 10, 30), "Matcha latte"),
    ];
    const photos = [{ id: "p", at: at(2026, 11, 20), dataUrl: "x", cafeId: null }];
    const cal = monthCalendar(visits, photos, 2026, 11);
    expect(cal.days).toHaveLength(31);
    // 1 December 2026 is a Tuesday: one empty cell in a Monday-first week.
    expect(cal.leading).toBe(1);
    expect(cal.outings).toBe(3);
    expect(cal.matcha).toBe(1);
    expect(cal.coffee).toBe(1);
    expect(cal.days[2]?.visits).toHaveLength(2);
    expect(cal.days[19]?.photos).toHaveLength(1);
  });
});

describe("busyness in plain words", () => {
  it("turns a busy level into seats taken and a label", async () => {
    const { busyLabel, seatsTaken } = await import("@/lib/cafes");
    expect(seatsTaken(24, 9)).toBe(24);
    expect(seatsTaken(24, 6)).toBe(16);
    expect(seatsTaken(24, 0)).toBe(0);
    expect(busyLabel(1)).toBe("Usually not busy");
    expect(busyLabel(6)).toBe("Usually a little busy");
    expect(busyLabel(9)).toBe("Usually as busy as it gets");
  });
});

describe("study facts and events", () => {
  it("matches the floor plan's seat and outlet counts", async () => {
    const { getFloorPlan } = await import("@/lib/floorplans");
    for (const cafe of CAFES) {
      const plan = getFloorPlan(cafe.id);
      if (!plan) continue;
      expect({ id: cafe.id, seats: cafe.seats, outlets: cafe.outlets }).toEqual({
        id: cafe.id,
        seats: plan.seats.length,
        outlets: plan.outlets.length,
      });
    }
  });

  it("only lists events in the future, soonest first, at known cafés", async () => {
    const { upcomingEvents } = await import("@/lib/events");
    const events = upcomingEvents(NOW);
    expect(events.length).toBeGreaterThan(5);
    events.forEach((e, i) => {
      expect(e.date).toBeGreaterThan(NOW);
      expect(CAFES.some((c) => c.id === e.cafeId)).toBe(true);
      if (i > 0) expect(e.date).toBeGreaterThanOrEqual(events[i - 1]!.date);
    });
  });

  it("says 'now' only during opening hours", async () => {
    const { nowPhrase } = await import("@/lib/cafes");
    const busy = CAFES[0]!.busy;
    expect(nowPhrase(busy, 15)).toMatch(/ now$/);
    expect(nowPhrase(busy, 23)).toMatch(/ at 9 pm$/);
  });
});
