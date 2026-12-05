import { createHmac } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import {
  assessPayment,
  earlierPaymentsBySamePayer,
  fetchPayment,
  handlePaymentWebhook,
  paymentAlert,
  paymentKeys,
  paymentMode,
  webhookSecret,
  type RazorpayPayment,
} from './payments';
import type { DedupeStore } from './webhook-dedupe';

const FEE = 215100;
const ID_A = 'pay_AAAAAAAAAAAAAA';
const ID_B = 'pay_BBBBBBBBBBBBBB';
const SECRET = 'whsec_test';

const captured = (over: Partial<RazorpayPayment> = {}): RazorpayPayment => ({
  id: ID_A,
  amount: FEE,
  currency: 'INR',
  status: 'captured',
  email: 'client@example.com',
  contact: '+919812345678',
  ...over,
});

/** An in-memory stand-in for the Workers KV namespace. */
function memoryStore(): DedupeStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    get: async (key) => data.get(key) ?? null,
    put: async (key, value) => void data.set(key, value),
  };
}

const sign = (body: string, secret = SECRET) => createHmac('sha256', secret).update(body).digest('hex');
const event = (payment: RazorpayPayment, name = 'payment.captured') =>
  JSON.stringify({ event: name, payload: { payment: { entity: payment } } });

function deliver(
  rawBody: string,
  store: DedupeStore | undefined,
  send = vi.fn<(text: string) => Promise<boolean>>(async () => true),
  signature = sign(rawBody),
) {
  return handlePaymentWebhook({ rawBody, signature, secret: SECRET, expectedPaise: FEE, store, send }).then((r) => ({ ...r, send }));
}

describe('assessPayment: only a captured payment for the fee reads as paid', () => {
  it('confirms a captured payment in rupees for the fee', () => {
    expect(assessPayment(captured(), FEE)).toEqual({ state: 'confirmed', id: ID_A, amount: FEE });
  });

  it('says "processing" while the bank only holds the money', () => {
    expect(assessPayment(captured({ status: 'authorized' }), FEE)).toEqual({ state: 'processing', id: ID_A });
  });

  it('says "refunded" for a refunded payment', () => {
    expect(assessPayment(captured({ status: 'refunded' }), FEE)).toEqual({ state: 'refunded', id: ID_A });
  });

  it.each([
    ['a failed payment', captured({ status: 'failed' })],
    ['a payment just created', captured({ status: 'created' })],
    ['less than the fee', captured({ amount: FEE - 100 })],
    ['another currency', captured({ currency: 'USD' })],
    ['a malformed id', captured({ id: 'pay_<script>' })],
    ['no amount', captured({ amount: undefined })],
  ])('does not confirm %s', (_, payment) => {
    expect(assessPayment(payment, FEE)).toEqual({ state: 'unconfirmed' });
  });

  it('does not confirm when Razorpay returned nothing', () => {
    expect(assessPayment(null, FEE)).toEqual({ state: 'unconfirmed' });
  });
});

describe('fetchPayment: every failure reads as "not confirmed"', () => {
  const keys = { keyId: 'rzp_test_x', keySecret: 'secret' };

  it('never calls Razorpay for an id that is not a payment id', async () => {
    const fetcher = vi.fn();
    expect(await fetchPayment(keys, '../orders', fetcher as unknown as typeof fetch)).toBeNull();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('asks Razorpay for that payment with the key, and returns it', async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify(captured()), { status: 200 }));
    expect(await fetchPayment(keys, ID_A, fetcher as unknown as typeof fetch)).toMatchObject({ id: ID_A, status: 'captured' });
    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(`https://api.razorpay.com/v1/payments/${ID_A}`);
    expect((init.headers as Record<string, string>).Authorization).toBe(`Basic ${Buffer.from('rzp_test_x:secret').toString('base64')}`);
  });

  it('returns null for an unknown payment, a bad key, or no network', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const status of [400, 401, 404, 500]) {
      const fetcher = vi.fn(async () => new Response('{}', { status }));
      expect(await fetchPayment(keys, ID_A, fetcher as unknown as typeof fetch)).toBeNull();
    }
    const offline = vi.fn(async () => {
      throw new Error('offline');
    });
    expect(await fetchPayment(keys, ID_A, offline as unknown as typeof fetch)).toBeNull();
  });
});

