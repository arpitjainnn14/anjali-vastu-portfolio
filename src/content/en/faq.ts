/** Questions people ask before they message. */

import { consultationFee } from './booking';

/**
 * DRAFTED. Every answer restates a fact already on this site; nothing new is
 * promised. Anjali signs these off before launch. Answers people's usual
 * reasons for not messaging: cost, distance, the birth time, what to have
 * ready. Questions the page already answers just above (languages, the
 * courses) are left out on purpose. An item whose answer is still a TODO is
 * hidden until she supplies it.
 */
export const faq = {
  heading: 'Questions people usually ask *first*',
  items: [
    {
      q: 'How much does a consultation cost?',
      a:
        `A Vedic astrology or numerology consultation is ${consultationFee.display}, and ` +
        'that includes three months of calling Anjali directly afterwards, so you are ' +
        'never left with questions and nobody to ask. Vastu depends on the space, so ' +
        'message her on WhatsApp and she will tell you the fee before anything is arranged.',
    },
    {
      q: 'Do I have to come to Palwal?',
      a:
        'No. You can meet her in person in Palwal, or have the whole consultation over ' +
        'the phone. Classes are held online.',
    },
    {
      q: 'Do I need my exact time of birth?',
      a:
        'It helps a great deal. Fifteen minutes can move the ascendant, so check your ' +
        'birth time before a chart reading if you can.',
    },
    {
      q: 'What should I keep ready?',
      a:
        'For a chart reading, your date, time and place of birth. For numerology, your ' +
        'full name and date of birth. For Vastu, a plan or a few clear photographs of ' +
        'the space.',
    },
    {
      q: 'How long is a consultation?',
      a:
        'There is no fixed length. Anjali does not watch the clock: she stays with your ' +
        'problem until it is properly answered, and she does not rush to wrap things up.',
    },
    {
      q: 'How soon will she reply?',
      a:
        'Usually within 24 hours. She reads and answers every message herself; there ' +
        'is no assistant.',
    },
    {
      q: 'Does she visit the site for Vastu?',
      a:
        'Yes. Vastu is offered as a package: one fee, with site visits until the ' +
        'building is complete.',
    },
    {
      q: 'I am not sure which reading I need. What should I do?',
      a:
        'Contact Anjali and tell her what is going on. She will point you to the right ' +
        'one, or you can answer the three quick questions on the website.',
    },
    {
      q: 'Is astrology only for people with problems?',
      a:
        'Not at all. Some people come when life feels stuck, but others come before a ' +
        'big decision, like a new job, a move or a marriage, simply because they want ' +
        'to choose the right moment.',
    },
  ],
} as const;
