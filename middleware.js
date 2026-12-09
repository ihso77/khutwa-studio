// Vercel Edge Middleware — the first line of defense for the public site.
// It blocks exploit scanners, dangerous paths, unsupported methods, malicious
// user agents, and per-IP request floods before they reach the app or API.
// This is a best-effort layer; Vercel also provides platform-level DDoS
// protection, and the database keeps its own rate limits.

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 180;
const MAX_API_BODY_BYTES = 4096;

const ALLOWED_METHODS = new Set(['GET', 'HEAD', 'POST', 'OPTIONS']);

// Paths used by vulnerability scanners, leaked-secret probes, and common CMS
// exploit kits. The site is a static React app, so none of these are legitimate.
const BLOCKED_PATH_PATTERNS = [
  /^\/(?:\.env(?:\.|$)|\.git(?:\/|$)|\.svn(?:\/|$)|\.hg(?:\/|$)|\.aws(?:\/|$)|\.ssh(?:\/|$)|\.htaccess|\.htpasswd|\.ds_store)/i,
  /^\/(?:wp-admin|wp-login|wp-content|wp-includes|wp-json|xmlrpc\.php)(?:\/|$)/i,
  /^\/(?:phpmyadmin|pma|adminer|myadmin|dbadmin|mysql)(?:\/|$)/i,
  /^\/(?:vendor|composer\.(?:json|lock)|package(?:-lock)?\.json|yarn\.lock|pnpm-lock\.yaml)(?:\/|$)/i,
  /^\/(?:cgi-bin|server-status|server-info|actuator)(?:\/|$)/i,
  /^\/(?:etc\/passwd|etc\/shadow|proc\/self|windows\/win\.ini)/i,
  /^\/(?:config|config\.json|configuration\.php|settings\.py|web\.config|app\.config)(?:\/|$)/i,
  /\.(?:php\d?|phtml|asp|aspx|ashx|jsp|jspx|cgi|pl|py|rb|sh|bash|env|ini|bak|old|orig|sql|tar|tgz|gz|zip|rar|7z|yml|yaml)$/i,
];

// Known automated attack and scanning tools. Normal browsers and search
// engine crawlers are not affected. User agents are spoofable, so this is one
// signal among several rather than the only control.
const BLOCKED_USER_AGENT =
  /(?:sqlmap|nikto|nmap|masscan|zgrab|nuclei|acunetix|nessus|openvas|wpscan|dirbuster|gobuster|feroxbuster|ffuf|wfuzz|hydra|w3af|arachni|skipfish|commix|xsstrike|joomscan|droopescan|python-requests|aiohttp|go-http-client|libwww-perl|winhttp|scrapy|java\/\d)/i;

const requestBuckets = new Map();

function securityHeaders() {
  return {
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
    'referrer-policy': 'strict-origin-when-cross-origin',
  };
}

function plainResponse(status, body, extraHeaders = {}) {
  return new Response(body, {
    status,
    headers: {
      ...securityHeaders(),
      'content-type': 'text/plain; charset=utf-8',
      ...extraHeaders,
    },
  });
}

function clientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for') ?? '';
  const first = forwarded.split(',')[0]?.trim();
  if (first) return first;

  const realIp = request.headers.get('x-real-ip')?.trim();
  return realIp || null;
}

function isRateLimited(request) {
  const ip = clientIp(request);
  if (!ip) return false;

  const now = Date.now();
  const bucket = requestBuckets.get(ip);

  if (!bucket || now - bucket.start >= WINDOW_MS) {
    requestBuckets.set(ip, { start: now, count: 1 });

    // Keep the in-memory map bounded on long-lived edge instances.
    if (requestBuckets.size > 5000) {
      for (const [key, value] of requestBuckets) {
        if (now - value.start >= WINDOW_MS) requestBuckets.delete(key);
      }
    }
    return false;
  }

  bucket.count += 1;
  return bucket.count > MAX_REQUESTS_PER_WINDOW;
}

export default function middleware(request) {
  const method = request.method.toUpperCase();
  if (!ALLOWED_METHODS.has(method)) {
    return plainResponse(405, 'Method Not Allowed', {
      allow: 'GET, HEAD, POST, OPTIONS',
    });
  }

  if (BLOCKED_USER_AGENT.test(request.headers.get('user-agent') ?? '')) {
    return plainResponse(403, 'Forbidden');
  }

  const url = new URL(request.url);
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return plainResponse(400, 'Bad Request');
  }

  // Reject control characters and path traversal attempts after decoding.
  if (
    pathname.includes('\0') ||
    pathname.includes('\r') ||
    pathname.includes('\n') ||
    pathname.split('/').includes('..')
  ) {
    return plainResponse(400, 'Bad Request');
  }

  if (BLOCKED_PATH_PATTERNS.some((pattern) => pattern.test(pathname))) {
    return plainResponse(404, 'Not Found');
  }

  if (pathname === '/api/record-site-visit') {
    const declaredLength = Number(request.headers.get('content-length') ?? '0');
    if (Number.isFinite(declaredLength) && declaredLength > MAX_API_BODY_BYTES) {
      return plainResponse(413, 'Payload Too Large');
    }
  }

  if (isRateLimited(request)) {
    return plainResponse(429, 'Too Many Requests', { 'retry-after': '60' });
  }

  // Continue to the app, API, or static asset.
  return undefined;
}

export const config = {
  // Static build assets are immutable and safe; everything else passes through
  // the firewall checks above.
  matcher: ['/((?!assets/).*)'],
};
