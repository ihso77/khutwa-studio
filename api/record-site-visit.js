import { createClient } from '@supabase/supabase-js';

const trackedPaths = new Set(['/', '/chat', '/privacy']);
const sessionIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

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

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return sendError(response, 405, 'METHOD_NOT_ALLOWED');
  }

  const origin = request.headers.origin;
  let originHost;
  try {
    originHost = new URL(origin).host;
  } catch {
    return sendError(response, 403, 'INVALID_ORIGIN');
  }
  if (!origin || originHost !== request.headers.host) {
    return sendError(response, 403, 'INVALID_ORIGIN');
  }

  const payload = parseBody(request.body);
  if (
    !payload ||
    typeof payload !== 'object' ||
    typeof payload.sessionId !== 'string' ||
    !sessionIdPattern.test(payload.sessionId) ||
    typeof payload.path !== 'string' ||
    !trackedPaths.has(payload.path) ||
    typeof payload.pageView !== 'boolean'
  ) {
    return sendError(response, 400, 'INVALID_VISIT');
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
