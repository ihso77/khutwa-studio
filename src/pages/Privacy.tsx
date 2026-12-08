import { ArrowLeft, LockKeyhole, MessageCircle, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { Footer } from '../components/Footer';
import { ButtonLink } from '../components/Button';
import { useLanguage } from '../lib/i18n';
import { usePageMeta } from '../lib/usePageMeta';

export function Privacy() {
  const { copy, lang } = useLanguage();
  usePageMeta(lang, {
    title: `${copy.privacy.title} | ${copy.meta.siteName}`,
    description: copy.privacy.description,
    path: '/privacy',
  });

  return (
    <div className="min-h-screen bg-cream">
      <PageHeader />

      <main>
        <section className="relative overflow-hidden border-b border-navy/8">
          <div className="dot-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
          <div className="pointer-events-none absolute -top-24 end-0 h-72 w-72 rounded-full bg-brand-100/60 blur-3xl" />
          <div className="container-page relative py-12 sm:py-16">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-body transition-colors hover:text-brand-800"
            >
              <ArrowLeft className="rtl-flip h-3.5 w-3.5" aria-hidden="true" />
              {copy.privacy.backHome}
            </Link>

            <div className="mt-7 max-w-2xl">
              <p className="eyebrow">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.privacy.eyebrow}
              </p>
              <h1 className="mt-4 text-[2rem] font-extrabold leading-[1.3] text-navy sm:text-[2.7rem]">
                {copy.privacy.title}
              </h1>
              <p className="mt-4 text-[15px] leading-8 text-body">{copy.privacy.intro}</p>
              <p className="mt-4 text-[11px] font-medium text-body/80">{copy.privacy.updated}</p>
            </div>
          </div>
        </section>

        <section className="container-page py-10 sm:py-14">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
            <div className="rounded-2xl border border-navy/10 bg-surface px-5 py-3 shadow-soft sm:px-8 sm:py-4">
              {/* TODO: have this privacy wording reviewed by a qualified legal advisor before launch. */}
              {copy.privacy.sections.map((section, index) => (
                <section
                  key={section.title}
                  aria-labelledby={`privacy-section-${index}`}
                  className="border-b border-navy/8 py-7 last:border-b-0"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-1 text-[10px] font-semibold text-brand-700">
                      0{index + 1}
                    </span>
                    <div>
                      <h2
                        id={`privacy-section-${index}`}
                        className="text-[16px] font-bold leading-7 text-navy sm:text-[17px]"
                      >
                        {section.title}
                      </h2>
                      <div className="mt-2.5 space-y-3">
                        {section.paragraphs.map((paragraph) => (
                          <p key={paragraph} className="text-[13.5px] leading-7 text-body">
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>
              ))}
            </div>

            <aside className="space-y-4 lg:sticky lg:top-6">
              <div className="rounded-2xl border border-brand-100 bg-sand p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-brand-700 shadow-sm">
                  <LockKeyhole className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-sm font-bold text-navy">{copy.privacy.sections[2].title}</h2>
                <p className="mt-2 text-xs leading-6 text-body">
                  {copy.privacy.sections[2].paragraphs[0]}
                </p>
              </div>

              <div className="rounded-2xl border border-navy/10 bg-surface p-5">
                <p className="flex items-start gap-2 text-xs leading-6 text-body">
                  <MessageCircle className="mt-1 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                  {copy.chat.responseNote}
                </p>
                <ButtonLink to="/chat" size="sm" className="mt-4 w-full">
                  {copy.privacy.contactCta}
                </ButtonLink>
              </div>

              {/* TODO: add the real contact email / phone / address once available. */}
              <p className="px-1 text-[11px] leading-5 text-body/75">{copy.common.comingSoon}</p>
            </aside>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
