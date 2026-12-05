import { skyChart } from '@/content/shared';

/**
 * The hero's sky wheel: the 27 nakshatras on the outer ring (a tick between
 * each, a larger dot at the start of each group of nine), the twelve houses in
 * Devanagari numerals inside, a planet on a dotted orbit, the sun and a
 * crescent moon. Her portrait sits in the middle (Hero.tsx lays it over).
 *
 * The rings turn very slowly one way and the orbit the other (`.sky-spin`,
 * `.sky-orbit` in globals.css), pure CSS, still under reduced motion.
 * Decorative: aria-hidden.
 *
 * Coordinates are rounded so the server-rendered markup is stable.
 */

const C = 300;
const r1 = (n: number) => Math.round(n * 10) / 10;
const at = (radius: number, degrees: number) => {
  const a = ((degrees - 90) * Math.PI) / 180;
  return { x: r1(C + radius * Math.cos(a)), y: r1(C + radius * Math.sin(a)) };
};

const NAKSHATRA = 360 / 27;
const nakshatraTicks = Array.from({ length: 27 }, (_, i) => [at(250, i * NAKSHATRA), at(292, i * NAKSHATRA)]);
const nakshatraDots = Array.from({ length: 27 }, (_, i) => ({ ...at(271, (i + 0.5) * NAKSHATRA), big: i % 9 === 0 }));
const houseTicks = Array.from({ length: 12 }, (_, i) => [at(205, i * 30), at(250, i * 30)]);
const houseLabels = skyChart.houses.map((label, i) => ({ label, ...at(228, i * 30 + 15) }));

export function SkyWheel({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 600" aria-hidden="true" className={`h-auto w-full overflow-visible ${className}`}>
      <circle cx={C} cy={C} r="292" fill="var(--color-warm)" />
      <circle cx="505" cy="110" r="62" fill="var(--color-marigold)" />

      <g className="sky-spin">
        <g fill="none" stroke="var(--color-ink)" strokeWidth="1.5">
          <circle cx={C} cy={C} r="292" />
          <circle cx={C} cy={C} r="250" />
          <circle cx={C} cy={C} r="205" />
          {[...nakshatraTicks, ...houseTicks].map(([a, b], i) => (
            <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
          ))}
        </g>
        <g fill="var(--color-cobalt)">
          {nakshatraDots.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={d.big ? 5 : 2.5} />
          ))}
        </g>
        <g
          fill="var(--color-ink)"
          fontFamily="var(--font-tiro-deva), serif"
          fontSize="17"
          textAnchor="middle"
          dominantBaseline="central"
        >
          {houseLabels.map((h) => (
            <text key={h.label} x={h.x} y={h.y}>
              {h.label}
            </text>
          ))}
        </g>
      </g>

      <g className="sky-orbit">
        <ellipse
          cx={C} cy={C} rx="290" ry="110"
          fill="none" stroke="var(--color-cobalt)" strokeWidth="1.2" strokeDasharray="3 6"
          transform={`rotate(-24 ${C} ${C})`}
        />
        <circle cx="35" cy="417" r="13" fill="var(--color-cobalt)" />
        <circle cx="565" cy="183" r="8" fill="var(--color-marigold)" stroke="var(--color-ink)" strokeWidth="1.5" />
      </g>

      <path d="M96 520a46 46 0 1 0 40-70a36 36 0 1 1-40 70z" fill="var(--color-cobalt)" />
    </svg>
  );
}
