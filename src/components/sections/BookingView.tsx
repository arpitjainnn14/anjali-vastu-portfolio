import type { Metadata } from 'next';
import type { Content, Locale } from '@/content';
import { Section, Container } from '@/components/ui/Section';
import { ButtonLink } from '@/components/ui/Button';
import { SmartLink } from '@/components/ui/SmartLink';
import { ArrowRightIcon, WhatsAppIcon } from '@/components/ui/Icons';
import { bookableServices, bookPageHref, paymentPageUrl, type BookableService } from '@/lib/booking';
import { whatsappHref } from '@/lib/whatsapp';
import { pageMetadata } from '@/lib/metadata';

/**
 * Kept out of search until booking is live: an indexed page offering a
 * booking that cannot yet be paid for is worse than no page.
 */
export function bookingMetadata(c: Content, locale: Locale, chosen: BookableService): Metadata {
  return {
    ...pageMetadata({
      title: c.booking.page.metaTitleFor(chosen.name),
      description: c.booking.page.metaDescriptionFor(chosen.name),
      /*
       * The canonical points at /book/<service>, not /book: the two pages have
       * the same content, and /book/<service> is the one form of the URL a
       * visitor can also reach by picking a service.
       */
      path: bookPageHref(chosen, 'en'),
      locale,
      c,
    }),
    ...(c.booking.live ? {} : { robots: { index: false, follow: false } }),
  };
}

/**
 * Book a consultation: choose the service, see the three steps (pay, send
 * details, agree a time), and pay on the service's Razorpay Payment Page.
 * Razorpay sends the visitor back to /booked/<service>, which opens WhatsApp.
 * The time is agreed there with Anjali, not on a calendar.
 */
export function BookingView({ c, locale, chosen }: { c: Content; locale: Locale; chosen: BookableService }) {
  const page = c.booking.page;
  const payUrl = paymentPageUrl(chosen);

  return (
    <Section className="pt-28 md:pt-40">
      <Container>
        <div className="flex max-w-[760px] flex-col gap-5">
          <h1 className="t-h1 m-0 text-ink">{page.heading}</h1>
          <p className="t-lead m-0">{page.lead}</p>
        </div>

        <nav aria-label={page.chooseLabel} className="mt-10 flex flex-wrap gap-3">
          {bookableServices(c).map((service) => {
            const current = service.slug === chosen.slug;
            return (
              <a
                key={service.slug}
                href={bookPageHref(service, locale)}
                aria-current={current ? 'page' : undefined}
                className={
                  'inline-flex min-h-11 items-center rounded-control border-2 px-5 t-small font-semibold no-underline transition-colors duration-200 ' +
                  (current ? 'border-ink bg-ink text-card' : 'border-line-strong text-ink hover:border-ink')
                }
              >
                {service.name} · {service.booking.fee.display}
              </a>
            );
          })}
        </nav>

        <div className="mt-8 max-w-[760px] border-2 border-ink bg-card p-6 shadow-[10px_10px_0_0_var(--color-marigold)] md:p-9">
          <span className="font-display text-[24px] font-extrabold text-ink md:text-[28px]">{chosen.name}</span>
          <p className="t-small m-0 mt-1 text-muted">{chosen.question}</p>

          <ol aria-label={page.stepsLabel} className="m-0 mt-7 grid list-none gap-5 p-0 md:grid-cols-3">
            {page.steps.map((step, i) => (
              <li key={step.title} className="flex flex-col gap-1.5">
                <span className="font-display text-[30px] font-extrabold leading-none text-cobalt">{i + 1}</span>
                <span className="font-display text-[18px] font-bold text-ink">{step.title}</span>
                <span className="t-small text-body">{step.body}</span>
              </li>
            ))}
          </ol>

          <div className="mt-8 flex flex-col items-start gap-3">
            {payUrl ? (
              /* Same tab: Razorpay brings the visitor back to /booked when the payment is done. */
              <ButtonLink href={payUrl} target="_self" rel="noopener">
                {page.payCta(chosen.booking.fee.display)}
                <ArrowRightIcon size={17} className="nudge" />
              </ButtonLink>
            ) : (
              <>
                <p className="t-small m-0 text-muted">{page.payUnavailable}</p>
                <ButtonLink href={whatsappHref(c, c.whatsappMessages.service(chosen.name))}>
                  <WhatsAppIcon size={19} />
                  {chosen.whatsappLabel}
                </ButtonLink>
              </>
            )}
            <p className="t-small m-0 text-muted">
              {c.booking.offerLine} {page.detailsNote}
            </p>
          </div>
        </div>

        {/* Has its own WhatsApp link, so the floating one steps aside while this line is on screen. */}
        <p className="t-small m-0 mt-10 text-muted" data-hides-sticky>
          {page.vastuNote}{' '}
          <SmartLink href={whatsappHref(c, page.vastuMessage)} className="ink-link text-cobalt">
            {page.vastuLink}
          </SmartLink>
        </p>
      </Container>
    </Section>
  );
}
