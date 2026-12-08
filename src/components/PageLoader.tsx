import { Loader2 } from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import { LogoImage } from './Logo';

export function PageLoader() {
  const { copy } = useLanguage();

  return (
    <div className="flex min-h-dvh items-center justify-center bg-cream">
      <div className="flex flex-col items-center" role="status" aria-live="polite">
        <span className="inline-flex shrink-0 bg-lavender">
          <LogoImage className="h-14 w-auto" />
        </span>
        <Loader2 className="mt-2 h-5 w-5 animate-spin text-brand-600" aria-hidden="true" />
        <span className="mt-2 text-xs text-body">{copy.common.loading}</span>
      </div>
    </div>
  );
}
