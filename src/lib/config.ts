const rawSiteUrl = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim();

export const SITE_URL = (rawSiteUrl || 'https://khutwaa.vercel.app').replace(/\/+$/, '');

export function absoluteUrl(path: string) {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}
