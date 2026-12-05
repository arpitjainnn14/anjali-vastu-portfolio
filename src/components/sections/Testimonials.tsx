import type { Content, Testimonial } from '@/content';
import { Section, SectionHeader } from '@/components/ui/Section';
import { usableTestimonials } from '@/lib/sections';
import { TestimonialsRail } from '@/components/sections/TestimonialsRail';
import { Crescent } from '@/components/art/SkyGraphics';

/**
 * Testimonials, on the page's cobalt band, under a large crescent moon.
 *
 *   0     — no section at all. An empty rail is worse than no rail.
 *   1–2   — cards, still, side by side.
 *   3+    — the same cards on a rail that drifts on its own.
 *
 * Every card is an excerpt; "Read more" opens the full testimonial in a
 * dialog. See TestimonialsRail for the motion and the dialog.
 */
export function Testimonials({ c, heading = 'h2' }: { c: Content; heading?: 'h1' | 'h2' }) {
  const { testimonialsSection } = c;
  /*
   * TestimonialsRail types its `quotes` prop with `Testimonial`, whose `lang`
   * is the literal 'en' | 'hi'; a bundle's testimonials are the same shape
   * with `lang` widened to `string` (see `Content`), so this narrows back for
   * the prop.
   */
  const quotes = usableTestimonials(c.testimonials) as Testimonial[];
  if (quotes.length === 0) return null;

  return (
    /*
     * Tighter than the white sections (80px, not 128). On a light page a cobalt
     * band already reads as a strong block; at full padding it became a
     * ~950px slab with one row of cards in it.
     */
    <Section id="testimonials" tone="band" className="py-14! md:py-20!" data-band>
      <Crescent className="pointer-events-none absolute -right-28 -top-24 w-[320px] opacity-20 md:w-[520px]" />
      {/* Full-bleed: the rail runs edge to edge, past the content gutters. */}
      <div className="relative z-10">
        <TestimonialsRail
          quotes={quotes}
          header={<SectionHeader heading={testimonialsSection.heading} as={heading} />}
        />
      </div>
    </Section>
  );
}
