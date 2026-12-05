import { webhookSignatureMatches } from './razorpay';
import { escapeHtml } from './telegram';
import { firstDelivery, type DedupeStore } from './webhook-dedupe';

/**
 * Real payments, server side. Clients pay on a Razorpay Payment Page
 * (content/shared.ts `paymentPages`); this module answers two questions about
 * what happened there, and never moves money:
 *
 *   1. Did this payment really succeed? (/api/payment-status, for /booked)
 *      Asked of Razorpay's API with our key, never taken from the URL: a
 *      payment ID in an address bar proves nothing until Razorpay confirms it.
 *   2. A payment was captured: tell Anjali, once. (/api/payment-webhook)
 *      Signed by Razorpay, counted once per event id however many times it is
 *      delivered, and flagged when the same phone or email paid within a day,
 *      the usual sign of a double payment.
 *
 * Server-only. RAZORPAY_MODE (wrangler.jsonc `vars`) picks one key set:
 *   live: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET
 *   test: RAZORPAY_TEST_KEY_ID, RAZORPAY_TEST_KEY_SECRET, RAZORPAY_TEST_WEBHOOK_SECRET
 * (Cloudflare secrets in production, .dev.vars locally). Only the chosen set
 * is ever used, so in live mode a test payment is never confirmed and a
 * test webhook is rejected. Never import this from a 'use client' file.
 */

/** Razorpay payment ids: "pay_" and 14 letters or digits. Anything else is not looked up. */
export const PAYMENT_ID = /^pay_[A-Za-z0-9]{14}$/;

export type RazorpayPayment = {
  id?: string;
  amount?: number;
  currency?: string;
  status?: string;
  email?: string;
  contact?: string;
  notes?: Record<string, unknown> | unknown[];
  created_at?: number;
};

/** What /booked may say about a payment. Only `confirmed` lets it say "paid". */
export type PaymentState =
  | { state: 'confirmed'; id: string; amount: number }
  | { state: 'processing'; id: string }
  | { state: 'refunded'; id: string }
  | { state: 'unconfirmed' };

/**
 * Pure: what a payment entity from Razorpay means for the client. Confirmed
 * only when the money is captured, in rupees, for at least the fee (a page
 * can never charge less, so less means it is not one of ours).
 */
export function assessPayment(payment: RazorpayPayment | null, expectedPaise: number): PaymentState {
  if (!payment?.id || !PAYMENT_ID.test(payment.id)) return { state: 'unconfirmed' };
  if (payment.currency !== 'INR' || typeof payment.amount !== 'number' || payment.amount < expectedPaise) {
    return { state: 'unconfirmed' };
  }
  switch (payment.status) {
    case 'captured':
      return { state: 'confirmed', id: payment.id, amount: payment.amount };
    case 'authorized':
      return { state: 'processing', id: payment.id };
    case 'refunded':
      return { state: 'refunded', id: payment.id };
    default:
      return { state: 'unconfirmed' };
  }
}

export type PaymentKeys = { keyId: string; keySecret: string };
export type PaymentMode = 'live' | 'test';

/** Live unless RAZORPAY_MODE says exactly "test". */
export function paymentMode(env: Record<string, string | undefined> = process.env): PaymentMode {
  return env.RAZORPAY_MODE?.trim() === 'test' ? 'test' : 'live';
}

/**
 * The API keys for the current mode. null when missing, or when the key id is
 * from the other mode (rzp_test_ in live, rzp_live_ in test): a key in the
 * wrong slot is refused rather than half-working.
 */
export function paymentKeys(env: Record<string, string | undefined> = process.env): PaymentKeys | null {
  const mode = paymentMode(env);
  const keyId = mode === 'test' ? env.RAZORPAY_TEST_KEY_ID : env.RAZORPAY_KEY_ID;
  const keySecret = mode === 'test' ? env.RAZORPAY_TEST_KEY_SECRET : env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret || !keyId.startsWith(`rzp_${mode}_`)) return null;
  return { keyId, keySecret };
}

/** The webhook secret for the current mode. */
export function webhookSecret(env: Record<string, string | undefined> = process.env): string | null {
  return (paymentMode(env) === 'test' ? env.RAZORPAY_TEST_WEBHOOK_SECRET : env.RAZORPAY_WEBHOOK_SECRET) || null;
}

/**
 * One payment from Razorpay's API. null when it does not exist, the key is
 * wrong, or Razorpay cannot be reached: every failure reads as "not
 * confirmed", never as paid.
 */
