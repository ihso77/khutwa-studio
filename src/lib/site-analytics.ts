const sessionStorageKey = 'khutwa_site_visitor_session';
const trackedPaths = new Set(['/', '/chat', '/privacy']);
let lastTrackedPath = '';
let lastTrackedAt = 0;

function createSessionId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function getSessionId() {
  const stored = window.sessionStorage.getItem(sessionStorageKey);
  if (stored && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(stored)) {
    return stored;
  }

  const sessionId = createSessionId();
  window.sessionStorage.setItem(sessionStorageKey, sessionId);
  return sessionId;
}

export async function recordSiteVisit(path: string, pageView: boolean) {
  if (!trackedPaths.has(path)) return;
  if (import.meta.env.DEV) return;

  const now = Date.now();
  if (path === lastTrackedPath && now - lastTrackedAt < 1500) return;
  lastTrackedPath = path;
  lastTrackedAt = now;

  const response = await fetch('/api/record-site-visit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionId: getSessionId(),
      path,
      pageView,
    }),
  });

  if (response.status !== 204) {
    lastTrackedPath = '';
    throw new Error(`Site analytics request failed with status ${response.status}.`);
  }
}
