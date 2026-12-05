import { Bricolage_Grotesque, Hind, Tiro_Devanagari_Hindi } from 'next/font/google';

/*
 * The fonts both root layouts load. Self-hosted by next/font: no third-party
 * request, no layout shift. Defined once here so the English and Hindi
 * layouts share one copy of each file; Mukta, which only Hindi pages need, is
 * defined in the Hindi layout.
 */

/*
 * Headings. Variable, with the optical-size axis: the big display sizes get
 * the tighter, punchier cut, small headings the open one.
 */
export const bricolage = Bricolage_Grotesque({
  weight: 'variable',
  axes: ['opsz'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-bricolage',
});

/* Body text. Hind also covers Devanagari, so mixed English–Hindi lines keep one voice. */
export const hind = Hind({
  weight: ['400', '500', '600'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-hind',
});

/* A serif Devanagari: Hindi quotes, the graha names and house numerals; on Hindi pages, the headings. */
export const tiroDeva = Tiro_Devanagari_Hindi({
  weight: '400',
  subsets: ['devanagari'],
  display: 'swap',
  variable: '--font-tiro-deva',
});
