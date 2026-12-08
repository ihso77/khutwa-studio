import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../lib/i18n';
import { LanguageToggle } from './LanguageToggle';
import { Logo } from './Logo';

export function PageHeader({ privacyLink = false }: { privacyLink?: boolean }) {
  const { copy } = useLanguage();

  return (
    <header className="relative z-30 border-b border-navy/8 bg-lavender">
      <div className="container-page flex h-[76px] items-center justify-between gap-3">
        <Logo />
        <div className="flex items-center gap-2.5">
          {privacyLink ? (
            <Link
              to="/privacy"
              className="hidden items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-body transition-colors hover:bg-sand hover:text-navy md:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.common.privacy}
            </Link>
          ) : null}
          <LanguageToggle />
          <Link
            to="/"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-navy/10 bg-surface px-3 text-xs font-semibold text-navy transition-colors hover:border-brand-600/30 hover:bg-brand-50"
          >
            <ArrowLeft className="rtl-flip h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">{copy.common.backToSite}</span>
            <span className="sr-only md:hidden">{copy.common.backToSite}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