describe('earlierPaymentsBySamePayer: spotting a double payment', () => {
  it('finds nothing for a first payment, then the first one when the same phone pays again', async () => {
    const store = memoryStore();
    expect(await earlierPaymentsBySamePayer(store, captured())).toEqual([]);
    expect(await earlierPaymentsBySamePayer(store, captured({ id: ID_B, contact: '98123 45678', email: 'other@example.com' }))).toEqual([ID_A]);
  });

  it('matches on the email too, whatever its case', async () => {
    const store = memoryStore();
    await earlierPaymentsBySamePayer(store, captured({ contact: undefined }));
    expect(await earlierPaymentsBySamePayer(store, captured({ id: ID_B, contact: undefined, email: 'Client@Example.com ' }))).toEqual([ID_A]);
  });

  it('does not count the same payment twice when it is seen again', async () => {
    const store = memoryStore();
    await earlierPaymentsBySamePayer(store, captured());
    expect(await earlierPaymentsBySamePayer(store, captured())).toEqual([]);
  });

  it('keeps only hashes, never the phone number or email', async () => {
    const store = memoryStore();
    await earlierPaymentsBySamePayer(store, captured());
    const stored = [...store.data.keys(), ...store.data.values()].join(' ');
    expect(stored).not.toContain('9812345678');
    expect(stored).not.toContain('client@example.com');
  });

  it('returns nothing rather than failing when the store breaks', async () => {
    const broken: DedupeStore = { get: async () => { throw new Error('kv down'); }, put: async () => {} };
    expect(await earlierPaymentsBySamePayer(broken, captured())).toEqual([]);
    expect(await earlierPaymentsBySamePayer(undefined, captured())).toEqual([]);
  });
});

describe('paymentAlert', () => {
  it('gives the amount, phone, email and payment id, escaped', () => {
    const text = paymentAlert(captured({ email: 'a<b>@example.com' }), []);
    expect(text).toContain('₹2,151');
    expect(text).toContain('+919812345678');
    expect(text).toContain('a&lt;b&gt;@example.com');
    expect(text).toContain(ID_A);
    expect(text).not.toContain('double payment');
  });

  it('warns about a likely double payment, naming the earlier one', () => {
    const text = paymentAlert(captured({ id: ID_B }), [ID_A]);
    expect(text).toContain('Possible double payment');
    expect(text).toContain(ID_A);
  });
});

