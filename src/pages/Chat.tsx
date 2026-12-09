import {
  AlertCircle,
  BadgePercent,
  Check,
  Clock3,
  Loader2,
  LockKeyhole,
  MessageCircle,
  RefreshCw,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useLayoutEffect,
  type FormEvent,
} from 'react';
import { PageHeader } from '../components/PageHeader';
import { SlimFooter } from '../components/SlimFooter';
import { Button } from '../components/Button';
import { BackendSetupNotice } from '../components/BackendSetupNotice';
import { ChatMessageList } from '../components/ChatMessageList';
import { NotificationPrompt } from '../components/NotificationPrompt';
import { PackagesBanner, PackagesShowcase } from '../components/PackagesShowcase';
import { LogoImage } from '../components/Logo';
import { useLanguage } from '../lib/i18n';
import { usePageMeta } from '../lib/usePageMeta';
import { cn } from '../lib/cn';
import { t } from '../content/site';
import {
  ChatApiError,
  clearStoredVisitorToken,
  createVisitorToken,
  getStoredVisitorToken,
  getVisitorConversation,
  sendVisitorMessage,
  startConversation,
  storeVisitorToken,
  subscribeToVisitorMessages,
  type ChatMessage,
  type ConversationSnapshot,
} from '../lib/chat-api';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  MESSAGE_MAX_LENGTH,
  validateChatForm,
  type ChatFormErrors,
  type ChatFormValues,
} from '../lib/validation';
import { formatDateTime } from '../lib/format';
import { showIncomingChatNotification } from '../lib/browser-notifications';
import { submitChatOnDesktopEnter } from '../lib/chat-input';

function mapLoadNotice(code: string, copy: ReturnType<typeof useLanguage>['copy']) {
  if (code === 'NOT_FOUND' || code === 'INVALID_TOKEN') return copy.chat.errors.notFound;
  return copy.chat.errors.load;
}

function mapStartError(error: unknown, copy: ReturnType<typeof useLanguage>['copy']) {
  if (error instanceof ChatApiError) {
    if (error.code === 'RATE_LIMITED' || error.code === 'TOO_FAST') return copy.chat.errors.rateLimited;
    if (error.code === 'NETWORK') return copy.chat.errors.network;
    if (error.code === 'INVALID_MESSAGE') return copy.chat.errors.tooLong;
  }
  return copy.chat.errors.start;
}

function mapSendError(error: unknown, copy: ReturnType<typeof useLanguage>['copy']) {
  if (error instanceof ChatApiError) {
    if (error.code === 'RATE_LIMITED' || error.code === 'TOO_FAST') return copy.chat.errors.rateLimited;
    if (error.code === 'INVALID_MESSAGE') return copy.chat.errors.tooLong;
    if (error.code === 'NOT_FOUND') return copy.chat.errors.notFound;
    if (error.code === 'NETWORK') return copy.chat.errors.network;
  }
  return copy.chat.errors.send;
}

