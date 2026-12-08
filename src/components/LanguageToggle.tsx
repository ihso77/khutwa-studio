import { useLanguage } from '../lib/i18n';
import { cn } from '../lib/cn';

export function LanguageToggle({ className }: { className?: string }) {
  const { lang, setLang, copy } = useLanguage();

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border border-navy/12 bg-surface p-0.5',
        className,
      )}
      role="group"
      aria-label={copy.common.languageLabel}
    >
      <button
        type="button"
        lang="ar"
        onClick={() => setLang('ar')}
        aria-pressed={lang === 'ar'}
        aria-label={copy.common.switchToArabic}
        className={cn(
          'rounded-full px-2.5 py-1.5 text-[11px] font-bold leading-none transition-colors',
          lang === 'ar'
            ? 'bg-brand-700 text-white shadow-sm'
            : 'text-body hover:bg-brand-50 hover:text-navy',
        )}
      >
        AR
      </button>
      <button
        type="button"
        lang="en"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        aria-label={copy.common.switchToEnglish}
        className={cn(
          'rounded-full px-2.5 py-1.5 text-[11px] font-bold leading-none transition-colors',
          lang === 'en'
            ? 'bg-brand-700 text-white shadow-sm'
            : 'text-body hover:bg-brand-50 hover:text-navy',
        )}
      >
        EN
      </button>
    </div>
  );
}
