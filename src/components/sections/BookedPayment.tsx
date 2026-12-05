'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { useContent } from '@/components/locale/LocaleProvider';
import { ButtonLink } from '@/components/ui/Button';
import { WhatsAppIcon } from '@/components/ui/Icons';
import { detailsHref, findBookable } from '@/lib/booking';

/**
 * The payment line on /booked, and the WhatsApp button under it.
 *
 * Razorpay sends the client back with ?razorpay_payment_id=pay_…, but an id
 * in the address bar proves nothing: anyone can type one. So the page asks
 * our server (/api/payment-status), which asks Razorpay. Only a payment
 * Razorpay reports as captured, for the fee, is shown as paid, and only then
 * does its id go into the WhatsApp message. With no id, or a failed check,
 * the page says so plainly and still offers WhatsApp: nobody is stranded.
 */

type Status =
  | { state: 'confirmed'; id: string; amount: number }
  | { state: 'processing'; id: string }
  | { state: 'refunded'; id: string }
  | { state: 'unconfirmed' };

/** The address never changes while the page is open, so there is nothing to subscribe to. */
const noSubscription = () => () => {};

export function BookedPayment({ serviceSlug }: { serviceSlug: string | null }) {
  const { c } = useContent();
  const copy = c.booking.booked;
  const service = serviceSlug ? (findBookable(c, serviceSlug) ?? null) : null;
  /* The id Razorpay put in the address; null on the server and when there is none. */
  const paymentId = useSyncExternalStore(
    noSubscription,
    () => new URLSearchParams(window.location.search).get('razorpay_payment_id'),
    () => null,
  );
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    if (!paymentId) return;
    let live = true;
    fetch(`/api/payment-status?id=${encodeURIComponent(paymentId)}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { state: 'unconfirmed' }))
      .then((s: Status) => live && setStatus(s))
      .catch(() => live && setStatus({ state: 'unconfirmed' }));
    return () => {
      live = false;
    };
  }, [paymentId]);

  /* The amount Razorpay reports, not the price we expected. */
  const paid = (paise: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(paise / 100);
  const line = !paymentId
    ? null
    : !status
      ? copy.status.checking
      : status.state === 'confirmed'
        ? copy.status.confirmed(paid(status.amount), status.id)
        : status.state === 'processing'
          ? copy.status.processing(status.id)
          : status.state === 'refunded'
            ? copy.status.refunded(status.id)
            : copy.status.unconfirmed;

  const confirmedId = status?.state === 'confirmed' ? status.id : undefined;

  return (
    <>
      {line && (
        <p
          role="status"
          className={
            't-body m-0 border-l-4 py-1 pl-4 ' +
            (status?.state === 'confirmed' ? 'border-cobalt text-ink' : 'border-marigold text-body')
          }
        >
          {line}
        </p>
      )}
      <ButtonLink href={detailsHref(c, service, confirmedId)}>
        <WhatsAppIcon size={19} />
        {copy.detailsCta}
      </ButtonLink>
    </>
  );
}
