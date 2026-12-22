import type { Content, Locale } from '@/content';
import { whatsappHref } from '@/lib/whatsapp';
import { localePath } from '@/lib/locale-routing';
import Image from 'next/image';
import { SkyWheel } from '@/components/art/SkyWheel';
import { Star } from '@/components/art/SkyGraphics';
import { WhatsAppIcon, ArrowRightIcon } from '@/components/ui/Icons';
import { ButtonLink } from '@/components/ui/Button';

/**
 * The hero.
 *
 * Load sequence, all CSS so it plays before hydration: the label fades in,
 * the headline rises word by word out of each line's mask (the accent word on
 * its marigold highlight), the copy and buttons follow. Beside it, her
 * portrait sits in the middle of the sky wheel (art/SkyWheel), which turns
 * very slowly. Under reduced motion everything is simply there.
 *
 * `--d` sets each element's delay; see `.enter` and `.line-mask` in globals.
 *
 * Phones get their own order. Stacked in source order the wheel — the page's
 * signature image — landed below the first screen, so a phone opened on text
 * and buttons alone. Below `lg` the column reorders to label, headline,
 * wheel, buttons, then the lead and the quote, and a compact copy of the
 * wheel sits in that slot (the large one is the right-hand column on
 * desktop). The wheel has no element ids, so rendering it twice is safe.
 *
 * On scroll (Motion.tsx) the wheel turns as the page leaves it
 * (`data-turn`) and the text column drifts up (`data-drift-out`).
 *
 * Under it, her credentials run as one line on a cobalt strip, separated by
 * the ticker's star rather than boxed.
 */

function delay(seconds: number) {
  return { '--d': `${seconds}s` } as React.CSSProperties;
}

/** The headline's words rise in turn: one this many seconds after the last. */
const WORD_STEP = 0.07;

/** The words of `text`, without the spaces. */
const wordsIn = (text: string) => text.split(/\s+/).filter(Boolean);

/**
 * Splits `text` into `.word` spans, the first rising at `start` seconds and
 * each after it one step later, keeping the spaces as real text so the
 * heading still reads as a sentence.
 */
function Words({ text, start }: { text: string; start: number }) {
  let word = 0;
  return text.split(/(\s+)/).map((part, i) =>
    !part || /^\s+$/.test(part) ? (
      part
    ) : (
      <span key={i} className="word" style={delay(start + WORD_STEP * word++)}>
        {part}
      </span>
    ),
  );
}

export function Hero({ c, locale }: { c: Content; locale: Locale }) {
  const { hero } = c;
  /* When each run of the headline starts: line 1, line 2, the accent, the rest. */
  const line1 = 0.1;
  const line2 = line1 + WORD_STEP * wordsIn(hero.headingLine1).length;
  const accent = line2 + WORD_STEP * wordsIn(hero.headingLine2Before).length;
  const after = accent + WORD_STEP;

  return (
    <section id="top" className="relative overflow-hidden pt-20 md:pt-28">
      <div className="relative z-10 mx-auto grid w-full max-w-[1440px] gap-10 px-6 md:px-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,540px)] lg:items-center lg:gap-16">
        <div className="flex flex-col gap-6 md:gap-8" data-drift-out>
          <p className="t-small enter order-1 m-0 text-muted lg:order-none">{hero.standfirst}</p>

          <h1 className="t-display order-2 m-0 text-ink lg:order-none">
            <span className="line-mask">
              <span>
                <Words text={hero.headingLine1} start={line1} />
              </span>
            </span>
            {/* The lines are blocks; without this, extracted text reads "youa". */}
            {' '}
            <span className="line-mask">
              <span>
                <Words text={hero.headingLine2Before} start={line2} />
                <span className="word" style={delay(accent)}>
                  <em className="accent" data-space-after={/^\s/.test(hero.headingAfter) || undefined}>
                    {hero.headingAccent}
                  </em>
                </span>
                <Words text={hero.headingAfter} start={after} />
              </span>
            </span>
          </h1>

          {/* Phone-only wheel, under the headline. It shrinks on short screens (an iPhone with Safari's bars
              showing has ~660px), so the WhatsApp button under it stays on the first screen. */}
          <div className="order-3 w-full max-w-[clamp(200px,calc(100svh-444px),340px)] self-center py-2 lg:hidden" data-turn>
            <WheelWithPortrait c={c} />
          </div>

          <p className="t-lead enter order-5 m-0 max-w-[40ch] text-body lg:order-none" style={delay(0.45)}>
            {hero.lead}
          </p>

          <div data-hides-sticky className="enter order-4 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4 lg:order-none" style={delay(0.6)}>
            <ButtonLink href={whatsappHref(c)}>
              <WhatsAppIcon size={19} />
              {hero.primaryCta.label}
            </ButtonLink>
            <ButtonLink href={localePath(locale, hero.secondaryCta.href)} variant="secondary">
              {hero.secondaryCta.label}
              <ArrowRightIcon size={16} className="nudge" />
            </ButtonLink>
          </div>

          {/*
            A client's words beside the button they are deciding on. Set as
            running text with a hanging quote mark — no rule down the left,
            which is the stock "pull quote" component every site ships.
          */}
          <figure className="enter order-6 m-0 max-w-[48ch] lg:order-none" style={delay(0.75)}>
            {/* Her words, in the language she wrote them in; marked when that isn't the page's. */}
            <blockquote
              lang={hero.proof.lang === locale ? undefined : hero.proof.lang}
              className="m-0 -indent-[0.42em] text-[17px] leading-[1.55] text-ink md:text-[18px]"
            >
              “{hero.proof.quote}”
            </blockquote>
            <figcaption className="mt-1.5 t-caption text-muted">
              {hero.proof.name}, {hero.proof.role}
            </figcaption>
          </figure>
        </div>

        <div className="relative mx-auto hidden w-full lg:block" data-parallax="-40">
          <div data-turn>
            <WheelWithPortrait c={c} priority />
          </div>
        </div>
      </div>

      {/* Her credentials, as one line on a cobalt strip rather than a row of stat boxes. */}
      <div className="on-band relative z-10 mt-10 bg-band text-on-band md:mt-12">
        <p className="enter mx-auto m-0 flex w-full max-w-[1440px] flex-wrap items-center gap-x-4 gap-y-1.5 px-6 py-3.5 font-display text-[15px] font-semibold md:px-20 md:py-4 md:text-[18px]" style={delay(0.9)}>
          {hero.credentials.split(' · ').map((part, i) => (
            <span key={part} className="inline-flex items-center gap-4 whitespace-nowrap">
              {i > 0 && <Star size={12} className="text-marigold-light" />}
              {part}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}

/**
 * Her portrait, round, in the middle of the sky wheel. The wheel is drawn on a
 * 600-unit square and the portrait covers its inner 62%, inside the house ring.
 */
function WheelWithPortrait({ c, priority = false }: { c: Content; priority?: boolean }) {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[600px]">
      <SkyWheel className="absolute inset-0" />
      <div className="absolute left-1/2 top-1/2 aspect-square w-[62%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border-[6px] border-card">
        <Image
          src={c.about.portrait.src}
          alt={c.about.portrait.alt}
          fill
          priority={priority}
          sizes="(max-width: 1024px) 220px, 380px"
          className="object-cover object-[50%_22%]"
        />
      </div>
    </div>
  );
}
