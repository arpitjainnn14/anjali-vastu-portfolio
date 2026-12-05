import { SunDot } from '@/components/art/SunDot';
import { brandLines } from '@/content/shared';

/**
 * The logo: "Anjali" large and heavy with a small marigold sun as the dot of
 * its last "i" (art/SunDot), then "Vastu & Astro Divine Solutions" in small
 * tracked capitals beneath, so the whole business name still reads in order.
 * There is no separate symbol; the sun on its own is the favicon.
 *
 * The "i" stays real text (it is only clipped below its own dot), so the name
 * reads and copies as "Anjali". Sizes are in em: the className's font size
 * scales everything together. `subColor` sets the small line's colour.
 *
 * The brand stays in English on Hindi pages, so this reads the shared fact
 * directly rather than taking a content bundle.
 */
export function Wordmark({ className = '', subColor = 'text-cobalt' }: { className?: string; subColor?: string }) {
  const [name, rest] = brandLines;
  const cut = name.lastIndexOf('i');
  return (
    <span className={`flex flex-col font-display ${className}`}>
      <span className="text-[1.45em] font-extrabold leading-[0.95] tracking-[-0.035em]">
        {name.slice(0, cut)}
        <span className="relative inline-block">
          <span className="inline-block [clip-path:inset(30%_-0.1em_0_-0.1em)]">i</span>
          <SunDot className="absolute left-[calc(50%-0.035em)] top-[-0.24em] w-[0.6em] -translate-x-1/2" />
        </span>
        {name.slice(cut + 1)}
      </span>
      <span className={`mt-[0.28em] text-[0.56em] font-bold uppercase leading-none tracking-[0.09em] ${subColor}`}>
        {rest}
      </span>
    </span>
  );
}
