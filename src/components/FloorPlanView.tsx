import type { FloorPlan } from "@/lib/floorplans";

export function FloorPlanView({ plan }: { plan: FloorPlan }) {
  return (
    <figure>
      <svg
        viewBox="0 0 320 220"
        role="img"
        aria-label={`Top-down floor plan: ${plan.seats.length} seats, ${plan.outlets.length} outlets, one restroom`}
        className="block w-full"
      >
        <rect x={6} y={6} width={308} height={208} rx={6} className="fill-card stroke-foreground" strokeWidth={1.5} />
        <line x1={plan.door.x} x2={plan.door.x + plan.door.w} y1={214} y2={214} className="stroke-card" strokeWidth={4} />
        <text x={plan.door.x + plan.door.w / 2} y={207} textAnchor="middle" className="fill-muted-foreground" fontSize={9}>
          Entrance
        </text>

        <rect
          x={plan.counter.x}
          y={plan.counter.y}
          width={plan.counter.w}
          height={plan.counter.h}
          rx={4}
          className="fill-secondary stroke-muted-foreground"
          strokeWidth={1}
        />
        <text
          x={plan.counter.x + plan.counter.w / 2}
          y={plan.counter.y + plan.counter.h / 2 + 3.5}
          textAnchor="middle"
          className="fill-foreground"
          fontSize={10}
        >
          Counter
        </text>

        {plan.tables.map((t, i) => (
          <rect key={`t${i}`} x={t.x} y={t.y} width={t.w} height={t.h} rx={3} className="fill-background stroke-muted-foreground" strokeWidth={1} />
        ))}
        {plan.seats.map((s, i) => (
          <rect key={`s${i}`} x={s.x} y={s.y} width={12} height={12} rx={3} className="fill-card stroke-muted-foreground" strokeWidth={1} />
        ))}

        <rect x={plan.restroom.x} y={plan.restroom.y} width={plan.restroom.w} height={plan.restroom.h} rx={4} className="fill-foreground" />
        <text
          x={plan.restroom.x + plan.restroom.w / 2}
          y={plan.restroom.y + plan.restroom.h / 2 + 3.5}
          textAnchor="middle"
          className="fill-background"
          fontSize={10}
          fontWeight={500}
        >
          Restroom
        </text>

        {plan.outlets.map((o, i) => (
          <g key={`o${i}`}>
            <circle cx={o.x} cy={o.y} r={7} className="fill-foreground" />
            <path
              d={`M${o.x + 1} ${o.y - 4.5} L${o.x - 3} ${o.y + 1} L${o.x} ${o.y + 1} L${o.x - 1} ${o.y + 4.5} L${o.x + 3} ${o.y - 1} L${o.x} ${o.y - 1} Z`}
              className="fill-card"
            />
          </g>
        ))}
      </svg>

      <ul className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
        <li className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-block size-3 rounded-[3px] border border-muted-foreground bg-card" />
          Seat · <span className="font-mono">{plan.seats.length}</span>
        </li>
        <li className="inline-flex items-center gap-1.5 text-foreground">
          <span aria-hidden="true" className="inline-block size-3 rounded-full bg-foreground" />
          Outlet · <span className="font-mono">{plan.outlets.length}</span>
        </li>
        <li className="inline-flex items-center gap-1.5 text-foreground">
          <span aria-hidden="true" className="inline-block h-3 w-4 rounded-[3px] bg-foreground" />
          Restroom
        </li>
      </ul>
      <figcaption className="mt-2 text-xs text-muted-foreground">Layout set by owner, may change.</figcaption>
    </figure>
  );
}
