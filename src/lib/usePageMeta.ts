import { useEffect } from 'react';
import { copy, type Lang } from '../content/site';
import { absoluteUrl } from './config';
import { recordSiteVisit } from './site-analytics';

let visitTrackingErrorReported = false;

type PageMeta = {
  title: string;
  description: string;
  path: string;
  image?: string;
  noindex?: boolean;
};

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.content = content;
}

function setLink(rel: string, href: string) {
  let link = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!link) {
    link = document.createElement('link');
    link.rel = rel;
    document.head.appendChild(link);
  }
  link.href = href;
}

function setJsonLd(id: string, data: Record<string, unknown> | null) {
  const existing = document.getElementById(id);
  if (!data) {
    existing?.remove();
    return;
  }
  const script = (existing as HTMLScriptElement | null) ?? document.createElement('script');
  script.id = id;
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(data);
  if (!existing) document.head.appendChild(script);
}

export function usePageMeta(lang: Lang, meta: PageMeta, includeOrgSchema = false) {
  useEffect(() => {
    const localized = copy[lang].meta;
    const image = absoluteUrl(meta.image ?? localized.ogImage);
    const url = absoluteUrl(meta.path);
    const ogLocale = localized.ogLocale;
    const alternateLocale = lang === 'ar' ? 'en_US' : 'ar_OM';

    document.title = meta.title;

    setMeta('name', 'description', meta.description);
    setMeta('name', 'robots', meta.noindex ? 'noindex, nofollow' : 'index, follow');
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:site_name', localized.siteName);
    setMeta('property', 'og:title', meta.title);
    setMeta('property', 'og:description', meta.description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', image);
    setMeta('property', 'og:image:alt', localized.ogImageAlt);
    setMeta('property', 'og:locale', ogLocale);
    setMeta('property', 'og:locale:alternate', alternateLocale);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', meta.title);
    setMeta('name', 'twitter:description', meta.description);
    setMeta('name', 'twitter:image', image);
    setLink('canonical', url);

    setJsonLd(
      'khutwa-org-schema',
      includeOrgSchema
        ? {
            '@context': 'https://schema.org',
            '@type': 'ProfessionalService',
            name: lang === 'ar' ? 'خطوة ستوديو' : 'Khutwa Studio',
            alternateName: lang === 'ar' ? 'Khutwa Studio' : 'خطوة ستوديو',
            description: meta.description,
            url: absoluteUrl('/'),
            image,
            logo: absoluteUrl('/brand/khutwa-studio-logo.png'),
            areaServed: ['Oman', 'Gulf Cooperation Council'],
            knowsLanguage: ['ar', 'en'],
            priceRange: 'Quote on request',
          }
        : null,
    );
  }, [includeOrgSchema, lang, meta.description, meta.image, meta.noindex, meta.path, meta.title]);

  useEffect(() => {
    if (meta.path === '/admin') return;

    const track = (pageView: boolean) => {
      void recordSiteVisit(meta.path, pageView).catch((error: unknown) => {
        if (visitTrackingErrorReported) return;
        visitTrackingErrorReported = true;
        console.warn('Anonymous site analytics could not be recorded.', error);
      });
    };

    track(true);
    const heartbeat = window.setInterval(() => {
      if (document.visibilityState === 'visible') track(false);
    }, 60_000);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') track(false);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.clearInterval(heartbeat);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [meta.path]);
}
