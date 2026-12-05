import { NextResponse } from 'next/server';
import { consultationFee } from '@/content/shared';
import { PAYMENT_ID, assessPayment, fetchPayment, paymentKeys } from '@/lib/payments';

/**
 * GET /api/payment-status?id=pay_… → what /booked may say about a payment.
 *
 * Asks Razorpay with our key; the browser's word is never taken. The answer
 * is only the state (and the amount, once confirmed): no name, email or phone,
 * so a guessed id reveals nothing about anyone. Never cached.
 */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE = { 'Cache-Control': 'no-store' };

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get('id') ?? '';
  if (!PAYMENT_ID.test(id)) return NextResponse.json({ state: 'unconfirmed' }, { headers: NO_STORE });

  const keys = paymentKeys();
  if (!keys) {
    console.error('[payment-status] RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are not set');
    return NextResponse.json({ state: 'unconfirmed' }, { headers: NO_STORE });
  }

  const result = assessPayment(await fetchPayment(keys, id), consultationFee.amount * 100);
  return NextResponse.json(result, { headers: NO_STORE });
}
