/**
 * The logo's one symbol: a small marigold sun, set as the dot of the "i" in
 * "Anjali" (ui/Wordmark) and, on its own, the favicon (public/favicon.svg is
 * this same drawing). Its rays turn slowly (.sun-dot in globals.css; still
 * under reduced motion). Decorative: aria-hidden.
 */
const RAYS = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4;
  const p = (radius: number) => [24 + radius * Math.cos(a), 24 + radius * Math.sin(a)].map((n) => Math.round(n * 10) / 10);
  const [x1, y1] = p(10.6);
  const [x2, y2] = p(20);
  return { x1, y1, x2, y2 };
});

export function SunDot({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <g className="sun-dot" stroke="var(--color-marigold)" strokeWidth="3.4" strokeLinecap="round">
        {RAYS.map((ray, i) => (
          <line key={i} {...ray} />
        ))}
      </g>
      <circle cx="24" cy="24" r="9" fill="var(--color-marigold)" />
    </svg>
  );
}
