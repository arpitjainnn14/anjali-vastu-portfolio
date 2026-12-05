'use client';

import { useEffect, useRef } from 'react';

/**
 * SVG <animateMotion> (the planets on their orbits) is SMIL, which CSS's
 * reduced-motion switch cannot stop. Rendered inside a graphic's wrapper, this
 * pauses every SVG next to it when the visitor asks for reduced motion.
 */
export function PauseWhenReduced() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      ref.current?.parentElement?.querySelectorAll('svg').forEach((svg) => {
        if (query.matches) {
          svg.pauseAnimations();
          svg.setCurrentTime(0);
        } else {
          svg.unpauseAnimations();
        }
      });
    };
    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, []);
  return <span ref={ref} hidden />;
}
