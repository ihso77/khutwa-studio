// Supabase Edge Function: telegram-notify
// ---------------------------------------------------------------------------
// Called by a database trigger (pg_net) after a visitor message is inserted.
// The trigger sends the shared secret in x-webhook-secret; this function does
// NOT trust its caller without it. The Telegram bot token and chat id exist
// only as Edge Function secrets.
//
// Required secrets:
//   TELEGRAM_BOT_TOKEN      e.g. 123456789:AA...
//   TELEGRAM_CHAT_ID        e.g. 123456789 or -1001234567890
//   TELEGRAM_WEBHOOK_SECRET long random value shared with private.app_config
//   ADMIN_URL               e.g. https://your-site.com/admin
//
// Deploy with JWT verification disabled (see supabase/config.toml); the
// webhook secret is the authentication mechanism.
// ---------------------------------------------------------------------------

type VisitorMessagePayload = {
  message_id?: string;
  conversation_id?: string;
  visitor_name?: string;
  message?: string;
  created_at?: string;
};

const MAX_BODY_BYTES = 8 * 1024;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

/** Constant-time comparison for the shared webhook secret. */
function secretsMatch(provided: string, expected: string) {
  if (provided.length !== expected.length) return false;
  let difference = 0;
  for (let index = 0; index < provided.length; index += 1) {
    difference |= provided.charCodeAt(index) ^ expected.charCodeAt(index);
  }
  return difference === 0;
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatTime(value: string | undefined) {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Muscat',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

function safeAdminUrl(value: string | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    return url.toString();
  } catch {
    return null;
  }
}

function readPayload(raw: string): VisitorMessagePayload | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
  return parsed as VisitorMessagePayload;
}

function validate(payload: VisitorMessagePayload) {
  const conversationId = payload.conversation_id?.trim() ?? '';
  const visitorName = payload.visitor_name?.trim() ?? '';
  const message = payload.message?.trim() ?? '';

  if (!UUID_PATTERN.test(conversationId)) return null;
  if (visitorName.length < 1 || visitorName.length > 100) return null;
  if (message.length < 1 || message.length > 1000) return null;

  return { conversationId, visitorName, message, createdAt: payload.created_at };
}

Deno.serve(async (request) => {
  if (request.method !== 'POST') {
    return json({ error: 'method_not_allowed' }, 405);
  }

  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return json({ error: 'unsupported_media_type' }, 415);
  }

  const expectedSecret = Deno.env.get('TELEGRAM_WEBHOOK_SECRET')?.trim() ?? '';
  const providedSecret = request.headers.get('x-webhook-secret')?.trim() ?? '';
  if (!expectedSecret || !providedSecret || !secretsMatch(providedSecret, expectedSecret)) {
    return json({ error: 'unauthorized' }, 401);
  }

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return json({ error: 'bad_request' }, 400);
  }
  if (raw.length > MAX_BODY_BYTES) {
    return json({ error: 'payload_too_large' }, 413);
  }

  const parsed = readPayload(raw);
  const valid = parsed ? validate(parsed) : null;
  if (!valid) {
    return json({ error: 'invalid_payload' }, 400);
  }

  const botToken = Deno.env.get('TELEGRAM_BOT_TOKEN')?.trim() ?? '';
  const chatId = Deno.env.get('TELEGRAM_CHAT_ID')?.trim() ?? '';
  if (!botToken || !chatId) {
    console.error('telegram-notify: missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID');
    return json({ error: 'not_configured' }, 500);
  }

  const adminUrl = safeAdminUrl(Deno.env.get('ADMIN_URL'));
  const when = formatTime(valid.createdAt);

  const lines = [
    '<b>New message — Khutwa Studio</b>',
    `<b>Name:</b> ${escapeHtml(valid.visitorName)}`,
  ];
  if (when) lines.push(`<b>Time:</b> ${escapeHtml(when)}`);
  lines.push('', escapeHtml(valid.message));
  if (adminUrl) {
    lines.push('', `<a href="${escapeHtml(adminUrl)}">Open the admin dashboard</a>`);
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join('\n'),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      // Log only Telegram's status/description — never the token or message body.
      const telegramError = (await response.json().catch(() => null)) as
        | { description?: string }
        | null;
      console.error(
        'telegram-notify: Telegram rejected the message',
        response.status,
        telegramError?.description ?? 'unknown error',
      );
      return json({ error: 'telegram_failed' }, 502);
    }
  } catch {
    console.error('telegram-notify: request to Telegram failed');
    return json({ error: 'telegram_unreachable' }, 502);
  }

  return json({ ok: true });
});
