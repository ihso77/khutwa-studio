import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  BadgePercent,
  Check,
  Crown,
  Infinity as InfinityIcon,
  Rocket,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import { t } from '../content/site';
import { cn } from '../lib/cn';
import { Reveal } from './Reveal';

const cardIcons = [Rocket, Zap, Crown];

const cardAccents = [
  {
    glow: 'bg-brand-400/20',
    icon: 'text-brand-200',
    check: 'bg-brand-300/10 text-brand-300',
  },
  {
    glow: 'bg-amber-300/20',
    icon: 'text-amber-200',
    check: 'bg-amber-300/15 text-amber-200',
  },
  {
    glow: 'bg-fuchsia-400/20',
    icon: 'text-fuchsia-200',
    check: 'bg-fuchsia-300/10 text-fuchsia-200',
  },
];

const particles = Array.from({ length: 26 }, (_, index) => ({
  left: `${(index * 41 + 7) % 100}%`,
  delay: `${(index % 8) * 0.55}s`,
  duration: `${5.5 + (index % 5) * 1.3}s`,
  size: `${1.5 + (index % 3)}px`,
}));

function Marquee({ text, reverse = false }: { text: string; reverse?: boolean }) {
  return (
    <div
      dir="ltr"
      className="pk-marquee-track"
      style={reverse ? { animationDirection: 'reverse' } : undefined}
    >
      {[0, 1].map((group) => (
        <div key={group} className="flex shrink-0 items-center">
          {[0, 1, 2].map((item) => (
            <span
              key={item}
              className="mx-4 inline-flex items-center gap-2 text-[10px] font-bold tracking-wide text-amber-200/90"
            >
              <Zap className="h-3 w-3 shrink-0" aria-hidden="true" />
              {text}
              <Sparkles className="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

export function PackagesSection() {
  const { copy } = useLanguage();
  const packagesCopy = copy.packages;
  const navigate = useNavigate();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const handleSelect = (item: { name: string; price: number }) => {
    const message = t(packagesCopy.selectMessage, { name: item.name, price: item.price });
    navigate('/chat', { state: { packageMessage: message } });
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    event.currentTarget.style.setProperty('--pk-spot-x', `${x}px`);
    event.currentTarget.style.setProperty('--pk-spot-y', `${y}px`);
    event.currentTarget.style.setProperty('--pk-rx', `${(y / rect.height - 0.5) * -6}deg`);
    event.currentTarget.style.setProperty('--pk-ry', `${(x / rect.width - 0.5) * 6}deg`);
  };

  const handlePointerLeave = (event: ReactPointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty('--pk-rx', '0deg');
    event.currentTarget.style.setProperty('--pk-ry', '0deg');
  };

  return (
    <section
      ref={sectionRef}
      id="packages"
      aria-labelledby="packages-title"
      className="relative scroll-mt-24 overflow-hidden bg-[#05051c] pb-16 text-white sm:pb-20 md:pb-24"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="pk-aurora" />
        <div className="pk-grid absolute inset-0 opacity-60" />
        <div className="pk-scanlines absolute inset-0 opacity-[0.06]" />
        <div className="pk-vignette absolute inset-0" />
        {particles.map((particle, index) => (
          <span
            key={index}
            className="pk-particle"
            style={{
              left: particle.left,
              width: particle.size,
              height: particle.size,
              animationDelay: particle.delay,
              animationDuration: particle.duration,
            }}
          />
        ))}
      </div>

      <div className="relative overflow-hidden border-b border-amber-200/20 bg-gradient-to-r from-amber-400/15 via-amber-300/10 to-amber-400/15 py-2">
        <Marquee text={packagesCopy.marquee} />
      </div>

      <div className="container-page relative pt-12 sm:pt-16">
        <Reveal>
          <header className="relative mx-auto max-w-3xl text-center">
            <div
              className="pointer-events-none absolute left-1/2 top-0 h-32 w-80 -translate-x-1/2 rounded-full bg-amber-300/10 blur-3xl"
              aria-hidden="true"
            />
            <span className="relative inline-flex items-center gap-1.5 rounded-full border border-amber-200/30 bg-amber-300/10 px-3 py-1 text-[10px] font-bold text-amber-200">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {packagesCopy.eyebrow}
            </span>
            <h2
              id="packages-title"
              className="relative mt-4 text-[1.7rem] font-extrabold leading-[1.35] text-white sm:text-[2.2rem] md:text-[2.5rem]"
            >
              {packagesCopy.bannerTitle}{' '}
              <span className="pk-gradient-text">{packagesCopy.bannerTitleAccent}</span>
            </h2>
            <p className="relative mx-auto mt-3 max-w-2xl text-[13px] leading-7 text-brand-50/70 sm:text-[14px]">
              {packagesCopy.bannerSubtitle}
            </p>

            <div className="relative mt-6 flex flex-wrap items-center justify-center gap-3">
              <span className="pk-discount inline-flex rotate-[-3deg] items-center gap-2 rounded-full px-4 py-1.5 text-[11px] font-extrabold">
                <BadgePercent className="h-4 w-4" aria-hidden="true" />
                {packagesCopy.discount} · {packagesCopy.limited}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-300/25 bg-brand-300/[0.08] px-4 py-1.5 text-[11px] font-bold text-brand-100">
                <InfinityIcon className="h-4 w-4 text-brand-300" aria-hidden="true" />
                {packagesCopy.unlimited}
              </span>
            </div>
          </header>
        </Reveal>

        <div className="relative mt-9 grid gap-4 sm:gap-5 lg:mt-12 lg:grid-cols-3 lg:items-stretch">
          {packagesCopy.items.map((item, index) => {
            const Icon = cardIcons[index] ?? Rocket;
            const accent = cardAccents[index] ?? cardAccents[0];
            const featured = index === 1;

            return (
              <div
                key={item.id}
                className={cn(
                  'transition-opacity duration-300',
                  inView ? 'pk-card-enter' : 'opacity-0',
                )}
                style={{ animationDelay: `${120 + index * 140}ms` }}
              >
                <article
                  onPointerMove={handlePointerMove}
                  onPointerLeave={handlePointerLeave}
                  className={cn(
                    'pk-card group relative flex h-full flex-col overflow-hidden rounded-3xl border p-5 transition-transform duration-300 hover:-translate-y-1.5 sm:p-6',
                    featured
                      ? 'border-amber-200/40 bg-gradient-to-b from-[#1d1d56] to-[#101036] shadow-[0_0_60px_-18px_rgba(247,201,72,0.55)] lg:-mb-3 lg:-mt-3'
                      : 'border-white/10 bg-white/[0.04] hover:border-brand-300/40',
                  )}
                >
                  <div
                    className={cn(
                      'pointer-events-none absolute -end-16 -top-16 h-40 w-40 rounded-full blur-3xl',
                      accent.glow,
                    )}
                    aria-hidden="true"
                  />

                  {featured ? (
                    <span className="absolute end-4 top-4 z-10 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-200 to-amber-400 px-2.5 py-1 text-[9px] font-extrabold text-amber-950 shadow-[0_0_20px_rgba(247,201,72,0.45)]">
                      <Crown className="h-3 w-3" aria-hidden="true" />
                      {packagesCopy.popular}
                    </span>
                  ) : item.badge ? (
                    <span className="absolute end-4 top-4 z-10 inline-flex items-center rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-[9px] font-bold text-brand-100/80">
                      {item.badge}
                    </span>
                  ) : null}

                  <span
                    className={cn(
                      'relative flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06]',
                      accent.icon,
                    )}
                  >
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>

                  <h3 className="relative mt-4 text-xl font-extrabold text-white">{item.name}</h3>
                  <p className="relative mt-1 min-h-[42px] text-[12px] leading-6 text-brand-50/70">
                    {item.tagline}
                  </p>

                  <div className="relative mt-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] text-brand-50/50 line-through decoration-rose-300/80 decoration-2">
                        {item.originalPrice} {packagesCopy.currency}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/10 px-2 py-0.5 text-[9px] font-bold text-emerald-300">
                        <Zap className="h-2.5 w-2.5" aria-hidden="true" />
                        {t(packagesCopy.save, { amount: item.originalPrice - item.price })}
                      </span>
                    </div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="pk-gradient-text text-[2.7rem] font-extrabold leading-none tabular-nums">
                        {item.price}
                      </span>
                      <span className="text-sm font-bold text-brand-100/90">
                        {packagesCopy.currency}
                      </span>
                      <span className="text-[10px] text-brand-50/50">{packagesCopy.once}</span>
                    </div>
                  </div>

                  <div className="relative mt-4 flex items-center gap-2 rounded-xl border border-brand-300/20 bg-brand-300/[0.07] px-3 py-2">
                    <InfinityIcon className="h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
                    <span className="text-[11px] font-bold text-brand-100">
                      {packagesCopy.unlimited}
                    </span>
                    <span className="ms-auto hidden text-[9px] text-brand-50/50 sm:inline">
                      {packagesCopy.unlimitedHint}
                    </span>
                  </div>

                  <ul className="relative mt-4 flex-1 space-y-2">
                    {item.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2 text-[11.5px] leading-5 text-brand-50/80"
                      >
                        <span
                          className={cn(
                            'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full',
                            accent.check,
                          )}
                        >
                          <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" />
                        </span>
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => handleSelect(item)}
                    aria-label={`${packagesCopy.select}: ${item.name}`}
                    className={cn(
                      'pk-shine group/btn relative mt-5 inline-flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-xl text-[12px] font-extrabold transition-all duration-300',
                      featured
                        ? 'bg-gradient-to-r from-amber-200 via-amber-300 to-amber-200 text-amber-950 shadow-[0_10px_30px_-10px_rgba(247,201,72,0.8)] hover:brightness-105'
                        : 'bg-brand-300 text-navy hover:bg-brand-200',
                    )}
                  >
                    {packagesCopy.select}
                    <ArrowUpRight
                      className="rtl-flip h-3.5 w-3.5 transition-transform group-hover/btn:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </article>
              </div>
            );
          })}
        </div>

        <Reveal delay={80}>
          <p className="relative mt-7 text-center text-[10px] leading-5 text-brand-50/50 sm:mt-9">
            {packagesCopy.footnote}
          </p>
        </Reveal>
      </div>

      <div className="relative mt-10 overflow-hidden border-y border-amber-200/15 bg-gradient-to-r from-amber-400/10 via-amber-300/[0.06] to-amber-400/10 py-2">
        <Marquee text={packagesCopy.marquee} reverse />
      </div>
    </section>
  );
}
