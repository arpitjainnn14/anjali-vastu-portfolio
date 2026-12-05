/** Terms of consultation, and refunds and cancellations. */

/**
 * DRAFTED. Written from what Anjali decided, not by a lawyer. She reads and
 * corrects both before booking goes live; Razorpay's review reads them too.
 */

import { site } from './site';

export const terms = {
  heading: 'Terms of consultation',
  metaDescription:
    'What your consultation fee covers, how booking and rescheduling work, and what a reading is and is not.',
  intro:
    'These terms apply when you book and pay for a consultation on this site. ' +
    'Refunds and cancellations have a page of their own.',
  lastUpdatedLabel: 'Last updated',
  lastUpdated: 'TODO(terms-last-updated-date)',
  reachHeading: 'Questions about these terms',
  reachLink: 'Message her on WhatsApp',
  reachNote: '. She answers these herself.',
  sections: [
    {
      heading: 'Who you are dealing with',
      body:
        `${site.brand} is run by ${site.name}, ${site.city}, ${site.state}. ` +
        'Your consultation and your payment are with her.',
    },
    {
      heading: 'What your fee covers',
      body:
        'A Vedic astrology or numerology consultation with Anjali, in person in ' +
        'Palwal or by phone, in English or Hindi, with no fixed time limit. After ' +
        'it, three months of calling her directly with follow-up questions, counted ' +
        'from the date of your consultation.',
    },
    {
      heading: 'Booking and payment',
      body:
        'You pay the full fee online when you book. Payment is handled by Razorpay, ' +
        'which emails you a receipt. After paying, you message Anjali on WhatsApp and ' +
        'agree a time for the consultation that suits you both.',
    },
    {
      heading: 'Before your consultation',
      body:
        'For a chart reading, send Anjali your date, time and place of birth. For ' +
        'numerology, your full name and date of birth. The page you see after ' +
        'paying has a button to send them on WhatsApp.',
    },
    {
      heading: 'Rescheduling',
      body:
        'You may reschedule once, at least 24 hours before your session, by ' +
        'messaging Anjali on WhatsApp.',
    },
    {
      heading: 'Remedies',
      body:
        'If a remedy such as a Vastu yantra would help, Anjali tells you what it ' +
        'is and what it costs. Remedies are optional and are not included in the ' +
        'consultation fee.',
    },
    {
      heading: 'Vastu',
      body:
        'Vastu consultations are a package, arranged on WhatsApp rather than booked on this site: one fee, with site visits until the building is complete. The fee and what it covers are agreed with Anjali before anything is arranged.',
    },
    {
      heading: 'What a consultation is',
      body:
        'Guidance based on astrology, numerology or Vastu. It is not medical, ' +
        'legal or financial advice, and it does not replace advice from a ' +
        'qualified professional.',
    },
  ],
} as const;

export const refundPolicy = {
  heading: 'Refunds and cancellations',
  metaDescription:
    'Consultations cannot be cancelled. When a refund is given, and how to reschedule instead.',
  intro:
    'Consultations cannot be cancelled and fees are not refunded, except in the ' +
    'cases below.',
  lastUpdatedLabel: 'Last updated',
  lastUpdated: 'TODO(refund-policy-last-updated-date)',
  reachHeading: 'Asking for a refund',
  reachLink: 'Message her on WhatsApp',
  reachNote: ' with the name and email address you booked with.',
  sections: [
    {
      heading: 'When you get a refund',
      body:
        'You get a full refund if Anjali is unable to hold your session and a new ' +
        'time cannot be agreed, or if you were charged twice for one booking. Any ' +
        'other genuine circumstance is considered by Anjali, and the decision is hers.',
    },
    {
      heading: 'If no time suits you both',
      body: 'TODO(no-time-agreed-refund: what happens to the fee if, after paying, the client and Anjali cannot agree a time — Anjali to decide)',
    },
    {
      heading: 'Rescheduling instead',
      body:
        'You may reschedule once, at least 24 hours before your session, by messaging ' +
        'Anjali on WhatsApp. A missed session is not refunded.',
    },
    {
      heading: 'The three months of calls',
      body:
        'The fee covers the consultation and the three months of calls together, ' +
        'so no part of it is refunded once the consultation has taken place.',
    },
    {
      heading: 'How refunds are paid',
      body: 'TODO(refund-timing: how many working days Razorpay takes to return money to the original payment method)',
    },
  ],
} as const;

/** Shared by every notice page (privacy, terms, refunds), after the WhatsApp line. */
export const policyPages = {
  emailPrefix: 'Or write to ',
} as const;
