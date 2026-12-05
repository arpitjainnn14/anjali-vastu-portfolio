import { skyChart } from '@/content/shared';

/**
 * The smaller graphics that run down the page, all drawn from the subject:
 *
 *   GrahaTicker   the nine grahas, running in a marigold band.
 *   LoShu         the Lo Shu square (every line adds to 15), for numerology.
 *   VastuCompass  the eight directions over a 3×3 plan, for Vastu.
 *   MoonPhases    the moon from Amavasya to Purnima, as a divider.
 *   SunRays       a turning sun, behind the closing call (coloured by currentColor).
 *   Crescent      a large crescent, behind the testimonials.
 *   Star          the four-point star the ticker uses as a separator.
 *
 * All decorative (aria-hidden); the words around them carry the meaning.
 */

const r1 = (n: number) => Math.round(n * 10) / 10;

export function Star({ size = 22, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M11 0L13 9L22 11L13 13L11 22L9 13L0 11L9 9Z" fill="currentColor" />
    </svg>
  );
}

/**
 * Two identical runs side by side, sliding left by one run's width
 * (`.ticker-track` in globals.css): seamless, compositor-only. Holds still
 * under reduced motion.
 */
export function GrahaTicker({ className = '' }: { className?: string }) {
  const run = (hidden: boolean) => (
    <div className="flex shrink-0 items-center gap-7 pr-7" aria-hidden={hidden || undefined}>
      {skyChart.grahas.map((name) => (
        <span key={name} className="flex items-center gap-7">
          <span>{name}</span>
          <Star className="text-cobalt" />
        </span>
      ))}
    </div>
  );
  return (
    <div
      aria-hidden="true"
      className={`overflow-hidden border-y-2 border-ink bg-marigold text-ink ${className}`}
    >
      <div className="ticker-track flex w-max py-4 font-deva text-[26px] leading-none whitespace-nowrap md:py-5 md:text-[34px]">
        {run(false)}
        {run(true)}
      </div>
    </div>
  );
}

/** The Lo Shu square. The 9 and the 1, the square's spine, are marigold; the 5 at the centre is white. */
const LO_SHU = [4, 9, 2, 3, 5, 7, 8, 1, 6];

export function LoShu({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`grid grid-cols-3 gap-0.5 bg-cobalt p-2.5 ${className}`}>
      {LO_SHU.map((n) => (
        <span
          key={n}
          className={
            'flex aspect-square items-center justify-center font-display text-[26px] font-extrabold leading-none ' +
            (n === 9 || n === 1
              ? 'bg-marigold text-ink'
              : n === 5
                ? 'bg-card text-ink'
                : 'bg-cobalt text-on-band outline outline-1 outline-on-band')
          }
        >
          {n}
        </span>
      ))}
    </div>
  );
}

export function VastuCompass({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" aria-hidden="true" className={className}>
      <rect width="160" height="160" fill="var(--color-card)" />
      <g fill="none" stroke="var(--color-ink)" strokeWidth="1.5">
        <rect x="20" y="20" width="120" height="120" />
        <path d="M60 20V140M100 20V140M20 60H140M20 100H140" />
      </g>
      {/* The Brahmasthan, the open centre of the plan. */}
      <rect x="60" y="60" width="40" height="40" fill="var(--color-marigold)" />
      <path d="M80 26L86 44H74Z" fill="var(--color-cobalt)" />
      <g fill="var(--color-ink)" fontFamily="var(--font-display)" fontWeight="800" fontSize="13" textAnchor="middle">
        <text x="80" y="14">N</text>
        <text x="80" y="156">S</text>
        <text x="152" y="84">E</text>
        <text x="8" y="84">W</text>
      </g>
    </svg>
  );
}

/**
 * Eight moons, new to full. Each lit part is the right half-disc plus (or
 * minus) the terminator, an ellipse whose width follows the phase.
 */
const R = 26;
const MOONS = Array.from({ length: 8 }, (_, k) => {
  const cx = r1(40 + (k * 1096) / 7);
  const lit = k / 7;
  const rx = r1(R * Math.abs(1 - 2 * lit));
  return { cx, lit, d: `M${cx} ${60 - R}A${R} ${R} 0 0 1 ${cx} ${60 + R}A${rx} ${R} 0 0 ${lit < 0.5 ? 0 : 1} ${cx} ${60 - R}Z` };
});

export function MoonPhases({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={className}>
      <svg viewBox="0 0 1176 120" className="block h-auto w-full">
        <line x1="40" y1="60" x2="1136" y2="60" stroke="var(--color-ink)" strokeWidth="1.5" />
        {MOONS.map(({ cx, lit, d }) =>
          lit === 0 ? (
            <circle key={cx} cx={cx} cy="60" r={R} fill="var(--color-ink)" />
          ) : lit === 1 ? (
            <circle key={cx} cx={cx} cy="60" r={R} fill="var(--color-marigold)" stroke="var(--color-ink)" strokeWidth="2" />
          ) : (
            <g key={cx}>
              <circle cx={cx} cy="60" r={R} fill="var(--color-card)" stroke="var(--color-ink)" strokeWidth="2" />
              <path d={d} fill="var(--color-marigold)" stroke="var(--color-ink)" strokeWidth="2" />
            </g>
          ),
        )}
      </svg>
      <div className="mt-2 flex justify-between font-deva text-[17px] text-ink md:text-[20px]">
        <span>{skyChart.moon.start}</span>
        <span>{skyChart.moon.end}</span>
      </div>
    </div>
  );
}

const RAYS = Array.from({ length: 36 }, (_, i) => {
  const a = (i * 10 * Math.PI) / 180;
  const outer = i % 2 ? 250 : 300;
  return {
    x1: r1(300 + 165 * Math.cos(a)), y1: r1(300 + 165 * Math.sin(a)),
    x2: r1(300 + outer * Math.cos(a)), y2: r1(300 + outer * Math.sin(a)),
  };
});

export function SunRays({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 600" aria-hidden="true" className={className}>
      <g className="sky-spin" stroke="currentColor" strokeWidth="3" opacity="0.8">
        {RAYS.map((ray, i) => (
          <line key={i} {...ray} />
        ))}
      </g>
      <circle cx="300" cy="300" r="140" fill="currentColor" />
    </svg>
  );
}

export function Crescent({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 400" aria-hidden="true" className={className}>
      <path d="M300 40a170 170 0 1 0 0 320a140 140 0 1 1 0-320z" fill="var(--color-marigold-soft)" />
    </svg>
  );
}
