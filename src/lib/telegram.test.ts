import { afterEach, describe, expect, it, vi } from 'vitest';
import { contactAlert, escapeHtml, sendTelegram } from './telegram';

describe('escapeHtml', () => {
  it('escapes the characters Telegram HTML mode reads', () => {
    expect(escapeHtml('<b>Ravi & sons</b>')).toBe('&lt;b&gt;Ravi &amp; sons&lt;/b&gt;');
  });
});

describe('contactAlert', () => {
  it('lists what the visitor sent, escaped', () => {
    const text = contactAlert({
      name: 'Ravi <Kumar>',
      phone: '98100 00000',
      email: '',
      service: 'Numerology',
      message: 'Is 2027 good for a new shop?',
      locale: 'hi',
    });
    expect(text).toContain('Ravi &lt;Kumar&gt;');
    expect(text).toContain('<b>Topic:</b> Numerology');
    expect(text).toContain('Page language:</b> Hindi');
    expect(text).not.toContain('Email:');
  });
});

describe('sendTelegram', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('does nothing without a token or chat', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    expect(await sendTelegram('hi', { token: '', chatId: '1' })).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('never throws when the network fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await sendTelegram('hi', { token: 't', chatId: '1' })).toBe(false);
  });
});
