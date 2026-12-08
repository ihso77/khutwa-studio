import { Instagram, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../lib/i18n';
import { t } from '../content/site';
import { Logo } from './Logo';

const quickLinks = [
  { key: 'services', to: '/#services' },
  { key: 'process', to: '/#process' },
  { key: 'projects', to: '/#demo-projects' },
  { key: 'faq', to: '/#faq' },
  { key: 'contact', to: '/#contact' },
] as const;

export function Footer() {
  const { copy, lang } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-navy text-brand-50/85">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-32 end-[-8rem] h-80 w-80 rounded-full bg-brand-500/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="container-page relative py-14 md:py-16">
        <div className="grid gap-10 md:grid-cols-[1.4fr_0.8fr_0.8fr] lg:gap-16">
          <div className="max-w-sm">
            <Logo inverse className="rounded-2xl border border-white/10 p-2" />
            <p className="mt-5 text-sm leading-7 text-brand-50/85">{copy.footer.about}</p>
            <p className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-brand-100/70">
              <span className="h-px w-6 bg-brand-500/60" aria-hidden="true" />
              {copy.footer.builtIn}
            </p>
          </div>

          <nav aria-label={copy.footer.quickLinks}>
            <h2
              className={
                lang === 'en'
                  ? 'text-xs font-semibold uppercase tracking-[0.14em] text-brand-100'
                  : 'text-sm font-semibold text-brand-100'
              }
            >
              {copy.footer.quickLinks}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {quickLinks.map((item) => (
                <li key={item.key}>
                  <Link
                    to={item.to}
                    className="text-sm text-brand-50/85 transition-colors hover:text-white"
                  >
                    {copy.nav[item.key]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2
              className={
                lang === 'en'
                  ? 'text-xs font-semibold uppercase tracking-[0.14em] text-brand-100'
                  : 'text-sm font-semibold text-brand-100'
              }
            >
              {copy.footer.contactTitle}
            </h2>
            <ul className="mt-4 space-y-3.5 text-sm">
              <li>
                <div className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
                  <div>
                    <span className="block text-[11px] text-brand-100/70">{copy.footer.emailLabel}</span>
                    {/* TODO: replace with the real, monitored email address before launch. */}
                    <span className="mt-0.5 block text-brand-50/90">{copy.footer.emailPlaceholder}</span>
                  </div>
                </div>
              </li>
              <li>
                {/* TODO: replace with the real Instagram profile URL before launch. */}
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5">
                    <Instagram className="h-4 w-4 text-brand-300" aria-hidden="true" />
                  </span>
                  <span className="text-xs text-brand-100/70">{copy.footer.instagramLabel}</span>
                </div>
              </li>
            </ul>
            <Link
              to="/chat"
              className="mt-6 inline-flex h-10 items-center rounded-xl bg-white/10 px-4 text-xs font-semibold text-white transition-colors hover:bg-white/15"
            >
              {copy.common.chatWithUs}
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-brand-100/70 sm:flex-row sm:items-center sm:justify-between">
          <p>{t(copy.footer.copyright, { year })}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/privacy" className="transition-colors hover:text-white">
              {copy.footer.privacy}
            </Link>
            <span className="hidden h-3 w-px bg-white/15 sm:block" aria-hidden="true" />
            <span lang={lang === 'ar' ? 'en' : 'ar'} dir={lang === 'ar' ? 'ltr' : 'rtl'}>
              {lang === 'ar' ? 'Khutwa Studio' : 'خطوة ستوديو'}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
