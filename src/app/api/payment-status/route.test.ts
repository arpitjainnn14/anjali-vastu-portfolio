import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';

const ID = 'pay_SSSSSSSSSSSSSS';
const get = (id: string) => GET(new Request(`http://localhost/api/payment-status?id=${encodeURIComponent(id)}`));
const razorpaySays = (payment: object, status = 200) =>
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(payment), { status })));

beforeEach(() => {
  vi.stubEnv('RAZORPAY_MODE', '');
  vi.stubEnv('RAZORPAY_KEY_ID', 'rzp_live_route');
  vi.stubEnv('RAZORPAY_KEY_SECRET', 'secret');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('GET /api/payment-status', () => {
  it('confirms a payment Razorpay reports as captured for the fee, and is never cached', async () => {
    razorpaySays({ id: ID, amount: 215100, currency: 'INR', status: 'captured', email: 'x@example.com', contact: '+919800000000' });
    const res = await get(ID);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    const json = await res.json();
    expect(json).toEqual({ state: 'confirmed', id: ID, amount: 215100 });
    expect(JSON.stringify(json)).not.toMatch(/example\.com|9800000000/);
  });

  it('does not confirm a failed payment, an unknown one, or one for the wrong amount', async () => {
    razorpaySays({ id: ID, amount: 215100, currency: 'INR', status: 'failed' });
    expect(await (await get(ID)).json()).toEqual({ state: 'unconfirmed' });
    razorpaySays({ error: { description: 'not found' } }, 400);
    expect(await (await get(ID)).json()).toEqual({ state: 'unconfirmed' });
    razorpaySays({ id: ID, amount: 100, currency: 'INR', status: 'captured' });
    expect(await (await get(ID)).json()).toEqual({ state: 'unconfirmed' });
  });

  it('never asks Razorpay about something that is not a payment id', async () => {
    const fetcher = vi.fn();
    vi.stubGlobal('fetch', fetcher);
    for (const id of ['', 'pay_short', '../../orders', 'order_SSSSSSSSSSSSSS']) {
      expect(await (await get(id)).json()).toEqual({ state: 'unconfirmed' });
    }
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('says "unconfirmed", not "paid", when the keys are missing', async () => {
    vi.stubEnv('RAZORPAY_KEY_SECRET', '');
    expect(await (await get(ID)).json()).toEqual({ state: 'unconfirmed' });
  });
});
