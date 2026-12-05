import { NextResponse } from 'next/server';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { consultationFee } from '@/content/shared';
import { handlePaymentWebhook } from '@/lib/payments';
import { sendTelegram } from '@/lib/telegram';
import type { DedupeStore } from '@/lib/webhook-dedupe';

/**
 * Razorpay's payment webhook → one Telegram alert per captured payment.
 *
 * Set up in the Razorpay dashboard (Accounts & Settings → Webhooks) with this
 * URL, the `payment.captured` event, and a secret that matches
 * RAZORPAY_WEBHOOK_SECRET. The logic, and why every verified delivery answers
 * 200, is in lib/payments.ts.
 */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** A real Razorpay event is a few KB; anything far larger is refused before the signature work. */
const MAX_BODY_BYTES = 256 * 1024;

function store(): DedupeStore | undefined {
  try {
    return (getCloudflareContext().env as { CAL_DEDUPE?: DedupeStore }).CAL_DEDUPE;
  } catch {
    return undefined; // outside the Worker (plain next dev without bindings)
  }
}

export async function POST(request: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    console.error('[payment-webhook] RAZORPAY_WEBHOOK_SECRET is not set');
    return NextResponse.json({ ok: false }, { status: 500 });
  }
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) return NextResponse.json({ ok: false }, { status: 413 });
  const rawBody = await request.text();
  if (rawBody.length > MAX_BODY_BYTES) return NextResponse.json({ ok: false }, { status: 413 });

  const result = await handlePaymentWebhook({
    rawBody,
    signature: request.headers.get('x-razorpay-signature'),
    secret,
    expectedPaise: consultationFee.amount * 100,
    store: store(),
    send: (text) => sendTelegram(text),
  });
  if (result.outcome === 'alert-failed') console.error('[payment-webhook] payment alert did not reach Telegram');
  return NextResponse.json({ ok: result.status === 200, outcome: result.outcome }, { status: result.status });
}