describe('handlePaymentWebhook: idempotent, signed, never a false "paid"', () => {
  it('alerts once for a signed, captured payment', async () => {
    const { status, outcome, send } = await deliver(event(captured()), memoryStore());
    expect([status, outcome]).toEqual([200, 'alerted']);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('rejects a wrong signature, a missing one, or a body changed after signing, and sends nothing', async () => {
    const body = event(captured());
    for (const signature of [sign(body, 'wrong-secret'), '', sign(body) + '0']) {
      const send = vi.fn(async () => true);
      const r = await handlePaymentWebhook({ rawBody: body, signature, secret: SECRET, expectedPaise: FEE, store: memoryStore(), send });
      expect([r.status, r.outcome]).toEqual([400, 'rejected']);
      expect(send).not.toHaveBeenCalled();
    }
    const tampered = body.replace('215100', '999999');
    const r = await deliver(tampered, memoryStore(), undefined, sign(body));
    expect(r.outcome).toBe('rejected');
  });

  it('is idempotent: the same payment delivered three times alerts once', async () => {
    const store = memoryStore();
    const send = vi.fn(async () => true);
    const body = event(captured());
    const outcomes = [];
    for (let i = 0; i < 3; i++) outcomes.push((await deliver(body, store, send)).outcome);
    expect(outcomes).toEqual(['alerted', 'duplicate', 'duplicate']);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('a retry with a re-serialised body (same payment) is still a duplicate', async () => {
    const store = memoryStore();
    const send = vi.fn(async () => true);
    await deliver(event(captured()), store, send);
    const reordered = JSON.stringify({ payload: { payment: { entity: { ...captured(), notes: [] } } }, event: 'payment.captured' });
    expect((await deliver(reordered, store, send)).outcome).toBe('duplicate');
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('flags a second, different payment from the same client as a double payment', async () => {
    const store = memoryStore();
    const send = vi.fn<(text: string) => Promise<boolean>>(async () => true);
    await deliver(event(captured()), store, send);
    await deliver(event(captured({ id: ID_B })), store, send);
    expect(send).toHaveBeenCalledTimes(2);
    expect(send.mock.calls[1][0]).toContain('Possible double payment');
    expect(send.mock.calls[1][0]).toContain(ID_A);
  });

  it.each([
    ['a failed payment', event(captured({ status: 'failed' }), 'payment.failed')],
    ['an authorised (not yet captured) payment', event(captured({ status: 'authorized' }), 'payment.authorized')],
    ['a captured event for less than the fee', event(captured({ amount: 100 }))],
    ['some other event', event(captured(), 'order.paid')],
  ])('sends no "payment received" alert for %s', async (_, body) => {
    const { status, outcome, send } = await deliver(body, memoryStore());
    expect([status, outcome]).toEqual([200, 'ignored']);
    expect(send).not.toHaveBeenCalled();
  });

  it('answers 200 even when Telegram fails, so Razorpay does not resend', async () => {
    const r = await deliver(event(captured()), memoryStore(), vi.fn(async () => false));
    expect([r.status, r.outcome]).toEqual([200, 'alert-failed']);
  });

  it('still alerts when the store is unavailable (a rare double ping beats a missed payment)', async () => {
    const r = await deliver(event(captured()), undefined);
    expect(r.outcome).toBe('alerted');
  });

  it('refuses a signed body that is not JSON', async () => {
    const r = await deliver('not json', memoryStore());
    expect([r.status, r.outcome]).toEqual([400, 'rejected']);
  });
});

describe('test and live keys side by side: RAZORPAY_MODE picks one set', () => {
  const env = {
    RAZORPAY_KEY_ID: 'rzp_live_A',
    RAZORPAY_KEY_SECRET: 'live-secret',
    RAZORPAY_WEBHOOK_SECRET: 'live-hook',
    RAZORPAY_TEST_KEY_ID: 'rzp_test_B',
    RAZORPAY_TEST_KEY_SECRET: 'test-secret',
    RAZORPAY_TEST_WEBHOOK_SECRET: 'test-hook',
  };

  it('is live unless the mode says exactly "test"', () => {
    expect(paymentMode({})).toBe('live');
    expect(paymentMode({ RAZORPAY_MODE: 'TEST' })).toBe('live');
    expect(paymentMode({ RAZORPAY_MODE: ' test ' })).toBe('test');
  });

  it('uses only the live set in live mode', () => {
    expect(paymentKeys(env)).toEqual({ keyId: 'rzp_live_A', keySecret: 'live-secret' });
    expect(webhookSecret(env)).toBe('live-hook');
  });

  it('uses only the test set in test mode', () => {
    const t = { ...env, RAZORPAY_MODE: 'test' };
    expect(paymentKeys(t)).toEqual({ keyId: 'rzp_test_B', keySecret: 'test-secret' });
    expect(webhookSecret(t)).toBe('test-hook');
  });

  it('refuses a key put in the wrong slot', () => {
    expect(paymentKeys({ ...env, RAZORPAY_KEY_ID: 'rzp_test_X' })).toBeNull();
    expect(paymentKeys({ ...env, RAZORPAY_MODE: 'test', RAZORPAY_TEST_KEY_ID: 'rzp_live_X' })).toBeNull();
  });

  it('marks a test-mode alert as not real money, and counts test and live apart', async () => {
    expect(paymentAlert(captured(), [], 'test')).toMatch(/^🧪 <b>TEST MODE: not real money<\/b>/);
    expect(paymentAlert(captured(), [])).not.toContain('TEST');
    const store = memoryStore();
    const send = vi.fn(async () => true);
    const body = event(captured());
    const deliverAs = (mode: 'test' | 'live') =>
      handlePaymentWebhook({ rawBody: body, signature: sign(body), secret: SECRET, expectedPaise: FEE, store, send, mode });
    expect((await deliverAs('test')).outcome).toBe('alerted');
    expect((await deliverAs('live')).outcome).toBe('alerted');
  });
});
