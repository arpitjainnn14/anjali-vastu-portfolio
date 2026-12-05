/** Online booking: pay on a Razorpay Payment Page, then agree a time with Anjali on WhatsApp. */

import { whatsappMessages } from './site';
import { bookingLive } from '../shared';

/** DRAFTED, like the English. */
export const booking = {
  live: bookingLive,
  ctaLabel: (fee: string) => `अपना consultation बुक करें · ${fee}`,
  unsureLink: 'पक्का नहीं पता? WhatsApp पर पूछें',
  offerLine: 'फ़ीस में तीन महीने तक अंजलि जी को सीधे कॉल करने की सुविधा शामिल है।',
  page: {
    metaTitleFor: (name: string) => `अंजलि जैन के साथ ${name} consultation बुक करें`,
    metaDescriptionFor: (name: string) =>
      `अंजलि जैन के साथ ${name} का consultation बुक करें और ऑनलाइन ` +
      'पेमेंट करें। पलवल में मिलकर या फ़ोन पर, हिंदी या अंग्रेज़ी में।',
    heading: 'अपना consultation बुक करें',
    lead: 'ऑनलाइन पेमेंट करें, फिर अंजलि जी के साथ WhatsApp पर ऐसा समय तय करें जो दोनों के लिए ठीक हो।',
    detailsNote: 'पेमेंट Razorpay से होता है, और उसमें सिर्फ़ आपका नाम, ईमेल और फ़ोन नंबर पूछा जाता है।',
    chooseLabel: 'consultation चुनें',
    stepsLabel: 'बुकिंग कैसे होती है',
    steps: [
      { title: 'फ़ीस का पेमेंट करें', body: 'Razorpay के सुरक्षित पेमेंट पेज पर: UPI, कार्ड या नेट बैंकिंग।' },
      { title: 'अपनी जानकारी भेजें', body: 'पेमेंट के बाद वाला पेज WhatsApp खोलता है, जिसमें भरने के लिए छोटा-सा मैसेज होता है।' },
      { title: 'समय तय करें', body: 'अंजलि जी खुद जवाब देती हैं और ऐसा समय तय करती हैं जो दोनों के लिए ठीक हो।' },
    ],
    payCta: (fee: string) => `${fee} का सुरक्षित पेमेंट करें`,
    payUnavailable: 'ऑनलाइन पेमेंट की सुविधा अभी तैयार हो रही है। बुकिंग के लिए अंजलि जी को WhatsApp पर मैसेज करें।',
    vastuNote: 'वास्तु चाहिए? वह WhatsApp पर तय होता है।',
    vastuLink: 'वास्तु के बारे में पूछें',
    vastuMessage: whatsappMessages.service('वास्तु'),
  },
  booked: {
    metaTitle: 'पेमेंट मिल गया',
    metaDescription: 'अंजलि जैन के साथ आपका consultation: अपनी जानकारी भेजें और समय तय करें।',
    headingFor: (name: string) => `धन्यवाद। आपके ${name} consultation का पेमेंट हो गया है`,
    body:
      'Razorpay आपको ईमेल पर रसीद भेजता है। बस एक काम और: अपनी जानकारी और आपके लिए ' +
      'सुविधाजनक दिन और समय अंजलि जी को WhatsApp पर भेजें, वे आपके साथ समय तय करेंगी।',
    genericHeading: 'धन्यवाद',
    genericBody:
      'अगर आपने अभी consultation का पेमेंट किया है, तो Razorpay आपको ईमेल पर रसीद भेजता है। ' +
      'अपनी जानकारी और आपके लिए सुविधाजनक दिन और समय अंजलि जी को WhatsApp पर भेजें, ' +
      'वे आपके साथ समय तय करेंगी।',
    detailsCta: 'अपनी जानकारी WhatsApp पर भेजें',
  },
  /** The prefilled WhatsApp message from /booked. One field per line, left blank to fill in. */
  detailsMessage: {
    openerFor: (name: string) => `नमस्ते अंजलि जी, मैंने अभी ${name} consultation का पेमेंट किया है। मेरी जानकारी:`,
    opener: 'नमस्ते अंजलि जी, मैंने अभी consultation का पेमेंट किया है। मेरी जानकारी:',
    lines: {
      'vedic-astrology': ['जन्म की तारीख:', 'जन्म का समय:', 'जन्म का स्थान:'],
      numerology: ['पूरा नाम:', 'जन्म की तारीख:'],
    } as Record<string, readonly string[]>,
    combined: ['पूरा नाम:', 'जन्म की तारीख:', 'जन्म का समय:', 'जन्म का स्थान:'],
    timesLine: 'मेरे लिए सुविधाजनक दिन और समय:',
  },
} as const;
