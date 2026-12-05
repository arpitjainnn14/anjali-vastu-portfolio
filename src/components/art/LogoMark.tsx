/**
 * The logo mark: a North Indian kundli (the square chart and its inner
 * diamond) with the sun at its centre. Read the other way, it is a Vastu plan
 * with the Brahmasthan lit. Drawn bold so it holds at 16px; the favicons in
 * public/ are this same drawing (public/favicon.svg).
 *
 * `onBand` swaps to a white square for the cobalt footer, where a cobalt
 * square would disappear.
 */
export function LogoMark({
  size = 40,
  onBand = false,
  className = '',
}: {
  size?: number;
  onBand?: boolean;
  className?: string;
}) {
  const ground = onBand ? 'var(--color-card)' : 'var(--color-cobalt)';
  const line = onBand ? 'var(--color-cobalt)' : 'var(--color-card)';
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className={`shrink-0 ${className}`}>
      <rect width="64" height="64" fill={ground} />
      <g fill="none" stroke={line} strokeWidth="3.5">
        <rect x="9" y="9" width="46" height="46" />
        <path d="M32 9L55 32L32 55L9 32Z" />
      </g>
      <circle cx="32" cy="32" r="8" fill="var(--color-marigold)" />
    </svg>
  );
}
