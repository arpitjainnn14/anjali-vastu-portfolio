import type { Metadata } from 'next';
import type { Content, Locale } from '@/content';
import { Section, Container } from '@/components/ui/Section';
import { bookedCopy, type BookableService } from '@/lib/booking';
import { BookedPayment } from './BookedPayment';
import { pageMetadata } from '@/lib/metadata';

/** Never indexed: a thank-you page, reached only from the Razorpay Payment Page. */
export function bookedMetadata(c: Content, locale: Locale, path: string): Metadata {
  return {
    ...pageMetadata({
      title: c.booking.booked.metaTitle,
      description: c.booking.booked.metaDescription,
      path,
      locale,
      c,
    }),
    robots: { index: false, follow: false },
  };
}

/**
 * Where the Razorpay Payment Page sends a customer after paying. Its job is
 * the next step: the birth details and the times that suit them, to Anjali on
 * WhatsApp, where the time is agreed. The path only chooses wording; whether
 * a payment went through is asked of Razorpay, by BookedPayment.
 */
export function BookedView({ c, service }: { c: Content; service: BookableService | null }) {
  const copy = bookedCopy(c, service);

  return (
    <Section className="pt-28 md:pt-40">
      <Container>
        <div className="flex max-w-[640px] flex-col items-start gap-6">
          <h1 className="t-h1 m-0 text-ink">{copy.heading}</h1>
          <p className="t-lead m-0">{copy.body}</p>
          <BookedPayment serviceSlug={service?.slug ?? null} />
          <p className="t-body m-0">{c.booking.offerLine}</p>
        </div>
      </Container>
    </Section>
  );
}
