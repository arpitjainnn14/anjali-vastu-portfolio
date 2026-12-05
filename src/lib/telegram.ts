/**
 * Alerts to Anjali's phone through a Telegram bot: a new contact-form message.
 * (Payments are reported by Razorpay itself, by email and SMS.) Telegram's Bot
 * API is free, unlike WhatsApp's business API, and needs no app of ours.
 *
 * Server-only. The bot token and the chat to post to are secrets
 * (TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID): Cloudflare dashboard in production,
 * `.dev.vars` locally. Without them every send is a quiet no-op, so a missing
 * secret never breaks the form or the webhook.
 *
 * Sending never throws. An alert is a convenience; the booking or message it
 * reports has already happened, and a failed ping must not turn into an error
 * the visitor sees.
 */

/** Telegram's HTML mode needs these three escaped; nothing else. */
export function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export type ContactAlertInput = {
  name: string;
  phone: string;
  email: string;
  service: string;
  message: string;
  locale: string;
};

export function contactAlert(v: ContactAlertInput): string {
  const lines = [
    '📩 <b>New message from the website</b>',
    '',
    `<b>Name:</b> ${escapeHtml(v.name)}`,
    `<b>Phone:</b> ${escapeHtml(v.phone)}`,
  ];
  if (v.email) lines.push(`<b>Email:</b> ${escapeHtml(v.email)}`);
  if (v.service) lines.push(`<b>Topic:</b> ${escapeHtml(v.service)}`);
  if (v.locale === 'hi') lines.push('<b>Page language:</b> Hindi');
  lines.push('', `<b>Question:</b>\n${escapeHtml(v.message)}`);
  return lines.join('\n');
}

/**
 * Post a message to Anjali's chat. Resolves true when Telegram accepted it,
 * false otherwise (no secrets, network error, Telegram refused). Never throws.
 */
export async function sendTelegram(
  text: string,
  env: { token?: string; chatId?: string } = {
    token: process.env.TELEGRAM_BOT_TOKEN,
    chatId: process.env.TELEGRAM_CHAT_ID,
  },
): Promise<boolean> {
  if (!env.token || !env.chatId) return false;
  try {
    const response = await fetch(`https://api.telegram.org/bot${env.token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: env.chatId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) {
      /* Status only: the response can echo the chat, never the token. */
      console.error('[telegram] send failed', { status: response.status });
    }
    return response.ok;
  } catch (error) {
    console.error('[telegram] send failed', { error: (error as Error).name });
    return false;
  }
}
