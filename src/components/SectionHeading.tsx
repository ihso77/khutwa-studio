import { cn } from '../lib/cn';
import { useLanguage } from '../lib/i18n';

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  id?: string;
  align?: 'start' | 'center';
  tone?: 'light' | 'dark';
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  id,
  align = 'start',
  tone = 'light',
  className,
}: SectionHeadingProps) {
  const dark = tone === 'dark';
  const { lang } = useLanguage();

  return (
    <div
      className={cn(
        'max-w-2xl',
        align === 'center' && 'mx-auto text-center',
        className,
      )}
    >
      <span
        className={cn(
          'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-semibold leading-none',
          lang === 'en' && 'uppercase tracking-[0.14em]',
          dark
            ? 'border-white/15 bg-white/5 text-brand-200'
            : 'border-brand-100 bg-brand-50 text-brand-800',
        )}
      >
        <span
          className={cn('h-1.5 w-1.5 rounded-full', dark ? 'bg-brand-300' : 'bg-brand-600')}
          aria-hidden="true"
        />
        {eyebrow}
      </span>
      <h2
        id={id}
        className={cn(
          'mt-4 text-[1.65rem] font-bold leading-[1.35] tracking-[-0.025em] sm:text-3xl md:text-[2.15rem]',
          dark ? 'text-white' : 'text-navy',
        )}
      >
        {title}
      </h2>
      {subtitle ? (
        <p
          className={cn(
            'mt-3.5 text-[15px] leading-relaxed sm:text-base',
            dark ? 'text-brand-50/85' : 'text-body',
          )}
        >
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
