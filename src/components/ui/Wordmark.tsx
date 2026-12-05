import { brandLines } from '@/content/shared';

/**
 * The business name beside the logo mark (art/LogoMark): "Anjali" large and
 * heavy, then "Vastu & Astro Divine Solutions" in small tracked capitals
 * beneath it, so the whole name still reads in order. One line of the full
 * name is too wide to sit beside the menu on a phone.
 *
 * Sizes are in em, so the className's font size scales both lines together.
 * `subColor` sets the small line's colour (muted ink on white, soft blue on
 * the cobalt footer).
 *
 * The brand stays in English on Hindi pages, so this reads the shared fact
 * directly rather than taking a content bundle.
 */
export function Wordmark({ className = '', subColor = 'text-cobalt' }: { className?: string; subColor?: string }) {
  const [name, rest] = brandLines;
  return (
    <span className={`flex flex-col font-display ${className}`}>
      <span className="text-[1.45em] font-extrabold leading-[0.95] tracking-[-0.035em]">{name}</span>
      <span className={`mt-[0.28em] text-[0.56em] font-bold uppercase leading-none tracking-[0.09em] ${subColor}`}>
        {rest}
      </span>
    </span>
  );
}
