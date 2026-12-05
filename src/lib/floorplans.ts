export type Rect = { x: number; y: number; w: number; h: number };
export type Point = { x: number; y: number };

/** Drawn in a 320 × 220 box; the door sits on the bottom wall. */
export type FloorPlan = {
  counter: Rect;
  restroom: Rect;
  door: { x: number; w: number };
  tables: Rect[];
  seats: Point[];
  outlets: Point[];
};

type Group = { tables: Rect[]; seats: Point[] };

function twoTop(x: number, y: number): Group {
  return {
    tables: [{ x, y, w: 24, h: 24 }],
    seats: [
      { x: x - 14, y: y + 6 },
      { x: x + 26, y: y + 6 },
    ],
  };
}

function communal(x: number, y: number, perSide: number): Group {
  const seats: Point[] = [];
  for (let i = 0; i < perSide; i++) {
    seats.push({ x: x + 7 + i * 26, y: y - 15 }, { x: x + 7 + i * 26, y: y + 29 });
  }
  return { tables: [{ x, y, w: perSide * 26, h: 26 }], seats };
}

function windowBar(x: number, y: number, stools: number): Group {
  const seats: Point[] = [];
  for (let i = 0; i < stools; i++) seats.push({ x: x + 14, y: y + 6 + i * 24 });
  return { tables: [{ x, y, w: 10, h: stools * 24 }], seats };
}

function plan(base: Omit<FloorPlan, "tables" | "seats">, groups: Group[]): FloorPlan {
  return {
    ...base,
    tables: groups.flatMap((g) => g.tables),
    seats: groups.flatMap((g) => g.seats),
  };
}

const FLOOR_PLANS: Record<string, FloorPlan> = {
  "paper-tiger": plan(
    {
      counter: { x: 16, y: 16, w: 120, h: 26 },
      restroom: { x: 244, y: 16, w: 60, h: 46 },
      door: { x: 140, w: 40 },
      outlets: [
        { x: 12, y: 82 },
        { x: 12, y: 130 },
        { x: 12, y: 178 },
        { x: 155, y: 113 },
        { x: 308, y: 102 },
        { x: 308, y: 182 },
      ],
    },
    [windowBar(18, 70, 5), communal(90, 100, 5), twoTop(262, 90), twoTop(262, 130), twoTop(262, 170)],
  ),
  "post-card": plan(
    {
      counter: { x: 184, y: 16, w: 120, h: 26 },
      restroom: { x: 16, y: 16, w: 60, h: 46 },
      door: { x: 230, w: 40 },
      outlets: [
        { x: 12, y: 103 },
        { x: 12, y: 173 },
        { x: 92, y: 103 },
        { x: 92, y: 173 },
        { x: 308, y: 92 },
      ],
    },
    [communal(40, 90, 4), communal(40, 160, 4), twoTop(200, 80), twoTop(200, 125), twoTop(270, 80), twoTop(270, 125)],
  ),
  "marshalls-landing": plan(
    {
      counter: { x: 100, y: 16, w: 120, h: 26 },
      restroom: { x: 244, y: 152, w: 60, h: 52 },
      door: { x: 22, w: 40 },
      outlets: [
        { x: 12, y: 72 },
        { x: 12, y: 120 },
        { x: 12, y: 168 },
        { x: 158, y: 93 },
        { x: 308, y: 82 },
      ],
    },
    [windowBar(18, 60, 5), communal(80, 80, 6), twoTop(90, 150), twoTop(150, 150), twoTop(204, 150), twoTop(270, 66), twoTop(270, 104)],
  ),
};

export function getFloorPlan(cafeId: string): FloorPlan | null {
  return FLOOR_PLANS[cafeId] ?? null;
}
