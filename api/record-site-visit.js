import { createClient } from '@supabase/supabase-js';

const trackedPaths = new Set(['/', '/chat', '/privacy']);
const sessionIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const allowedPayloadKeys = new Set(['sessionId', 'path', 'pageView']);
const MAX_BODY_BYTES = 2048;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 90;

// Only the real production host (plus the current Vercel deployment host) may
// write analytics. Spoofing the Host header no longer bypasses the check.
const allowedHosts = new Set(['khutwaa.vercel.app']);
for (const key of ['VERCEL_PROJECT_PRODUCTION_URL', 'VERCEL_URL']) {
  const value = process.env[key]?.trim();
  if (!value) continue;
  try {
    const host = new URL(value.startsWith('http') ? value : `https://${value}`).host.toLowerCase();
    if (host) allowedHosts.add(host);
  } catch {
    // Ignore malformed deployment values.
  }
}

const requestBuckets = new Map();

function applySecurityHeaders(response) {
  response.setHeader('Cache-Control', 'no-store, max-age=0');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Referrer-Policy', 'no-referrer');
  response.setHeader('Vary', 'Origin');
}

function sendError(response, status, message) {
  return response.status(status).json({ error: message });
}

function normalizeCountryCode(value) {
  const countryCode = Array.isArray(value) ? value[0] : value;
  if (typeof countryCode !== 'string') return null;

  const normalized = countryCode.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(normalized) ? normalized : null;
}

function parseBody(body) {
  if (typeof body === 'string') {
    try {
      return JSON.parse(body);
    } catch {
      return null;
    }
  }
  return body;
}

function clientIp(request) {
  const forwarded = request.headers['x-forwarded-for'];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  if (typeof raw === 'string') {
    const first = raw.split(',')[0]?.trim();
    if (first) return first;
  }

  const realIp = request.headers['x-real-ip'];
  const value = Array.isArray(realIp) ? realIp[0] : realIp;
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function isRateLimited(request) {
  const ip = clientIp(request);
  if (!ip) return false;

  const now = Date.now();
  const bucket = requestBuckets.get(ip);

  if (!bucket || now - bucket.start >= RATE_LIMIT_WINDOW_MS) {
    requestBuckets.set(ip, { start: now, count: 1 });

    if (requestBuckets.size > 5000) {
      for (const [key, value] of requestBuckets) {
        if (now - value.start >= RATE_LIMIT_WINDOW_MS) requestBuckets.delete(key);
      }
    }
    return false;
  }

  bucket.count += 1;
  return bucket.count > RATE_LIMIT_MAX_REQUESTS;
}

function hasTrustedOrigin(request) {
  const origin = request.headers.origin;
  if (typeof origin !== 'string' || !origin) return false;

  let parsed;
  try {
    parsed = new URL(origin);
  } catch {
    return false;
  }

  if (parsed.protocol !== 'https:') return false;
  if (!allowedHosts.has(parsed.host.toLowerCase())) return false;

  // Modern browsers label same-origin fetches. Reject explicit cross-site
  // calls; older clients that omit the header still pass the allowlist above.
  const fetchSite = request.headers['sec-fetch-site'];
  if (typeof fetchSite === 'string' && fetchSite && fetchSite !== 'same-origin') {
    return false;
  }

  return true;
}

function isValidPayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return false;

  const keys = Object.keys(payload);
  if (keys.length !== allowedPayloadKeys.size) return false;
  if (!keys.every((key) => allowedPayloadKeys.has(key))) return false;

  return (
    typeof payload.sessionId === 'string' &&
    sessionIdPattern.test(payload.sessionId) &&
    typeof payload.path === 'string' &&
    trackedPaths.has(payload.path) &&
    typeof payload.pageView === 'boolean'
  );
}

export default async function handler(request, response) {
  applySecurityHeaders(response);

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return sendError(response, 405, 'METHOD_NOT_ALLOWED');
  }

  if (!hasTrustedOrigin(request)) {
    return sendError(response, 403, 'INVALID_ORIGIN');
  }

  const contentType = String(request.headers['content-type'] ?? '').toLowerCase();
  if (!contentType.startsWith('application/json')) {
    return sendError(response, 415, 'UNSUPPORTED_MEDIA_TYPE');
  }

  const declaredLength = Number(request.headers['content-length'] ?? 0);
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return sendError(response, 413, 'PAYLOAD_TOO_LARGE');
  }

  if (isRateLimited(request)) {
    response.setHeader('Retry-After', '60');
    return sendError(response, 429, 'RATE_LIMITED');
  }

  const payload = parseBody(request.body);
  if (!isValidPayload(payload)) {
    return sendError(response, 400, 'INVALID_VISIT');
  }

  const serializedLength = Buffer.byteLength(JSON.stringify(payload), 'utf8');
  if (serializedLength > MAX_BODY_BYTES) {
    return sendError(response, 413, 'PAYLOAD_TOO_LARGE');
  }

  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Site analytics is missing its server-side Supabase configuration.');
    return sendError(response, 503, 'ANALYTICS_NOT_CONFIGURED');
  }

  let parsedSupabaseUrl;
  try {
    parsedSupabaseUrl = new URL(supabaseUrl);
  } catch {
    console.error('Site analytics has an invalid Supabase URL.');
    return sendError(response, 503, 'ANALYTICS_NOT_CONFIGURED');
  }

  if (parsedSupabaseUrl.protocol !== 'https:' || parsedSupabaseUrl.username || parsedSupabaseUrl.password) {
    console.error('Site analytics rejected a non-HTTPS Supabase URL.');
    return sendError(response, 503, 'ANALYTICS_NOT_CONFIGURED');
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    const { error } = await supabase.rpc('record_site_visit_with_country', {
      p_session_id: payload.sessionId,
      p_path: payload.path,
      p_page_view: payload.pageView,
      p_country_code: normalizeCountryCode(request.headers['x-vercel-ip-country']),
    });

    if (error) {
      if (/RATE_LIMITED/i.test(error.message)) {
        response.setHeader('Retry-After', '60');
        return sendError(response, 429, 'RATE_LIMITED');
      }
      console.error('Site analytics database request failed.', error.message);
      return sendError(response, 502, 'ANALYTICS_WRITE_FAILED');
    }
  } catch (error) {
    console.error(
      'Site analytics request failed.',
      error instanceof Error ? error.message : 'Unknown error',
    );
    return sendError(response, 502, 'ANALYTICS_WRITE_FAILED');
  }

  return response.status(204).end();
}
