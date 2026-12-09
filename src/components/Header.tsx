import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronLeft, Menu, MessageCircle, ShieldCheck, X } from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import { cn } from '../lib/cn';
import { ButtonLink } from './Button';
import { LanguageToggle } from './LanguageToggle';
import { Logo } from './Logo';

const navItems = [
  { key: 'home', hash: '' },
  { key: 'services', hash: '#services' },
  { key: 'process', hash: '#process' },
  { key: 'packages', hash: '#packages' },
  { key: 'projects', hash: '#demo-projects' },
  { key: 'faq', hash: '#faq' },
  { key: 'contact', hash: '#contact' },
] as const;

export function Header() {
  const { copy } = useLanguage();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const activeHash = location.pathname === '/' ? location.hash : '';

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b border-navy/8 bg-lavender transition-shadow duration-300',
        scrolled && 'shadow-soft',
      )}
    >
      <div className="container-page flex h-[76px] items-center gap-3">
        <Logo />

        <nav className="ms-auto hidden items-center gap-0.5 lg:flex" aria-label={copy.nav.menu}>
          {navItems.map((item) => {
            const isActive = item.hash ? activeHash === item.hash : activeHash === '';
            return (
              <Link
                key={item.key}
                to={item.hash ? `/${item.hash}` : '/'}
                aria-current={isActive ? 'location' : undefined}
                className={cn(
                  'relative rounded-lg px-3 py-2 text-[13px] font-semibold transition-colors',
                  isActive
                    ? 'text-brand-800'
                    : 'text-body hover:bg-sand/70 hover:text-navy',
                )}
              >
                {copy.nav[item.key]}
                {isActive ? (
                  <span
                    className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-brand-600"
                    aria-hidden="true"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="ms-auto flex items-center gap-1.5 lg:ms-0">
          <LanguageToggle />
          <ButtonLink to="/chat" size="sm" className="!hidden md:!inline-flex">
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            {copy.common.chatWithUs}
          </ButtonLink>
          <Link
            to="/chat"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-white shadow-sm transition-colors hover:bg-brand-700 md:!hidden"
            aria-label={copy.common.chatWithUs}
          >
            <MessageCircle className="h-4.5 w-4.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="ms-0.5 inline-flex h-10 w-10 items-center justify-center rounded-full border border-navy/10 text-navy transition-colors hover:bg-sand lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? copy.nav.closeMenu : copy.nav.menu}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-navigation"
          className="fixed inset-x-0 bottom-0 top-[76px] z-40 overflow-y-auto border-t border-navy/8 bg-cream lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={copy.nav.menu}
        >
          <nav className="container-page flex min-h-full flex-col py-5" aria-label={copy.nav.menu}>
            <ul className="space-y-1">
              {navItems.map((item, index) => {
                const isActive = item.hash ? activeHash === item.hash : activeHash === '';
                return (
                  <li key={item.key}>
                    <Link
                      to={item.hash ? `/${item.hash}` : '/'}
                      aria-current={isActive ? 'location' : undefined}
                      className={cn(
                        'flex items-center gap-3 rounded-2xl px-3 py-3.5 text-[17px] font-semibold transition-colors',
                        isActive
                          ? 'bg-surface text-brand-800 shadow-sm'
                          : 'text-navy hover:bg-surface/75',
                      )}
                    >
                      <span className="w-6 text-[11px] font-medium text-body/75">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="flex-1">{copy.nav[item.key]}</span>
                      <ChevronLeft
                        className="rtl-flip h-4 w-4 text-body/40"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-auto space-y-4 border-t border-navy/10 pt-6">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-semibold text-body">{copy.common.languageLabel}</span>
                <LanguageToggle />
              </div>
              <ButtonLink to="/chat" size="lg" className="w-full justify-center">
                <MessageCircle className="h-4.5 w-4.5" aria-hidden="true" />
                {copy.common.chatWithUs}
              </ButtonLink>
              <Link
                to="/privacy"
                className="flex items-center justify-center gap-1.5 py-1 text-xs font-medium text-body"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.common.privacy}
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