export async function fetchPayment(
  keys: PaymentKeys,
  id: string,
  fetcher: typeof fetch = fetch,
): Promise<RazorpayPayment | null> {
  if (!PAYMENT_ID.test(id)) return null;
  const auth = Buffer.from(`${keys.keyId}:${keys.keySecret}`).toString('base64');
  try {
    const response = await fetcher(`https://api.razorpay.com/v1/payments/${id}`, {
      headers: { Authorization: `Basic ${auth}` },
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) {
      if (response.status !== 400 && response.status !== 404) console.error('[payments] Razorpay answered', response.status);
      return null;
    }
    return (await response.json()) as RazorpayPayment;
  } catch (error) {
    console.error('[payments] could not reach Razorpay', error);
    return null;
  }
}

const DAY_SECONDS = 24 * 3600;

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** A phone number compared by its last ten digits, so "+91 98…" and "98…" match. */
function normalisePhone(phone: string | undefined): string | null {
  const digits = (phone ?? '').replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : null;
}

/**
 * Remembers who paid, for a day, and returns the other payments the same
 * phone or email made in that day (a likely double payment). Only hashes of
 * the phone and email are stored, never the numbers themselves. A missing or
 * failing store returns [] rather than blocking the alert.
 */
export async function earlierPaymentsBySamePayer(
  store: DedupeStore | undefined,
  payment: RazorpayPayment,
): Promise<string[]> {
  if (!store || !payment.id) return [];
  const ids = new Set<string>();
  const handles = [normalisePhone(payment.contact), payment.email?.trim().toLowerCase() || null].filter(
    (h): h is string => Boolean(h),
  );
  try {
    for (const handle of handles) {
      const key = `payer:${await sha256(handle)}`;
      const seen = ((await store.get(key)) ?? '').split(',').filter((id) => PAYMENT_ID.test(id));
      for (const id of seen) if (id !== payment.id) ids.add(id);
      if (!seen.includes(payment.id)) {
        await store.put(key, [...seen, payment.id].slice(-10).join(','), { expirationTtl: DAY_SECONDS });
      }
    }
  } catch {
    return [...ids];
  }
  return [...ids];
}

/** "₹2,151" from paise. */
function rupees(paise: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(paise / 100);
}

/** The Telegram message for a captured payment. Everything from Razorpay is escaped. */
export function paymentAlert(payment: RazorpayPayment, earlier: string[], mode: PaymentMode = 'live'): string {
  const lines = [`✅ <b>Payment received</b> · ${rupees(payment.amount ?? 0)}`];
  if (mode === 'test') lines.unshift('🧪 <b>TEST MODE: not real money</b>');
  if (payment.contact) lines.push(`<b>Phone:</b> ${escapeHtml(payment.contact)}`);
  if (payment.email) lines.push(`<b>Email:</b> ${escapeHtml(payment.email)}`);
  lines.push(`<b>Payment ID:</b> ${escapeHtml(payment.id ?? '')}`);
  lines.push('', 'They should message you on WhatsApp with their details to fix a time.');
  if (earlier.length > 0) {
    lines.push(
      '',
      `⚠️ <b>Possible double payment.</b> The same phone or email also paid in the last 24 hours: ${earlier
        .map(escapeHtml)
        .join(', ')}. Check in Razorpay and refund the extra one.`,
    );
  }
  return lines.join('\n');
}

export type WebhookResult = { status: number; outcome: 'rejected' | 'duplicate' | 'ignored' | 'alerted' | 'alert-failed' };

/**
 * One delivery of Razorpay's webhook. Order matters:
 *   1. Signature first: nothing in the body is trusted until it matches.
 *   2. Then the event id: Razorpay may deliver one event more than once.
 *   3. Then act, and answer 200. Any other answer makes Razorpay retry, so
 *      even a failed Telegram send answers 200 (a retry would not fix
 *      Telegram, and a dropped alert is still visible in Razorpay).
 */
export async function handlePaymentWebhook(input: {
  rawBody: string;
  signature: string | null;
  secret: string;
  expectedPaise: number;
  store: DedupeStore | undefined;
  send: (text: string) => Promise<boolean>;
  mode?: PaymentMode;
}): Promise<WebhookResult> {
  const { rawBody, signature, secret, expectedPaise, store, send, mode = 'live' } = input;
  if (!signature || !webhookSignatureMatches(secret, rawBody, signature)) return { status: 400, outcome: 'rejected' };

  let body: { event?: string; payload?: { payment?: { entity?: RazorpayPayment } } };
  try {
    body = JSON.parse(rawBody);
  } catch {
    return { status: 400, outcome: 'rejected' };
  }

  if (body.event !== 'payment.captured') return { status: 200, outcome: 'ignored' };
  const payment = body.payload?.payment?.entity;
  if (!payment || assessPayment(payment, expectedPaise).state !== 'confirmed') return { status: 200, outcome: 'ignored' };

  /*
   * Counted once per payment, not per delivery: a payment is captured once,
   * so a retry, a copy, or the same capture under another event id all land
   * here as duplicates.
   */
  if (!(await firstDelivery(store, `razorpay-${mode}:${payment.id}`))) return { status: 200, outcome: 'duplicate' };

  const earlier = await earlierPaymentsBySamePayer(store, payment);
  const sent = await send(paymentAlert(payment, earlier, mode));
  return { status: 200, outcome: sent ? 'alerted' : 'alert-failed' };
}
