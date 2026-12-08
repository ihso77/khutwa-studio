import { ArrowLeft, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { ButtonLink } from '../components/Button';
import { useLanguage } from '../lib/i18n';
import { usePageMeta } from '../lib/usePageMeta';

export function NotFound() {
  const { copy, lang } = useLanguage();
  usePageMeta(lang, {
    title: `${copy.notFound.title} | ${copy.meta.siteName}`,
    description: copy.notFound.description,
    path: '/404',
    noindex: true,
  });

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <Header />
      <main className="container-page flex flex-1 items-center justify-center py-20">
        <div className="max-w-md text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface text-brand-700 shadow-soft">
            <span className="text-2xl font-extrabold">404</span>
          </span>
          <h1 className="mt-6 text-2xl font-bold text-navy sm:text-3xl">{copy.notFound.title}</h1>
          <p className="mt-3 text-sm leading-7 text-body">{copy.notFound.description}</p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Link
              to="/"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-navy/15 bg-surface px-5 text-sm font-semibold text-navy transition-colors hover:bg-brand-50"
            >
              <ArrowLeft className="rtl-flip h-4 w-4" aria-hidden="true" />
              {copy.notFound.button}
            </Link>
            <ButtonLink to="/chat" size="md">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {copy.common.chatWithUs}
            </ButtonLink>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
