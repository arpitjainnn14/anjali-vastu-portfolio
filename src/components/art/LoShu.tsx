'use client';

import { useEffect, useState } from 'react';

/**
 * The Lo Shu square, whose every row, column and diagonal adds to 15. A
 * marigold light walks through those eight lines, one every 1.6 seconds,
 * and the sum under the square follows it ("4 + 9 + 2 = 15"). Under reduced
 * motion it stays on the top row. Decorative: aria-hidden.
 */
const SQUARE = [4, 9, 2, 3, 5, 7, 8, 1, 6];
const LINES = [
  [0, 1, 2], [0, 4, 8], [1, 4, 7], [2, 4, 6], [3, 4, 5], [2, 5, 8], [6, 7, 8], [0, 3, 6],
];

export function LoShu({ className = '' }: { className?: string }) {
  const [line, setLine] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setLine((n) => (n + 1) % LINES.length), 1600);
    return () => window.clearInterval(id);
  }, []);

  const lit = LINES[line];
  return (
    <div aria-hidden="true" className={`bg-cobalt p-2.5 ${className}`}>
      <div className="grid grid-cols-3 gap-0.5">
        {SQUARE.map((n, i) => (
          <span
            key={n}
            className={
              'flex aspect-square items-center justify-center font-display text-[26px] font-extrabold leading-none transition-[background-color,color,transform] duration-300 ' +
              (lit.includes(i)
                ? 'scale-[1.06] bg-marigold text-ink'
                : 'bg-cobalt text-on-band outline outline-1 outline-on-band')
            }
          >
            {n}
          </span>
        ))}
      </div>
      <p className="mt-2 text-center font-display text-[13px] font-bold tracking-wide text-on-band md:text-[15px]">
        {lit.map((i) => SQUARE[i]).join(' + ')} = 15
      </p>
    </div>
  );
}
