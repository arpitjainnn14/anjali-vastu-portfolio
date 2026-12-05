import { createHmac } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from './route';

/*
 * The webhook route end to end, in-process: headers in, status out. Telegram
 * is unset here, so a verified payment answers 200 with "alert-failed" (the
 * send is a no-op), which is still what Razorpay must see.
 */

const SECRET = 'whsec_route_test';
const body = JSON.stringify({
  event: 'payment.captured',
  payload: {
    payment: {
      entity: { id: 'pay_RRRRRRRRRRRRRR', amount: 215100, currency: 'INR', status: 'captured', contact: '+919800000000' },
    },
  },
});
const sign = (b: string) => createHmac('sha256', SECRET).update(b).digest('hex');
const post = (b: string, headers: Record<string, string>) =>
  POST(new Request('http://localhost/api/payment-webhook', { method: 'POST', body: b, headers }));

beforeEach(() => {
  vi.stubEnv('RAZORPAY_MODE', '');
  vi.stubEnv('RAZORPAY_WEBHOOK_SECRET', SECRET);
  vi.stubEnv('TELEGRAM_BOT_TOKEN', '');
  vi.stubEnv('TELEGRAM_CHAT_ID', '');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('POST /api/payment-webhook', () => {
  it('answers 200 to a correctly signed payment', async () => {
    const res = await post(body, { 'x-razorpay-signature': sign(body) });
    expect(res.status).toBe(200);
    expect((await res.json()).outcome).toMatch(/alerted|alert-failed/);
  });

  it('answers 400 to an unsigned or wrongly signed call', async () => {
    expect((await post(body, {})).status).toBe(400);
    expect((await post(body, { 'x-razorpay-signature': sign(body + ' ') })).status).toBe(400);
  });

  it('refuses an oversized body before any signature work', async () => {
    const big = 'x'.repeat(300 * 1024);
    expect((await post(big, { 'x-razorpay-signature': sign(big) })).status).toBe(413);
  });

  it('in live mode, refuses a delivery signed with the test webhook secret', async () => {
    vi.stubEnv('RAZORPAY_TEST_WEBHOOK_SECRET', 'whsec_test_only');
    const testSigned = createHmac('sha256', 'whsec_test_only').update(body).digest('hex');
    expect((await post(body, { 'x-razorpay-signature': testSigned })).status).toBe(400);
  });

  it('in test mode, accepts only the test webhook secret', async () => {
    vi.stubEnv('RAZORPAY_MODE', 'test');
    vi.stubEnv('RAZORPAY_TEST_WEBHOOK_SECRET', 'whsec_test_only');
    const testSigned = createHmac('sha256', 'whsec_test_only').update(body).digest('hex');
    expect((await post(body, { 'x-razorpay-signature': testSigned })).status).toBe(200);
    expect((await post(body, { 'x-razorpay-signature': sign(body) })).status).toBe(400);
  });

  it('answers 500 when the webhook secret is not configured, so the gap is noticed', async () => {
    vi.stubEnv('RAZORPAY_WEBHOOK_SECRET', '');
    expect((await post(body, { 'x-razorpay-signature': sign(body) })).status).toBe(500);
  });
});
