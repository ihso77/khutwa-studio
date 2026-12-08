const rawSiteUrl = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim();

// TODO: replace the .example fallback with the real production domain before launch.
export const SITE_URL = (rawSiteUrl || 'https://khutwa-studio.example').replace(/\/+$/, '');

export function absoluteUrl(path: string) {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}
