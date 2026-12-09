import {
  ArrowDown,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Languages,
  MessageCircle,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../lib/i18n';
import { usePageMeta } from '../lib/usePageMeta';
import { Header } from '../components/Header';
import { AdminShortcut } from '../components/AdminShortcut';
import { Footer } from '../components/Footer';
import { HeroVisual } from '../components/HeroVisual';
import { SectionHeading } from '../components/SectionHeading';
import { Reveal } from '../components/Reveal';
import { ButtonLink } from '../components/Button';
import { AudienceIcon, ServiceIcon, WhyIcon } from '../components/ContentIcons';
import { FAQAccordion } from '../components/FAQAccordion';
import { PackagesSection } from '../components/PackagesSection';
import { cn } from '../lib/cn';

const trustIcons = [Smartphone, Languages, Clock3];

export function Home() {
  const { copy, lang } = useLanguage();
  usePageMeta(
    lang,
    {
      title: copy.meta.title,
      description: copy.meta.description,
      path: '/',
    },
    true,
  );

  return (
    <div className="min-h-screen bg-cream">
      <a
        href="#main"
        className="sr-only z-[100] rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        {copy.common.skipToContent}
      </a>
      <Header />
      <AdminShortcut />

      <main id="main">
        {/* Hero */}
        <section
          id="home"
          aria-labelledby="hero-title"
          className="relative overflow-hidden bg-lavender"
        >
          <div className="pointer-events-none absolute inset-0">
            <div className="dot-grid absolute inset-x-0 top-0 h-64 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
            <div className="absolute -start-32 top-10 h-80 w-80 rounded-full bg-brand-100/60 blur-3xl" />
            <div className="absolute -end-24 bottom-0 h-72 w-72 rounded-full bg-sand-dark/50 blur-3xl" />
          </div>

          <div className="container-page relative grid items-center gap-12 pb-16 pt-12 sm:pb-20 sm:pt-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8 lg:pb-24 lg:pt-20">
            <div className="max-w-2xl">
              <p className="eyebrow">{copy.hero.eyebrow}</p>

              <h1
                id="hero-title"
                className={cn(
                  'mt-5 text-[2.05rem] font-extrabold leading-[1.32] text-navy sm:text-[2.7rem] md:text-[3.15rem] lg:text-[3.35rem]',
                  lang === 'en' && 'tracking-[-0.04em] leading-[1.06]',
                )}
              >
                {copy.hero.title}{' '}
                <span className="relative inline-block text-brand-700">
                  {copy.hero.titleAccent}
                  <svg
                    viewBox="0 0 200 10"
                    preserveAspectRatio="none"
                    className="absolute -bottom-1 start-0 -z-10 h-2.5 w-full text-brand-300/70"
                    aria-hidden="true"
                  >
                    <path
                      d="M2 7C35 2 64 8 98 5c35-3 62 2 100-2"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-[15px] leading-8 text-body sm:text-[17px]">
                {copy.hero.subtitle}
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <ButtonLink to="/chat" size="lg" className="w-full sm:w-auto">
                  <MessageCircle className="h-4.5 w-4.5" aria-hidden="true" />
                  {copy.common.chatWithUs}
                </ButtonLink>
                <ButtonLink
                  href="#demo-projects"
                  variant="secondary"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  {copy.common.seeProjects}
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
              </div>

              <p className="mt-4 flex items-start gap-2 text-xs leading-6 text-body/85">
                <MessageCircle className="mt-1 h-3.5 w-3.5 shrink-0 text-brand-700" aria-hidden="true" />
                {copy.hero.note}
              </p>

              <ul className="mt-8 flex flex-col gap-2.5 border-t border-navy/10 pt-6 sm:flex-row sm:flex-wrap sm:gap-x-6">
                {copy.hero.trust.map((point, index) => {
                  const Icon = trustIcons[index] ?? CheckCircle2;
                  return (
                    <li
                      key={point}
                      className="flex items-center gap-2 text-[12.5px] font-semibold text-navy sm:text-[13px]"
                    >
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-100">
                        <Icon className="h-3 w-3 text-brand-800" aria-hidden="true" />
                      </span>
                      {point}
                    </li>
                  );
                })}
              </ul>
            </div>

            <HeroVisual />
          </div>
        </section>

        {/* Services */}
        <section
          id="services"
          aria-labelledby="services-title"
          className="scroll-mt-24 bg-cream py-16 sm:py-20 md:py-24"
        >
          <div className="container-page">
            <Reveal>
              <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <SectionHeading
                  id="services-title"
                  eyebrow={copy.services.eyebrow}
                  title={copy.services.title}
                  subtitle={copy.services.subtitle}
                />
                <div className="hidden h-px flex-1 bg-gradient-to-r from-navy/10 to-transparent md:mx-8 md:block" />
              </div>
            </Reveal>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {copy.services.items.map((service, index) => (
                <Reveal key={service.id} delay={Math.min(index * 55, 220)}>
                  <article className="group h-full rounded-2xl border border-navy/10 bg-surface p-5 transition-all duration-300 hover:-translate-y-1 hover:border-brand-600/25 hover:shadow-soft sm:p-6">
                    <span className="flex h-11 w-11 items-center justify-center rounded-[14px] border border-brand-100 bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand-700 group-hover:text-white">
                      <ServiceIcon id={service.id} className="h-5 w-5" />
                    </span>
                    <h3 className="mt-5 text-[16px] font-bold leading-7 text-navy">{service.title}</h3>
                    <p className="mt-2 text-[13.5px] leading-7 text-body">{service.description}</p>
                  </article>
                </Reveal>
              ))}
            </div>

            <Reveal delay={80}>
              <div className="mt-7 flex flex-col gap-4 rounded-2xl border border-brand-100 bg-sand px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-start gap-2.5 text-[13.5px] leading-6 text-brand-900">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                  {copy.services.quotePrompt}
                </p>
                <ButtonLink to="/chat" variant="secondary" size="sm" className="shrink-0">
                  {copy.common.requestQuote}
                  <ArrowUpRight className="rtl-flip h-3.5 w-3.5" aria-hidden="true" />
                </ButtonLink>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Who we help */}
        <section
          id="who-we-help"
          aria-labelledby="audience-title"
          className="scroll-mt-24 bg-sand py-16 sm:py-20 md:py-24"
        >
          <div className="container-page">
            <Reveal>
              <SectionHeading
                id="audience-title"
                eyebrow={copy.audience.eyebrow}
                title={copy.audience.title}
                subtitle={copy.audience.subtitle}
                align="center"
              />
            </Reveal>

            <div className="mt-10 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {copy.audience.items.map((item, index) => (
                <Reveal key={item.id} delay={Math.min(index * 50, 200)}>
                  <article className="group flex h-full items-start gap-4 rounded-2xl border border-navy/10 bg-surface p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-600/25 hover:shadow-soft">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-brand-200 transition-colors group-hover:bg-brand-700 group-hover:text-white">
                      <AudienceIcon id={item.id} className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <h3 className="text-[15px] font-bold text-navy">{item.title}</h3>
                      <p className="mt-1.5 text-[13px] leading-6 text-body">{item.description}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Process */}
        <section
          id="process"
          aria-labelledby="process-title"
          className="scroll-mt-24 bg-cream py-16 sm:py-20 md:py-24"
        >
          <div className="container-page">
            <Reveal>
              <SectionHeading
                id="process-title"
                eyebrow={copy.process.eyebrow}
                title={copy.process.title}
                subtitle={copy.process.subtitle}
                align="center"
              />
            </Reveal>

            <div className="relative mt-12 md:mt-14">
              <div
                className="absolute bottom-6 start-6 top-6 w-px bg-gradient-to-b from-brand-200 via-brand-300 to-brand-100 md:hidden"
                aria-hidden="true"
              />
              <div
                className="absolute start-[12.5%] end-[12.5%] top-6 hidden h-px bg-gradient-to-r from-brand-100 via-brand-300 to-brand-100 md:block"
                aria-hidden="true"
              />

              <ol className="grid gap-9 md:grid-cols-4 md:gap-5">
                {copy.process.steps.map((step, index) => (
                  <Reveal
                    key={step.title}
                    as="li"
                    delay={Math.min(index * 80, 240)}
                    className="relative ps-16 md:ps-0"
                  >
                    <span className="absolute start-0 top-0 flex h-12 w-12 items-center justify-center rounded-full border-[5px] border-white bg-brand-700 text-[15px] font-bold text-white shadow-soft md:relative md:mb-5">
                      {index + 1}
                    </span>
                    <div>
                      <p
                        className={cn(
                          'text-[10px] font-semibold text-brand-700',
                          lang === 'en' && 'uppercase tracking-[0.15em]',
                        )}
                      >
                        {lang === 'ar'
                          ? `الخطوة ${index + 1}`
                          : `Step ${index + 1}`}
                      </p>
                      <h3 className="mt-1.5 text-[16px] font-bold leading-7 text-navy">{step.title}</h3>
                      <p className="mt-2 max-w-xs text-[13px] leading-6 text-body">{step.description}</p>
                    </div>
                  </Reveal>
                ))}
              </ol>
            </div>

            <Reveal delay={100}>
              <div className="mt-10 flex justify-center md:mt-12">
                <Link
                  to="/chat"
                  className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-brand-800 transition-colors hover:bg-brand-50"
                >
                  {copy.cta.button}
                  <ArrowUpRight className="rtl-flip h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Packages */}
        <PackagesSection />

        {/* Selected live websites */}
        <section
          id="demo-projects"
          aria-labelledby="projects-title"
          className="relative scroll-mt-24 overflow-hidden bg-sand py-16 sm:py-20 md:py-24"
        >
          <div className="dot-grid pointer-events-none absolute inset-0 opacity-35 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
          <div className="container-page relative">
            <Reveal>
              <SectionHeading
                id="projects-title"
                eyebrow={copy.projects.eyebrow}
                title={copy.projects.title}
                subtitle={copy.projects.subtitle}
              />
            </Reveal>

            <div className="mt-9 grid gap-5 lg:grid-cols-3">
              {copy.projects.items.map((project, index) => (
                <Reveal key={project.id} delay={Math.min(index * 70, 180)}>
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    referrerPolicy="no-referrer"
                    aria-label={`${copy.projects.viewLabel}: ${project.title} (${project.domain})`}
                    title={copy.projects.visitNote}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-navy/10 bg-surface transition-all duration-300 hover:-translate-y-1 hover:border-brand-600/25 hover:shadow-lift"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden border-b border-navy/8 bg-sand">
                      <img
                        src={project.image}
                        alt={project.alt}
                        width={1200}
                        height={750}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className={cn(
                          'h-full w-full transition-transform duration-500 group-hover:scale-[1.025]',
                          project.imageFit === 'contain'
                            ? 'bg-[#141416] object-contain p-8'
                            : 'object-cover',
                        )}
                      />
                      <span className="absolute start-3 top-3 rounded-full bg-navy/90 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-white shadow-sm backdrop-blur">
                        {copy.common.liveWebsite}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-[10px] font-semibold text-brand-700">{project.sector}</p>
                      <h3 className="mt-1.5 text-[16px] font-bold leading-7 text-navy">{project.title}</h3>
                      <p className="mt-2 flex-1 text-[13px] leading-6 text-body">{project.description}</p>
                      <div className="mt-5 flex items-center justify-between gap-3 border-t border-navy/8 pt-4">
                        <span className="text-[12px] font-semibold text-brand-800">
                          {copy.projects.viewLabel}
                        </span>
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand-700 group-hover:text-white">
                          <ArrowUpRight className="rtl-flip h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </div>
                      <p className="mt-2 text-[10px] text-body/75" dir="ltr">
                        {project.domain}
                      </p>
                    </div>
                  </a>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Why Khutwa */}
        <section
          id="why"
          aria-labelledby="why-title"
          className="relative scroll-mt-24 overflow-hidden bg-navy py-16 sm:py-20 md:py-24"
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.045]"
            style={{
              backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
              backgroundSize: '26px 26px',
            }}
            aria-hidden="true"
          />
          <div className="pointer-events-none absolute -end-24 top-0 h-96 w-96 rounded-full bg-brand-500/10 blur-3xl" />
          <div className="container-page relative grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
            <Reveal>
              <div className="lg:sticky lg:top-28">
                <SectionHeading
                  id="why-title"
                  eyebrow={copy.why.eyebrow}
                  title={copy.why.title}
                  subtitle={copy.why.subtitle}
                  tone="dark"
                />
                <div className="mt-8 flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5">
                    <MessageCircle className="h-4.5 w-4.5 text-brand-300" aria-hidden="true" />
                  </span>
                  <p className="max-w-xs text-xs leading-6 text-brand-50/80">{copy.cta.responseNote}</p>
                </div>
              </div>
            </Reveal>

            <div className="grid gap-3.5 sm:grid-cols-2">
              {copy.why.items.map((item, index) => (
                <Reveal key={item.id} delay={Math.min(index * 70, 210)}>
                  <article className="group h-full rounded-2xl border border-white/10 bg-white/[0.055] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-300/30 hover:bg-white/[0.08] sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                      <span className="flex h-11 w-11 items-center justify-center rounded-[14px] border border-white/10 bg-brand-500/10 text-brand-300">
                        <WhyIcon id={item.id} className="h-5 w-5" />
                      </span>
                      <span className="text-[10px] font-semibold text-brand-100/60">0{index + 1}</span>
                    </div>
                    <h3 className="mt-5 text-[15px] font-bold text-white">{item.title}</h3>
                    <p className="mt-2 text-[13px] leading-6 text-brand-50/85">{item.description}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section
          id="faq"
          aria-labelledby="faq-title"
          className="scroll-mt-24 bg-cream py-16 sm:py-20 md:py-24"
        >
          <div className="container-page grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
            <Reveal>
              <div className="lg:sticky lg:top-28">
                <SectionHeading
                  id="faq-title"
                  eyebrow={copy.faq.eyebrow}
                  title={copy.faq.title}
                  subtitle={copy.faq.subtitle}
                />
                <div className="mt-7 rounded-2xl border border-navy/10 bg-sand/70 p-5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface text-brand-700 shadow-sm">
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <p className="mt-3 text-[13px] leading-6 text-body">{copy.chat.responseNote}</p>
                  <ButtonLink to="/chat" size="sm" className="mt-4">
                    {copy.common.chatWithUs}
                  </ButtonLink>
                </div>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <FAQAccordion items={copy.faq.items} />
            </Reveal>
          </div>
        </section>

        {/* Final CTA */}
        <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24 bg-sand pb-16 md:pb-24">
          <div className="container-page">
            <Reveal>
              <div className="relative overflow-hidden rounded-[26px] bg-navy px-6 py-10 shadow-lift sm:px-9 sm:py-12 md:px-12 md:py-14">
                <div
                  className="pointer-events-none absolute inset-0 opacity-10"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
                    backgroundSize: '24px 24px',
                  }}
                  aria-hidden="true"
                />
                <div className="pointer-events-none absolute -end-16 -top-20 h-64 w-64 rounded-full border-[22px] border-white/10" />
                <div className="pointer-events-none absolute -bottom-24 start-1/3 h-64 w-64 rounded-full bg-brand-300/15 blur-3xl" />

                <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
                  <div className="max-w-2xl">
                    <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 text-[10px] font-semibold text-brand-100">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      {copy.common.tagline}
                    </p>
                    <h2
                      id="contact-title"
                      className="mt-4 text-[1.8rem] font-bold leading-[1.35] text-white sm:text-3xl md:text-[2.3rem]"
                    >
                      {copy.cta.title}
                    </h2>
                    <p className="mt-3 max-w-xl text-[13.5px] leading-7 text-brand-50/90 sm:text-[15px]">
                      {copy.cta.subtitle}
                    </p>
                    <p className="mt-4 flex items-center gap-2 text-[11px] text-brand-100/80">
                      <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                      {copy.cta.responseNote}
                    </p>
                  </div>
                  <ButtonLink to="/chat" variant="inverse" size="lg" className="w-full md:w-auto">
                    <MessageCircle className="h-4.5 w-4.5" aria-hidden="true" />
                    {copy.cta.button}
                  </ButtonLink>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
