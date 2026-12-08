import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { LanguageProvider } from './lib/i18n';
import { Home } from './pages/Home';
import { PageLoader } from './components/PageLoader';

const Chat = lazy(() => import('./pages/Chat').then((module) => ({ default: module.Chat })));
const Admin = lazy(() => import('./pages/Admin').then((module) => ({ default: module.Admin })));
const Privacy = lazy(() =>
  import('./pages/Privacy').then((module) => ({ default: module.Privacy })),
);
const NotFound = lazy(() =>
  import('./pages/NotFound').then((module) => ({ default: module.NotFound })),
);

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    let targetY = window.scrollY;
    let frame = 0;

    const animateScroll = () => {
      const currentY = window.scrollY;
      const remaining = targetY - currentY;

      if (Math.abs(remaining) < 1) {
        window.scrollTo({ top: targetY, behavior: 'instant' });
        frame = 0;
        return;
      }

      window.scrollTo({ top: currentY + remaining * 0.2, behavior: 'instant' });
      frame = window.requestAnimationFrame(animateScroll);
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

      let deltaY = event.deltaY;
      if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) deltaY *= 16;
      if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) deltaY *= window.innerHeight;
      // Keep fine-grained trackpad gestures native; ease larger mouse-wheel steps.
      if (Math.abs(deltaY) < 40 && !frame) return;

      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;

      for (let element = target; element && element !== document.body; element = element.parentElement) {
        const style = window.getComputedStyle(element);
        const isScrollable = /auto|scroll|overlay/.test(style.overflowY);
        const canScroll = deltaY < 0
          ? element.scrollTop > 0
          : element.scrollTop + element.clientHeight < element.scrollHeight - 1;
        if (isScrollable && canScroll) return;
      }

      if (!frame) targetY = window.scrollY;
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const nextY = Math.max(0, Math.min(maxY, targetY + deltaY));
      if (nextY === targetY && !frame) return;

      event.preventDefault();
      targetY = nextY;
      if (!frame) frame = window.requestAnimationFrame(animateScroll);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.removeEventListener('wheel', onWheel);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      return;
    }

    const id = decodeURIComponent(hash.slice(1));
    const frame = window.requestAnimationFrame(() => {
      const element = document.getElementById(id);
      if (!element) return;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      element.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <LanguageProvider>
      <InitialLoaderDismissal />
      <BrowserRouter>
        <ScrollManager />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </LanguageProvider>
  );
}

function InitialLoaderDismissal() {
  useEffect(() => {
    let frame = 0;
    let cancelled = false;

    void document.fonts.ready.then(() => {
      frame = window.requestAnimationFrame(() => {
        if (cancelled) return;
        document.documentElement.classList.add('app-ready');
        document.getElementById('root')?.removeAttribute('aria-busy');
        document.getElementById('root')?.removeAttribute('aria-hidden');
      });
    });

    return () => {
      cancelled = true;
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
