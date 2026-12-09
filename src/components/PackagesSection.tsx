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
    glow: 'bg-brand-300/35',
    icon: 'text-brand-700',
    check: 'bg-brand-600/10 text-brand-700',
  },
  {
    glow: 'bg-[#a97fd6]/35',
    icon: 'text-[#5b3f86]',
    check: 'bg-[#7e57c2]/15 text-[#5b3f86]',
  },
  {
    glow: 'bg-[#c9aee8]/40',
    icon: 'text-[#7e57c2]',
    check: 'bg-[#7e57c2]/12 text-[#5b3f86]',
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
              className="mx-4 inline-flex items-center gap-2 text-[10px] font-bold tracking-wide text-[#ead9ff]"
            >
              <Zap className="h-3 w-3 shrink-0 text-[#c9aee8]" aria-hidden="true" />
              {text}
              <Sparkles className="h-3 w-3 shrink-0 text-[#c9aee8]/70" aria-hidden="true" />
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
      className="relative scroll-mt-24 overflow-hidden bg-gradient-to-b from-[#e9ddf5] via-[#dcc9ea] to-[#cdb7e1] pb-16 text-navy sm:pb-20 md:pb-24"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="pk-aurora" />
        <div className="pk-grid absolute inset-0 opacity-80" />
        <div className="pk-scanlines absolute inset-0 opacity-60" />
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

      <div className="relative overflow-hidden border-b border-[#4a2f72]/25 bg-[#4a2f72] py-2">
        <Marquee text={packagesCopy.marquee} />
      </div>

      <div className="container-page relative pt-12 sm:pt-16">
        <Reveal>
          <header className="relative mx-auto max-w-3xl text-center">
            <div
              className="pointer-events-none absolute left-1/2 top-0 h-32 w-80 -translate-x-1/2 rounded-full bg-[#a97fd6]/30 blur-3xl"
              aria-hidden="true"
            />
            <span className="relative inline-flex items-center gap-1.5 rounded-full border border-[#6d4a99]/25 bg-white/60 px-3 py-1 text-[10px] font-bold text-[#5b3f86] shadow-sm backdrop-blur">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {packagesCopy.eyebrow}
            </span>
            <h2
              id="packages-title"
              className="relative mt-4 text-[1.7rem] font-extrabold leading-[1.35] text-navy sm:text-[2.2rem] md:text-[2.5rem]"
            >
              {packagesCopy.bannerTitle}{' '}
              <span className="pk-gradient-text">{packagesCopy.bannerTitleAccent}</span>
            </h2>
            <p className="relative mx-auto mt-3 max-w-2xl text-[13px] leading-7 text-body/80 sm:text-[14px]">
              {packagesCopy.bannerSubtitle}
            </p>

            <div className="relative mt-6 flex flex-wrap items-center justify-center gap-3">
              <span className="pk-discount inline-flex rotate-[-3deg] items-center gap-2 rounded-full px-4 py-1.5 text-[11px] font-extrabold">
                <BadgePercent className="h-4 w-4" aria-hidden="true" />
                {packagesCopy.discount} · {packagesCopy.limited}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#6d4a99]/25 bg-white/55 px-4 py-1.5 text-[11px] font-bold text-[#4a2f72] shadow-sm backdrop-blur">
                <InfinityIcon className="h-4 w-4 text-[#6d4a99]" aria-hidden="true" />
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
                      ? 'border-[#8e6bb5]/50 bg-gradient-to-b from-white/90 to-[#e6d6f4]/85 shadow-[0_0_60px_-18px_rgba(126,87,194,0.5)] backdrop-blur lg:-mb-3 lg:-mt-3'
                      : 'border-white/80 bg-white/60 shadow-[0_18px_45px_-28px_rgba(74,47,114,0.45)] backdrop-blur hover:border-[#8e6bb5]/50 hover:bg-white/75',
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
                    <span className="absolute end-4 top-4 z-10 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#5b3f86] to-[#8e6bb5] px-2.5 py-1 text-[9px] font-extrabold text-white shadow-[0_0_20px_rgba(126,87,194,0.45)]">
                      <Crown className="h-3 w-3" aria-hidden="true" />
                      {packagesCopy.popular}
                    </span>
                  ) : item.badge ? (
                    <span className="absolute end-4 top-4 z-10 inline-flex items-center rounded-full border border-[#6d4a99]/20 bg-white/70 px-2.5 py-1 text-[9px] font-bold text-[#5b3f86]">
                      {item.badge}
                    </span>
                  ) : null}

                  <span
                    className={cn(
                      'relative flex h-12 w-12 items-center justify-center rounded-2xl border border-[#6d4a99]/15 bg-white/70 shadow-sm',
                      accent.icon,
                    )}
                  >
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>

                  <h3 className="relative mt-4 text-xl font-extrabold text-navy">{item.name}</h3>
                  <p className="relative mt-1 min-h-[42px] text-[12px] leading-6 text-body/75">
                    {item.tagline}
                  </p>

                  <div className="relative mt-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] text-body/50 line-through decoration-rose-400/80 decoration-2">
                        {item.originalPrice} {packagesCopy.currency}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/10 px-2 py-0.5 text-[9px] font-bold text-emerald-700">
                        <Zap className="h-2.5 w-2.5" aria-hidden="true" />
                        {t(packagesCopy.save, { amount: item.originalPrice - item.price })}
                      </span>
                    </div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="pk-gradient-text text-[2.7rem] font-extrabold leading-none tabular-nums">
                        {item.price}
                      </span>
                      <span className="text-sm font-bold text-[#4a2f72]">
                        {packagesCopy.currency}
                      </span>
                      <span className="text-[10px] text-body/50">{packagesCopy.once}</span>
                    </div>
                  </div>

                  <div className="relative mt-4 flex items-center gap-2 rounded-xl border border-[#6d4a99]/20 bg-[#7e57c2]/[0.07] px-3 py-2">
                    <InfinityIcon className="h-4 w-4 shrink-0 text-[#6d4a99]" aria-hidden="true" />
                    <span className="text-[11px] font-bold text-[#4a2f72]">
                      {packagesCopy.unlimited}
                    </span>
                    <span className="ms-auto hidden text-[9px] text-body/50 sm:inline">
                      {packagesCopy.unlimitedHint}
                    </span>
                  </div>

                  <ul className="relative mt-4 flex-1 space-y-2">
                    {item.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2 text-[11.5px] leading-5 text-body/90"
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
                        ? 'bg-gradient-to-r from-[#5b3f86] via-[#7e57c2] to-[#5b3f86] text-white shadow-[0_10px_30px_-10px_rgba(91,63,134,0.7)] hover:brightness-110'
                        : 'bg-navy text-white shadow-[0_10px_25px_-14px_rgba(27,27,94,0.8)] hover:bg-navy-700',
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
          <p className="relative mt-7 text-center text-[10px] leading-5 text-body/60 sm:mt-9">
            {packagesCopy.footnote}
          </p>
        </Reveal>
      </div>

      <div className="relative mt-10 overflow-hidden border-y border-[#4a2f72]/20 bg-[#4a2f72]/95 py-2">
        <Marquee text={packagesCopy.marquee} reverse />
      </div>
    </section>
  );
}