export function Chat() {
  const { copy, lang } = useLanguage();
  const [checking, setChecking] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<ConversationSnapshot | null>(null);
  const [loadFailure, setLoadFailure] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [form, setForm] = useState<ChatFormValues>({ name: '', phone: '', message: '' });
  const [fieldErrors, setFieldErrors] = useState<ChatFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [packagesOpen, setPackagesOpen] = useState(false);
  const messagesRef = useRef<HTMLDivElement | null>(null);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  const observedMessageIdsRef = useRef(new Set<string>());

  usePageMeta(lang, {
    title: copy.chat.metaTitle,
    description: copy.chat.metaDescription,
    path: '/chat',
  });

  // Restore a returning visitor's conversation from the private token.
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setChecking(false);
      return;
    }

    const storedToken = getStoredVisitorToken();
    if (!storedToken) {
      setChecking(false);
      return;
    }

    let cancelled = false;
    setChecking(true);
    setLoadFailure(null);

    getVisitorConversation(storedToken)
      .then((data) => {
        if (cancelled) return;
        if (!data) {
          clearStoredVisitorToken();
          setNotice('not-found');
          return;
        }
        data.messages.forEach((message) => observedMessageIdsRef.current.add(message.id));
        setToken(storedToken);
        setSnapshot(data);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (
          error instanceof ChatApiError &&
          (error.code === 'NOT_FOUND' || error.code === 'INVALID_TOKEN')
        ) {
          clearStoredVisitorToken();
          setNotice('not-found');
        } else {
          setLoadFailure('load');
        }
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const addMessage = useCallback((message: ChatMessage) => {
    observedMessageIdsRef.current.add(message.id);
    setSnapshot((current) => {
      if (!current) return current;
      if (current.messages.some((item) => item.id === message.id)) return current;
      const messages = [...current.messages, message].sort(
        (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
      );
      return { ...current, messages };
    });
  }, []);

  const notifyIncomingMessage = useCallback(
    (message: ChatMessage) => {
      if (message.sender !== 'admin') return;
      void showIncomingChatNotification({
        id: message.id,
        title: copy.notifications.visitorTitle,
        body: message.body,
        url: '/chat',
        lang,
        dir: lang === 'ar' ? 'rtl' : 'ltr',
      }).catch((error: unknown) => {
        console.error('Could not show the visitor chat notification.', error);
      });
    },
    [copy.notifications.visitorTitle, lang],
  );

  const handleIncomingMessage = useCallback(
    (message: ChatMessage) => {
      const isNewMessage = !observedMessageIdsRef.current.has(message.id);
      observedMessageIdsRef.current.add(message.id);
      if (isNewMessage) notifyIncomingMessage(message);
      addMessage(message);
    },
    [addMessage, notifyIncomingMessage],
  );

  const refreshConversation = useCallback(async () => {
    if (!token) return;
    try {
      const data = await getVisitorConversation(token);
      if (!data) return;
      data.messages.forEach((message) => {
        if (observedMessageIdsRef.current.has(message.id)) return;
        observedMessageIdsRef.current.add(message.id);
        notifyIncomingMessage(message);
      });
      setSnapshot((current) => {
        if (!current) return data;
        const merged = new Map(current.messages.map((message) => [message.id, message]));
        data.messages.forEach((message) => merged.set(message.id, message));
        return {
          conversation: data.conversation,
          messages: [...merged.values()].sort(
            (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
          ),
        };
      });
    } catch {
      // Polling is a fallback. Keep the conversation visible if a single poll fails.
    }
  }, [notifyIncomingMessage, token]);

  const conversationId = snapshot?.conversation.id;
  const messagesLength = snapshot?.messages.length ?? 0;

  // Token-scoped secure broadcast, with a polling fallback for reliability.
  useEffect(() => {
    if (!token || !conversationId) return;

    let unsubscribe: (() => void) | undefined;
    try {
      unsubscribe = subscribeToVisitorMessages(token, handleIncomingMessage, (status) => {
        if (status === 'SUBSCRIBED') {
          void refreshConversation();
        }
      });
    } catch {
      // Polling below still keeps the chat usable.
    }

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refreshConversation();
    }, 6000);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') void refreshConversation();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      unsubscribe?.();
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [conversationId, handleIncomingMessage, refreshConversation, token]);

  useLayoutEffect(() => {
    if (!messagesLength) return;
    const element = messagesRef.current;
    if (!element) return;

    const frame = window.requestAnimationFrame(() => {
      element.scrollTop = element.scrollHeight;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [messagesLength]);

  const handleChange = (field: keyof ChatFormValues, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((current) => ({ ...current, [field]: undefined }));
    }
    if (submitError) setSubmitError(null);
  };

  const handleStart = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = validateChatForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError(copy.chat.validation.generic);
      const firstField = (Object.keys(errors) as Array<keyof ChatFormValues>)[0];
      document.getElementById(`chat-${firstField}`)?.focus();
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      let newToken = createVisitorToken();
      let data: ConversationSnapshot;
      try {
        data = await startConversation({
          name: form.name,
          phone: form.phone,
          body: form.message,
          token: newToken,
        });
      } catch (error) {
        if (error instanceof ChatApiError && error.code === 'TOKEN_EXISTS') {
          newToken = createVisitorToken();
          data = await startConversation({
            name: form.name,
            phone: form.phone,
            body: form.message,
            token: newToken,
          });
        } else {
          throw error;
        }
      }

      storeVisitorToken(newToken);
      data.messages.forEach((message) => observedMessageIdsRef.current.add(message.id));
      setToken(newToken);
      setSnapshot(data);
      setNotice(null);
      setFieldErrors({});
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setSubmitError(mapStartError(error, copy));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;

    const body = reply.trim();
    if (!body) {
      setSendError(copy.chat.errors.empty);
      composerRef.current?.focus();
      return;
    }
    if (body.length > MESSAGE_MAX_LENGTH) {
      setSendError(copy.chat.errors.tooLong);
      return;
    }

    setSending(true);
    setSendError(null);

    try {
      const message = await sendVisitorMessage(token, body);
      addMessage(message);
      setReply('');
      window.setTimeout(() => composerRef.current?.focus(), 60);
    } catch (error) {
      setSendError(mapSendError(error, copy));
    } finally {
      setSending(false);
    }
  };

  const resetToNewConversation = () => {
    clearStoredVisitorToken();
    setToken(null);
    setSnapshot(null);
    setLoadFailure(null);
    setChecking(false);
    setNotice(null);
    setForm({ name: '', phone: '', message: '' });
    setFieldErrors({});
    setSubmitError(null);
  };

  const retryLoad = () => {
    setLoadFailure(null);
    setChecking(true);
    setReloadKey((key) => key + 1);
  };

  const isThread = Boolean(token && snapshot);
  const replyLength = reply.length;

  const handleSelectPackage = (item: { name: string; price: number }) => {
    const message = t(copy.packages.selectMessage, { name: item.name, price: item.price });
    setPackagesOpen(false);

    if (isThread) {
      setReply(message);
      setSendError(null);
      window.setTimeout(() => composerRef.current?.focus(), 140);
      return;
    }

    setForm((current) => ({ ...current, message }));
    setFieldErrors((current) => ({ ...current, message: undefined }));
    setSubmitError(null);
    window.setTimeout(() => {
      const field = document.getElementById('chat-message');
      field?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      field?.focus();
    }, 140);
  };

  return (
    <div
      className={cn(
        'flex min-h-dvh flex-col bg-cream',
        isThread && 'h-dvh overflow-hidden',
      )}
    >
      <PageHeader privacyLink />
      <main className={cn('flex min-h-0 flex-1 flex-col', !isThread && 'overflow-visible')}>
        {!isSupabaseConfigured ? (
          <section className="container-page py-10 sm:py-16">
            <BackendSetupNotice title={copy.chat.setup.title} body={copy.chat.setup.body} />
          </section>
        ) : checking ? (
          <section className="container-page flex flex-1 items-center justify-center py-24">
            <div className="text-center" role="status" aria-live="polite">
              <Loader2 className="mx-auto h-7 w-7 animate-spin text-brand-700" aria-hidden="true" />
              <p className="mt-3 text-sm text-body">{copy.common.loading}</p>
            </div>
          </section>
        ) : loadFailure ? (
          <section className="container-page flex flex-1 items-center justify-center py-16">
            <div className="w-full max-w-md rounded-2xl border border-navy/10 bg-surface p-6 text-center shadow-soft">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF2F2] text-[#B91C1C]">
                <AlertCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              <h1 className="mt-4 text-xl font-bold text-navy">{copy.chat.errors.title}</h1>
              <p className="mt-2 text-sm leading-7 text-body">{mapLoadNotice(loadFailure, copy)}</p>
              <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
                <Button onClick={retryLoad}>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  {copy.common.retry}
                </Button>
                <Button variant="secondary" onClick={resetToNewConversation}>
                  {copy.chat.newConversation}
                </Button>
              </div>
            </div>
          </section>
        ) : snapshot ? (
          <section className="container-page flex min-h-0 flex-1 flex-col px-0 py-0 sm:px-8 sm:py-5">
            <div className="mx-auto flex h-full min-h-0 w-full max-w-3xl flex-col overflow-hidden border-navy/10 bg-surface sm:rounded-2xl sm:border sm:shadow-lift">
              <header className="flex shrink-0 items-center gap-3 border-b border-navy/8 bg-surface px-4 py-3 sm:px-5">
                <LogoImage className="h-9 w-auto" />
                <div className="min-w-0 flex-1">
                  <h1 className="truncate text-[14px] font-bold text-navy">{copy.chat.thread.title}</h1>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-body">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden="true" />
                    {copy.chat.thread.online}
                  </p>
                </div>
                <span className="hidden rounded-full bg-sand px-2.5 py-1 text-[9px] font-medium text-body sm:inline">
                  {formatDateTime(snapshot.conversation.created_at, lang)}
                </span>
              </header>

              <div className="flex shrink-0 items-start gap-2 border-b border-brand-100 bg-sand px-4 py-2 text-[10.5px] leading-5 text-brand-900 sm:px-5 sm:py-2.5">
                <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-700" aria-hidden="true" />
                <p>{copy.chat.thread.replyNote}</p>
              </div>

              <button
                type="button"
                onClick={() => setPackagesOpen(true)}
                className="group relative flex w-full shrink-0 items-center justify-between gap-3 overflow-hidden border-b border-amber-200/60 bg-gradient-to-r from-amber-100 via-surface to-amber-100 px-4 py-2 text-start sm:px-5"
              >
                <span
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/50 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                  aria-hidden="true"
                />
                <span className="relative inline-flex min-w-0 items-center gap-2 text-[10.5px] font-bold leading-5 text-amber-950">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-300 text-amber-950 shadow-sm">
                    <BadgePercent className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="truncate">{copy.packages.threadBanner}</span>
                </span>
                <span className="relative inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-950 px-2.5 py-1 text-[9px] font-extrabold text-amber-100 shadow-sm transition-transform group-hover:scale-105">
                  {copy.packages.button}
                </span>
              </button>

              <NotificationPrompt />

              <div
                ref={messagesRef}
                className="chat-pattern thin-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-3.5 py-3.5 sm:px-5 sm:py-4"
              >
                <ChatMessageList
                  messages={snapshot.messages}
                  viewer="visitor"
                  visitorName={snapshot.conversation.visitor_name}
                  selfLabel={copy.chat.thread.you}
                  otherLabel={copy.chat.thread.team}
                  otherAvatar="brand"
                />
              </div>

              <div className="shrink-0 border-t border-navy/8 bg-surface px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 sm:px-5 sm:pb-4 sm:pt-3">
                {sendError ? (
                  <p
                    className="mb-2 flex items-start gap-1.5 rounded-lg bg-[#FEF2F2] px-2.5 py-2 text-[11px] leading-5 text-[#991B1B]"
                    role="alert"
                  >
                    <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                    {sendError}
                  </p>
                ) : null}
                <form onSubmit={handleSend} className="space-y-1">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
                    <label htmlFor="chat-reply" className="sr-only">
                      {copy.chat.thread.composerLabel}
                    </label>
                    <textarea
                      id="chat-reply"
                      ref={composerRef}
                      value={reply}
                      onChange={(event) => {
                        setReply(event.target.value);
                        if (sendError) setSendError(null);
                      }}
                      onKeyDown={(event) => submitChatOnDesktopEnter(event, sending)}
                      maxLength={MESSAGE_MAX_LENGTH}
                      rows={2}
                      placeholder={copy.chat.thread.composerPlaceholder}
                      className="field max-h-32 min-h-[58px] resize-none py-2.5 text-[13px] leading-6"
                    />
                    <Button
                      type="submit"
                      className="h-[58px] w-[58px] shrink-0 rounded-xl px-0 shadow-soft"
                      disabled={sending || !reply.trim()}
                      aria-label={copy.chat.thread.send}
                    >
                      {sending ? (
                        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Send className="rtl-flip h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
                      )}
                    </Button>
                  </div>
                  <div className="flex items-center justify-between gap-3 px-1">
                    <span className="text-[9.5px] text-body/45">
                      {t(copy.chat.thread.messageCount, { count: replyLength })}
                    </span>
                    <span className="hidden text-[9px] font-medium text-navy/60 md:inline">
                      {copy.chat.thread.enterToSend}
                    </span>
                    <Link
                      to="/privacy"
                      className="inline-flex items-center gap-1 text-[9.5px] text-body/50 transition-colors hover:text-brand-800"
                    >
                      <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                      {copy.common.privacy}
                    </Link>
                  </div>
                </form>
              </div>
            </div>
          </section>
        ) : (
          <section className="relative flex-1 overflow-hidden">
            <div className="pointer-events-none absolute inset-0">
              <div className="dot-grid absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />
              <div className="absolute -start-32 top-20 h-80 w-80 rounded-full bg-brand-100/60 blur-3xl" />
              <div className="absolute -end-20 bottom-0 h-72 w-72 rounded-full bg-sand-dark/45 blur-3xl" />
            </div>

            <div className="container-page relative py-8 sm:py-12">
              {notice ? (
                <div
                  className="mx-auto mb-5 max-w-3xl rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-6 text-amber-900"
                  role="status"
                >
                  {copy.chat.errors.notFound}
                </div>
              ) : null}

              <div className="mx-auto mb-6 w-full max-w-5xl">
                <PackagesBanner onOpen={() => setPackagesOpen(true)} />
              </div>

              <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[0.92fr_1.08fr] lg:grid-rows-[auto_1fr] lg:gap-x-12">
                <div className="order-1 lg:col-start-1 lg:row-start-1">
                  <p className="eyebrow">{copy.chat.eyebrow}</p>
                  <h1 className="mt-4 text-[2rem] font-extrabold leading-[1.3] text-navy sm:text-[2.6rem]">
                    {copy.chat.title}
                  </h1>
                  <p className="mt-3.5 max-w-lg text-[14px] leading-7 text-body sm:text-[15px]">
                    {copy.chat.subtitle}
                  </p>
                </div>

                <div className="order-2 lg:col-start-2 lg:row-span-2 lg:row-start-1">
                  <div className="rounded-2xl border border-navy/10 bg-surface p-4 shadow-soft sm:p-6">
                    <div className="flex items-start gap-2 rounded-xl border border-brand-100 bg-surface px-3.5 py-3 text-[11px] leading-5 text-brand-900">
                      <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-700" aria-hidden="true" />
                      <p>{copy.chat.responseNote}</p>
                    </div>

                    <form
                      onSubmit={handleStart}
                      noValidate
                      className="mt-5 space-y-4"
                      aria-label={copy.chat.form.submit}
                    >
                      <div>
                        <label
                          htmlFor="chat-name"
                          className="mb-1.5 block text-[11.5px] font-semibold text-navy"
                        >
                          {copy.chat.form.name}
                          <span className="ms-0.5 text-brand-700" aria-hidden="true">
                            *
                          </span>
                        </label>
                        <input
                          id="chat-name"
                          name="name"
                          type="text"
                          required
                          autoComplete="name"
                          maxLength={80}
                          value={form.name}
                          onChange={(event) => handleChange('name', event.target.value)}
                          placeholder={copy.chat.form.namePlaceholder}
                          className="field"
                          aria-invalid={Boolean(fieldErrors.name)}
                          aria-describedby={fieldErrors.name ? 'chat-name-error' : undefined}
                        />
                        {fieldErrors.name ? (
                          <p id="chat-name-error" className="mt-1.5 text-[11px] text-[#B91C1C]">
                            {copy.chat.validation.name}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        <label
                          htmlFor="chat-phone"
                          className="mb-1.5 block text-[11.5px] font-semibold text-navy"
                        >
                          {copy.chat.form.phone}
                        </label>
                        <input
                          id="chat-phone"
                          name="phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          dir="ltr"
                          maxLength={30}
                          value={form.phone}
                          onChange={(event) => handleChange('phone', event.target.value)}
                          placeholder={copy.chat.form.phonePlaceholder}
                          className="field text-start"
                          aria-invalid={Boolean(fieldErrors.phone)}
                          aria-describedby={fieldErrors.phone ? 'chat-phone-error' : undefined}
                        />
                        {fieldErrors.phone ? (
                          <p id="chat-phone-error" className="mt-1.5 text-[11px] text-[#B91C1C]">
                            {copy.chat.validation.phone}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-center justify-between gap-3">
                          <label htmlFor="chat-message" className="text-[11.5px] font-semibold text-navy">
                            {copy.chat.form.message}
                            <span className="ms-0.5 text-brand-700" aria-hidden="true">
                              *
                            </span>
                          </label>
                          <span className="text-[9.5px] tabular-nums text-body/45">
                            {t(copy.chat.form.characterCount, { count: form.message.length })}
                          </span>
                        </div>
                        <textarea
                          id="chat-message"
                          name="message"
                          required
                          maxLength={MESSAGE_MAX_LENGTH}
                          rows={4}
                          value={form.message}
                          onChange={(event) => handleChange('message', event.target.value)}
                          placeholder={copy.chat.form.messagePlaceholder}
                          className="field resize-none"
                          aria-invalid={Boolean(fieldErrors.message)}
                          aria-describedby={fieldErrors.message ? 'chat-message-error' : undefined}
                        />
                        {fieldErrors.message ? (
                          <p id="chat-message-error" className="mt-1.5 text-[11px] text-[#B91C1C]">
                            {copy.chat.validation.message}
                          </p>
                        ) : null}
                      </div>

                      {submitError ? (
                        <p
                          className="flex items-start gap-1.5 rounded-lg bg-[#FEF2F2] px-2.5 py-2 text-[11px] leading-5 text-[#991B1B]"
                          role="alert"
                        >
                          <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                          {submitError}
                        </p>
                      ) : null}

                      <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                        {submitting ? (
                          <Loader2 className="h-4.5 w-4.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <MessageCircle className="h-4.5 w-4.5" aria-hidden="true" />
                        )}
                        {submitting ? copy.chat.form.submitting : copy.chat.form.submit}
                      </Button>

                      <p className="flex items-start justify-center gap-1.5 text-center text-[10px] leading-5 text-body/55">
                        <LockKeyhole className="mt-0.5 h-3 w-3 shrink-0 text-brand-700" aria-hidden="true" />
                        <span>
                          {copy.chat.form.privacyBefore}{' '}
                          <Link
                            to="/privacy"
                            className="font-semibold text-brand-800 underline decoration-brand-300 underline-offset-2 hover:text-brand-900"
                          >
                            {copy.chat.form.privacyLink}
                          </Link>
                        </span>
                      </p>
                    </form>
                  </div>
                </div>

                <aside className="order-3 lg:col-start-1 lg:row-start-2">
                  <ul className="space-y-3">
                    {copy.chat.introPoints.map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-[12.5px] leading-6 text-body">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100">
                          <Check className="h-3 w-3 text-brand-800" aria-hidden="true" />
                        </span>
                        {point}
                      </li>
                    ))}
                  </ul>
                </aside>
              </div>
            </div>
          </section>
        )}
      </main>

      {!isThread ? <SlimFooter /> : null}

      <PackagesShowcase
        open={packagesOpen}
        onClose={() => setPackagesOpen(false)}
        onSelect={handleSelectPackage}
      />
    </div>
  );
}
