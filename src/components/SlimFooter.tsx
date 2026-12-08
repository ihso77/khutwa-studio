import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../lib/i18n';
import { t } from '../content/site';

export function SlimFooter() {
  const { copy, lang } = useLanguage();

  return (
    <footer className="border-t border-navy/8 bg-cream">
      <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-[11px] text-body/80 sm:flex-row">
        <p>{t(copy.footer.copyright, { year: new Date().getFullYear() })}</p>
        <Link
          to="/privacy"
          className="inline-flex items-center gap-1.5 transition-colors hover:text-brand-800"
        >
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {copy.common.privacy}
        </Link>
        <span lang={lang === 'ar' ? 'en' : 'ar'} className="text-body/80">
          {lang === 'ar' ? 'Khutwa Studio' : 'خطوة ستوديو'}
        </span>
      </div>
    </footer>
  );
}
