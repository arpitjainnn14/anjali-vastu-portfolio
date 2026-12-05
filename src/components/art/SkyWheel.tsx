import { skyChart } from '@/content/shared';
import { PauseWhenReduced } from './PauseWhenReduced';

/**
 * The hero's sky wheel: the 27 nakshatras on the outer ring (a tick between
 * each, a larger dot at the start of each group of nine), the twelve houses in
 * Devanagari numerals inside, planets on tilted orbits, the sun and a crescent
 * moon. Her portrait sits in the middle (Hero.tsx lays it over), so the
 * planets pass behind her.
 *
 * What moves (globals.css, "The sky graphics"):
 *   - the rings turn slowly (.sky-spin);
 *   - a marigold light steps from one nakshatra to the next once a second,
 *     the way the Moon walks through them (.nak-step);
 *   - the nakshatra dots twinkle, each on its own beat (.twinkle);
 *   - the sun's rays turn (.sun-rays) and the crescent floats (.float);
 *   - three planets travel their orbits (SVG <animateMotion>).
 * All of it holds still under reduced motion; PauseWhenReduced stops the
 * SMIL orbits, which CSS cannot reach. Decorative: aria-hidden.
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

/* The first nakshatra's segment of the outer ring; .nak-step turns it on. */
const [o0, o1, i1, i0] = [at(292, 0), at(292, NAKSHATRA), at(250, NAKSHATRA), at(250, 0)];
const nakshatraLight = `M${o0.x} ${o0.y}A292 292 0 0 1 ${o1.x} ${o1.y}L${i1.x} ${i1.y}A250 250 0 0 0 ${i0.x} ${i0.y}Z`;

/* An ellipse about the centre as a path, for the planets to travel. */
const orbit = (rx: number, ry: number) =>
  `M${C - rx} ${C}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0`;

const ORBITS = [
  { d: orbit(290, 110), tilt: -24, dur: '18s', planet: <circle r="16" fill="var(--color-cobalt)" /> },
  {
    d: orbit(270, 70), tilt: 32, dur: '26s',
    planet: (
      <g>
        <ellipse rx="25" ry="8" fill="none" stroke="var(--color-ink)" strokeWidth="2" transform="rotate(-20)" />
        <circle r="12" fill="var(--color-marigold)" stroke="var(--color-ink)" strokeWidth="1.5" />
      </g>
    ),
  },
  { d: orbit(250, 150), tilt: 70, dur: '13s', planet: <circle r="10" fill="var(--color-card)" stroke="var(--color-ink)" strokeWidth="2" /> },
];

const SUN = { x: 505, y: 110 };
const sunRays = Array.from({ length: 12 }, (_, i) => {
  const a = (i * 30 * Math.PI) / 180;
  return {
    x1: r1(SUN.x + 72 * Math.cos(a)), y1: r1(SUN.y + 72 * Math.sin(a)),
    x2: r1(SUN.x + 90 * Math.cos(a)), y2: r1(SUN.y + 90 * Math.sin(a)),
  };
});

export function SkyWheel({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={className}>
      <PauseWhenReduced />
      <svg viewBox="0 0 600 600" className="block h-auto w-full overflow-visible">
        <circle cx={C} cy={C} r="292" fill="var(--color-warm)" />

        <g className="sky-spin">
          <path className="nak-step" d={nakshatraLight} fill="var(--color-marigold)" />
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
              <circle
                key={i}
                className="twinkle"
                cx={d.x}
                cy={d.y}
                r={d.big ? 5 : 2.5}
                style={{ animationDelay: `${-((i * 7) % 27) * 0.37}s` }}
              />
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

        <g className="sun-rays" stroke="var(--color-marigold)" strokeWidth="5" strokeLinecap="round">
          {sunRays.map((ray, i) => (
            <line key={i} {...ray} />
          ))}
        </g>
        <circle cx={SUN.x} cy={SUN.y} r="62" fill="var(--color-marigold)" />

        {ORBITS.map(({ d, tilt, dur, planet }) => (
          <g key={dur} transform={`rotate(${tilt} ${C} ${C})`}>
            <path d={d} fill="none" stroke="var(--color-cobalt)" strokeWidth="1.2" strokeDasharray="3 6" />
            <g>
              {planet}
              <animateMotion dur={dur} repeatCount="indefinite" path={d} />
            </g>
          </g>
        ))}

        <path className="float" d="M96 520a46 46 0 1 0 40-70a36 36 0 1 1-40 70z" fill="var(--color-cobalt)" />
      </svg>
    </div>
  );
}
