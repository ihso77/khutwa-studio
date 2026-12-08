import { Link } from 'react-router-dom';
import { useLanguage } from '../lib/i18n';
import { cn } from '../lib/cn';

/**
 * The official Khutwa Studio logo image (attached artwork, lavender
 * background preserved). In the header it sits on a matching lavender
 * plate so the baked-in background blends seamlessly.
 */
export function LogoImage({ className }: { className?: string }) {
  const { copy } = useLanguage();

  return (
    <img
      src="/brand/khutwa-studio-logo-480.png"
      srcSet="/brand/khutwa-studio-logo-480.png 480w, /brand/khutwa-studio-logo-960.png 960w"
      sizes="(min-width: 640px) 200px, 55vw"
      alt={copy.common.brandName}
      width={960}
      height={392}
      loading="eager"
      decoding="async"
      draggable={false}
      className={cn('block w-auto shrink-0 select-none', className)}
    />
  );
}

type LogoProps = {
  inverse?: boolean;
  compact?: boolean;
  className?: string;
  linkTo?: string;
};

export function Logo({ inverse = false, compact: _compact = false, className, linkTo = '/' }: LogoProps) {
  const { copy } = useLanguage();

  return (
    <Link
      to={linkTo}
      className={cn('group inline-flex shrink-0 items-center outline-offset-4', className)}
      aria-label={`${copy.common.brandName} — ${copy.nav.home}`}
    >
      <span className="inline-flex shrink-0 bg-lavender">
        <LogoImage
          className={
            inverse
              ? 'h-20 w-auto max-w-[min(200px,75vw)] sm:max-w-[200px]'
              : 'h-10 w-auto max-w-[min(200px,55vw)] md:h-12 md:max-w-[200px]'
          }
        />
      </span>
    </Link>
  );
}
