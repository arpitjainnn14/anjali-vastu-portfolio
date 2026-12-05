import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * The seal on a Razorpay webhook: HMAC-SHA256 of the body exactly as it
 * arrived, keyed with the webhook secret set in the Razorpay dashboard.
 * Parsing and re-serialising the JSON first changes the bytes and breaks the
 * match. Compared in constant time, so a wrong guess leaks nothing.
 * Server-only.
 */
export function webhookSignatureMatches(webhookSecret: string, rawBody: string, signature: string): boolean {
  const expected = Buffer.from(createHmac('sha256', webhookSecret).update(rawBody).digest('hex'), 'utf8');
  const given = Buffer.from(signature, 'utf8');
  return expected.length === given.length && timingSafeEqual(expected, given);
}
