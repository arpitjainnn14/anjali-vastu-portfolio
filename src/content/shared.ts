/**
 * Facts that do not change with language: the same in English and Hindi.
 *
 * The `en` and `hi` bundles both import from here rather than repeating these
 * values, so a phone number or a fee only has one place to be correct. Copy
 * that is *said* differently per language — even about the same fact, such as
 * the fee's `display` string — stays in the language modules instead.
 */

export const brand = 'Anjali Vastu & Astro Divine Solutions';
/** Ends every page's search title: the full name made most titles too long for Google to show whole (~60 characters). */
export const shortBrand = 'Anjali Vastu';
/** The header and footer wordmark: her name large, the rest of the business name small beneath it. */
export const brandLines = ['Anjali', 'Vastu & Astro Divine Solutions'] as const;

export const contact = {
  /**
   * Text only, no calls for now. The site deliberately offers no tel: link and
   * never displays this number; it exists only as the source of the WhatsApp
   * link below. To allow calls again, add a phoneHref and render it.
   */
  phoneDisplay: '+91 97291 33317',
  whatsappNumber: '919729133317',
  whatsappUrl: 'https://wa.me/919729133317',
  /** Written route for data requests. Required by the privacy notice. */
  email: 'astrologeranjali13@gmail.com',
  forminitFormId: 'uu1xst97189',
  forminitEndpoint: 'https://forminit.com/f/uu1xst97189',
} as const;

/**
 * The fee for the consultations booked online. `display` is written out, not
 * formatted at render, so other content modules (the FAQ) can quote it; a test
 * keeps it in step with `amount`.
 *
 * ₹2,151 leaves Anjali ₹2,100.24 after Razorpay's 2% plus 18% GST on that fee.
 */
export const consultationFee = { amount: 2151, display: '₹2,151' } as const;

export type Fee = typeof consultationFee;

/**
 * Paying online: one Razorpay Payment Page per service booked online, made in
 * the Razorpay dashboard (Payment Pages), each with the amount fixed at the
 * consultation fee and its redirect set to this site's /booked/<slug>. The
 * site only links to them; the server only checks a payment afterwards
 * (lib/payments.ts). The time is agreed with Anjali on WhatsApp.
 *
 * These are the TEST-mode pages (no real money), matching RAZORPAY_MODE
 * "test" in wrangler.jsonc. At go-live, swap in the live-mode pages in the
 * same change that sets RAZORPAY_MODE to "live" and bookingLive to true.
 */
export const paymentPages: Record<'vedic-astrology' | 'numerology', string | null> = {
  'vedic-astrology': 'https://rzp.io/rzp/CzDHDjr',
  numerology: 'https://rzp.io/rzp/3QWUKtQ2',
};

/**
 * Off until the Razorpay Payment Pages above exist and a live payment has
 * been tested end to end. (The refund rule for "no time could be agreed" is
 * settled: a full refund, policies.ts.) While false: service pages show their WhatsApp
 * buttons, nothing links to /book, and /book is noindex.
 */
export const bookingLive: boolean = false;

/**
 * Whether the Hindi site is switched on for visitors. Stays false until
 * Anjali has read and corrected the translation (see docs/superpowers/specs/2026-09-27-hindi-site-design.md).
 * While false: no toggle is shown, /hi/* is noindex, and there are no hreflang
 * alternates or sitemap entries.
 */
export const hindiLive = false;

/**
 * Each language's name in its own script, for the language toggle: an English
 * page offers "हिंदी" and a Hindi page offers "English", whichever language
 * the page around it is in.
 */
export const languageNames = { en: 'English', hi: 'हिंदी' } as const;

export const practisingSince = 2017;

/** City and state, the same in structured data and in visible copy either language. */
export const geo = { city: 'Palwal', state: 'Haryana' } as const;

/**
 * Words the graphics draw (components/art), the same on English and Hindi
 * pages: they are part of the picture, in the script astrologers write them in.
 * Decorative: the graphics are aria-hidden, so none of this is read aloud.
 */
export const skyChart = {
  /** The nine grahas, as the ticker runs them. */
  grahas: ['सूर्य', 'चन्द्र', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'राहु', 'केतु'],
  /** The twelve houses, for the hero wheel's inner ring. */
  houses: ['१', '२', '३', '४', '५', '६', '७', '८', '९', '१०', '११', '१२'],
  /** The ends of the moon-phase divider: new moon and full moon. */
  moon: { start: 'अमावस्या', end: 'पूर्णिमा' },
} as const;
