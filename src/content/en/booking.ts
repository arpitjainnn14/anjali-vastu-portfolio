/** Online booking: pay on a Razorpay Payment Page, then agree a time with Anjali on WhatsApp. */

import { whatsappMessages } from './site';
import { consultationFee, bookingLive } from '../shared';

export type { Fee } from '../shared';

/**
 * The fee for the consultations paid for online. Defined once in shared.ts
 * (with the Razorpay Payment Page links); re-exported here so
 * existing call sites (`content.consultationFee`) keep working unchanged.
 */
export { consultationFee };

export const booking = {
  /**
   * See shared.ts. While false, service pages keep their WhatsApp buttons,
   * nothing links to /book, and /book is noindex.
   */
  live: bookingLive,
  ctaLabel: (fee: string) => `Book a consultation · ${fee}`,
  unsureLink: 'Not sure? Ask on WhatsApp',
  /** DRAFTED. What the fee buys beyond the session itself. */
  offerLine: 'Includes three months of calling Anjali directly.',
  /** The /book pages. DRAFTED. */
  page: {
    metaTitleFor: (name: string) => `Book ${name} with Anjali Jain`,
    /** One per service, so the two booking pages do not share a description. */
    metaDescriptionFor: (name: string) =>
      `Book a ${name} consultation with Anjali Jain and pay online. ` +
      'In person in Palwal or by phone, in English or Hindi.',
    heading: 'Book a consultation',
    lead: 'Pay online, then agree a time with Anjali on WhatsApp that suits you both.',
    detailsNote:
      'Payment is handled by Razorpay and asks only for your name, email and phone.',
    chooseLabel: 'Choose a consultation',
    stepsLabel: 'How booking works',
    steps: [
      { title: 'Pay the fee', body: 'On Razorpay’s secure payment page: UPI, card or net banking.' },
      { title: 'Send your details', body: 'The page after payment opens WhatsApp with a short message to fill in.' },
      { title: 'Agree a time', body: 'Anjali replies herself and fixes a time that suits you both.' },
    ],
    payCta: (fee: string) => `Pay ${fee} securely`,
    /** Shown in place of the pay button while a service's payment page is not set up. */
    payUnavailable: 'Online payment is being set up. Message Anjali on WhatsApp to book.',
    vastuNote: 'Looking for Vastu? It is arranged on WhatsApp.',
    vastuLink: 'Ask about Vastu',
    vastuMessage: whatsappMessages.service('Vastu'),
  },
  /** The /booked page Razorpay sends people to after paying. DRAFTED. */
  booked: {
    metaTitle: 'Thank You',
    metaDescription: 'Your consultation with Anjali Jain: send her your details and agree a time.',
    headingFor: (name: string) => `Thank you. Next, your ${name} consultation`,
    body:
      'One more step: send Anjali your details on WhatsApp, with the days and times ' +
      'that suit you, and she will fix the time with you.',
    genericHeading: 'Thank you',
    genericBody:
      'If you have just paid for a consultation, send Anjali your details on WhatsApp, ' +
      'with the days and times that suit you, and she will fix the time with you.',
    /**
     * The line about the payment itself. Only `confirmed` says "paid", and only
     * after Razorpay has confirmed it to our server (lib/payments.ts).
     */
    status: {
      checking: 'Checking your payment with Razorpay…',
      confirmed: (fee: string, id: string) => `Payment confirmed: ${fee} · ${id}. Razorpay has emailed your receipt.`,
      processing: (id: string) =>
        `Your payment (${id}) is still being processed by your bank. It usually completes within minutes; Razorpay emails you when it does.`,
      refunded: (id: string) => `This payment (${id}) has been refunded.`,
      unconfirmed:
        'We could not confirm a payment from this page. If money left your account, keep the Razorpay receipt from your email and message Anjali; nothing is lost.',
    },
    detailsCta: 'Send your details on WhatsApp',
  },
  /** The prefilled WhatsApp message from /booked. One field per line, left blank to fill in. */
  detailsMessage: {
    openerFor: (name: string) => `Hello Anjali, I have just paid for a ${name} consultation. My details:`,
    opener: 'Hello Anjali, I have just paid for a consultation. My details:',
    lines: {
      'vedic-astrology': ['Date of birth:', 'Time of birth:', 'Place of birth:'],
      numerology: ['Full name:', 'Date of birth:'],
    } as Record<string, readonly string[]>,
    combined: ['Full name:', 'Date of birth:', 'Time of birth:', 'Place of birth:'],
    /** The last line, after the details: when they are free. */
    timesLine: 'Days and times that suit me:',
    /** First line of the details once the payment is confirmed, so Anjali can match it in Razorpay. */
    paymentLine: (id: string) => `Payment ID: ${id}`,
  },
} as const;
