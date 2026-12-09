import type { User } from '@supabase/supabase-js';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Home,
  Inbox,
  LayoutDashboard,
  Loader2,
  LockKeyhole,
  LogIn,
  LogOut,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  StickyNote,
  MessageSquare,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import { Button } from '../components/Button';
import { LanguageToggle } from '../components/LanguageToggle';
import { Logo } from '../components/Logo';
import { BackendSetupNotice } from '../components/BackendSetupNotice';
import { ChatMessageList } from '../components/ChatMessageList';
import { NotificationPrompt } from '../components/NotificationPrompt';
import { SystemLogs } from '../components/SystemLogs';
import { useLanguage } from '../lib/i18n';
import { usePageMeta } from '../lib/usePageMeta';
import { t } from '../content/site';
import { cn } from '../lib/cn';
import { formatDateTime } from '../lib/format';
import {
  type AdminSiteAnalytics,
  AdminError,
  getAdminSession,
  loadAdminConversations,
  loadAdminSiteAnalytics,
  loadConversationMessages,
  markConversationRead,
  sendAdminReply,
  signInAdmin,
  signOutAdmin,
  subscribeToAdminMessages,
  updateAdminConversation,
} from '../lib/admin-api';
import {
  type AdminConversation,
  type ChatMessage,
  type ConversationStatus,
} from '../lib/chat-api';
import { isSupabaseConfigured } from '../lib/supabase';
import { showIncomingChatNotification } from '../lib/browser-notifications';
import { submitChatOnDesktopEnter } from '../lib/chat-input';
import { MESSAGE_MAX_LENGTH } from '../lib/validation';

const statuses: ConversationStatus[] = ['new', 'contacted', 'won', 'lost'];
type AdminSection = 'overview' | 'conversations' | 'visitors' | 'system-logs';
type AdminStats = {
  total: number;
  unread: number;
  today: number;
  new: number;
  contacted: number;
  won: number;
  lost: number;
};

const statusDot: Record<ConversationStatus, string> = {
  new: 'bg-brand-500',
  contacted: 'bg-amber-500',
  won: 'bg-emerald-500',
  lost: 'bg-slate-400',
};

const statusPill: Record<ConversationStatus, string> = {
  new: 'border-brand-200 bg-brand-50 text-brand-800',
  contacted: 'border-amber-200 bg-amber-50 text-amber-800',
  won: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  lost: 'border-slate-200 bg-slate-100 text-slate-600',
};

function AdminFrame({ children }: { children: ReactNode }) {
  const { copy } = useLanguage();

  return (
    <div className="flex min-h-dvh flex-col bg-cream">
      <header className="border-b border-navy/8 bg-lavender">
        <div className="container-page flex h-[68px] items-center justify-between gap-3">
          <Logo />
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <Link
              to="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-navy/10 bg-surface px-3 text-xs font-semibold text-navy transition-colors hover:border-brand-600/30 hover:bg-brand-50"
            >
              <ArrowLeft className="rtl-flip h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{copy.common.backToSite}</span>
              <span className="sr-only sm:hidden">{copy.common.backToSite}</span>
            </Link>
          </div>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-5 py-8 sm:py-12">{children}</main>
      <footer className="pb-6 text-center text-[10px] text-body/40">{copy.common.tagline}</footer>
    </div>
  );
}

function AdminOverview({
  conversations,
  counts,
  analytics,
  analyticsState,
  onOpenConversation,
}: {
  conversations: AdminConversation[];
  counts: AdminStats;
  analytics: AdminSiteAnalytics | null;
  analyticsState: 'loading' | 'ready' | 'setup' | 'error';
  onOpenConversation: (conversation: AdminConversation) => void;
}) {
  const { copy, lang } = useLanguage();
  const dashboardCopy = copy.admin.dashboard;
  const recentConversations = [...conversations]
    .sort(
      (a, b) =>
        new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime(),
    )
    .slice(0, 6);

  const stats = [
    { label: dashboardCopy.totalConversations, value: counts.total },
    { label: dashboardCopy.unreadTotal, value: counts.unread },
    { label: dashboardCopy.todayConversations, value: counts.today },
    { label: dashboardCopy.statusNew, value: counts.new },
    {
      label: dashboardCopy.totalVisitors,
      value: analytics?.total_visitors ?? (analyticsState === 'loading' ? '…' : '—'),
    },
    {
      label: dashboardCopy.activeVisitors,
      value: analytics?.active_visitors ?? (analyticsState === 'loading' ? '…' : '—'),
    },
    {
      label: dashboardCopy.todayVisitors,
      value: analytics?.today_visitors ?? (analyticsState === 'loading' ? '…' : '—'),
    },
    {
      label: dashboardCopy.pageViews,
      value: analytics?.page_views ?? (analyticsState === 'loading' ? '…' : '—'),
    },
    { label: dashboardCopy.statusContacted, value: counts.contacted },
    { label: dashboardCopy.statusWon, value: counts.won },
  ];

  return (
    <section className="thin-scrollbar flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-y-auto rounded-2xl border border-navy/10 bg-surface p-4 sm:p-5">
      <header>
        <h2 className="text-xl font-bold text-navy">{dashboardCopy.overviewTitle}</h2>
        <p className="mt-1 text-xs text-body/70">{dashboardCopy.overviewSubtitle}</p>
        <p className="mt-3 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-[10px] leading-5 text-brand-950">
          {dashboardCopy.visitorScopeNote}
        </p>
        {analyticsState === 'setup' || analyticsState === 'error' ? (
          <p
            className="mt-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-[10px] leading-5 text-amber-950"
            role="status"
          >
            {analyticsState === 'setup'
              ? dashboardCopy.analyticsSetupHint
              : dashboardCopy.analyticsLoadError}
          </p>
        ) : null}
      </header>

      <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-navy/10 bg-cream/70 px-3 py-3"
          >
            <dt className="text-[10px] font-medium leading-4 text-body/75">{stat.label}</dt>
            <dd className="mt-1 text-2xl font-bold tabular-nums text-navy">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-3 xl:grid-cols-2">
        <section className="rounded-2xl border border-navy/10 bg-cream/45 p-3.5 sm:p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-navy">{dashboardCopy.recentChats}</h3>
            <span className="rounded-full bg-surface px-2.5 py-1 text-[10px] font-semibold tabular-nums text-navy">
              {recentConversations.length}
            </span>
          </div>
          {recentConversations.length === 0 ? (
            <p className="rounded-xl bg-surface px-3 py-5 text-center text-xs text-body/70">
              {dashboardCopy.noRecentChats}
            </p>
          ) : (
            <ul className="space-y-2">
              {recentConversations.map((conversation) => (
                <li key={conversation.id}>
                  <button
                    type="button"
                    onClick={() => onOpenConversation(conversation)}
                    className="flex w-full items-center gap-3 rounded-xl border border-navy/8 bg-surface px-3 py-2.5 text-start transition-colors hover:border-brand-300 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">
                      {Array.from(conversation.visitor_name.trim())[0] ?? '؟'}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-bold text-navy">
                        {conversation.visitor_name}
                      </span>
                      <span className="mt-0.5 block text-[10px] text-body/65">
                        {formatDateTime(conversation.last_message_at, lang)}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'shrink-0 rounded-full border px-2 py-1 text-[9px] font-semibold',
                        statusPill[conversation.status],
                      )}
                    >
                      {copy.status[conversation.status]}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-navy/10 bg-cream/45 p-3.5 sm:p-4">
          <h3 className="mb-4 text-sm font-bold text-navy">
            {dashboardCopy.conversationStatusSummary}
          </h3>
          <div className="space-y-4">
            {statuses.map((statusValue) => {
              const value = counts[statusValue];
              const percentage = counts.total ? Math.round((value / counts.total) * 100) : 0;
              return (
                <div key={statusValue}>
                  <div className="mb-1.5 flex items-center justify-between gap-3 text-[11px]">
                    <span className="flex items-center gap-2 font-medium text-body">
                      <span
                        className={cn('h-2 w-2 rounded-full', statusDot[statusValue])}
                        aria-hidden="true"
                      />
                      {copy.status[statusValue]}
                    </span>
                    <span className="font-bold tabular-nums text-navy">
                      {value} · {percentage}%
                    </span>
                  </div>
                  <div
                    className="h-2 overflow-hidden rounded-full bg-sand"
                    role="progressbar"
                    aria-label={copy.status[statusValue]}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percentage}
                  >
                    <span
                      className={cn('block h-full rounded-full', statusDot[statusValue])}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </section>
  );
}

function RecentVisitors({
  analytics,
  analyticsState,
}: {
  analytics: AdminSiteAnalytics | null;
  analyticsState: 'loading' | 'ready' | 'setup' | 'error';
}) {
  const { copy, lang } = useLanguage();
  const dashboardCopy = copy.admin.dashboard;
  const recentVisitors = analytics?.recent_visitors ?? [];
  const countryNames = new Intl.DisplayNames([lang], { type: 'region' });

  return (
    <section className="thin-scrollbar flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto rounded-2xl border border-navy/10 bg-surface p-4 sm:p-5">
      <header className="mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-navy">{dashboardCopy.visitorsTitle}</h2>
            <p className="mt-1 text-xs text-body/70">{dashboardCopy.visitorsSubtitle}</p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-950">
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>{dashboardCopy.totalVisitors}</span>
            <span className="font-bold tabular-nums">
              {analytics?.total_visitors ?? (analyticsState === 'loading' ? '…' : '—')}
            </span>
          </span>
        </div>
        <p className="mt-3 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-[10px] leading-5 text-brand-950">
          {dashboardCopy.visitorScopeNote}
        </p>
      </header>

      {analyticsState === 'setup' || analyticsState === 'error' ? (
        <div
          className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-amber-300 bg-amber-50 p-8 text-center"
          role="status"
        >
          <AlertCircle className="h-8 w-8 text-amber-700" aria-hidden="true" />
          <p className="mt-3 max-w-lg text-sm font-semibold text-amber-950">
            {analyticsState === 'setup'
              ? dashboardCopy.analyticsSetupHint
              : dashboardCopy.analyticsLoadError}
          </p>
        </div>
      ) : analyticsState === 'loading' ? (
        <div className="flex flex-1 items-center justify-center" role="status">
          <Loader2 className="h-6 w-6 animate-spin text-brand-700" aria-hidden="true" />
          <span className="sr-only">{copy.common.loading}</span>
        </div>
      ) : recentVisitors.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-navy/15 bg-cream/50 p-8 text-center">
          <Users className="h-8 w-8 text-brand-700" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-navy">{dashboardCopy.noVisitors}</p>
        </div>
      ) : (
        <ul className="grid content-start gap-2.5 lg:grid-cols-2">
          {recentVisitors.map((visitor) => (
            <li key={visitor.session_id}>
              <article className="flex min-h-[92px] items-center gap-3 rounded-2xl border border-navy/10 bg-cream/55 px-3.5 py-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-brand-300/60 bg-navy text-sm font-bold text-brand-100">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold text-navy">
                      {t(dashboardCopy.anonymousVisitor, { id: visitor.session_id })}
                    </span>
                    <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[9px] font-bold text-brand-900">
                      {t(dashboardCopy.visitorPageViews, { count: visitor.page_views })}
                    </span>
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-body/70">
                    <span>
                      {t(dashboardCopy.firstSeen, {
                        date: formatDateTime(visitor.first_seen_at, lang),
                      })}
                    </span>
                    <span>
                      {t(dashboardCopy.lastSeen, {
                        date: formatDateTime(visitor.last_seen_at, lang),
                      })}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-navy">
                      <MapPin className="h-3 w-3" aria-hidden="true" />
                      {visitor.country_code
                        ? countryNames.of(visitor.country_code) ?? visitor.country_code
                        : dashboardCopy.countryUnknown}
                    </span>
                    <span className="font-semibold text-brand-800">
                      {visitor.last_page === '/'
                        ? dashboardCopy.homePage
                        : visitor.last_page === '/chat'
                          ? dashboardCopy.chatPage
                          : dashboardCopy.privacyPage}
                    </span>
                  </span>
                </span>
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function AdminLogin({ onSuccess }: { onSuccess: (user: User) => void }) {
  const { copy } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError(copy.admin.login.invalid);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const user = await signInAdmin(email, password);
      onSuccess(user);
    } catch (signInError) {
      if (signInError instanceof AdminError) {
        if (signInError.code === 'INVALID_CREDENTIALS') setError(copy.admin.login.invalid);
        else if (signInError.code === 'UNAUTHORIZED') setError(copy.admin.login.unauthorized);
        else if (signInError.code === 'NOT_CONFIGURED') setError(copy.admin.login.missingConfig);
        else setError(copy.admin.login.generic);
      } else {
        setError(copy.admin.login.generic);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminFrame>
      <div className="w-full max-w-[420px]">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy text-brand-200 shadow-soft">
            <LockKeyhole className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-4 text-[10px] font-semibold text-brand-800">{copy.admin.login.eyebrow}</p>
          <h1 className="mt-1.5 text-2xl font-bold text-navy">{copy.admin.login.title}</h1>
          <p className="mt-2 max-w-sm text-[12px] leading-6 text-body">{copy.admin.login.subtitle}</p>
        </div>

        <div className="rounded-2xl border border-navy/10 bg-surface p-5 shadow-soft sm:p-7">
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-[11.5px] font-semibold text-navy">
                {copy.admin.login.email}
              </label>
              <input
                id="admin-email"
                type="email"
                dir="ltr"
                autoComplete="username"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="admin@example.com"
                className="field text-start"
                required
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-[11.5px] font-semibold text-navy"
              >
                {copy.admin.login.password}
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="••••••••"
                  className="field pe-11 text-start"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute end-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-body/55 transition-colors hover:bg-sand hover:text-navy"
                  aria-label={
                    showPassword
                      ? copy.admin.login.hidePassword
                      : copy.admin.login.showPassword
                  }
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {error ? (
              <p
                className="flex items-start gap-1.5 rounded-lg bg-[#FEF2F2] px-2.5 py-2 text-[11px] leading-5 text-[#991B1B]"
                role="alert"
              >
                <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                {error}
              </p>
            ) : null}

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogIn className="rtl-flip h-4 w-4" aria-hidden="true" />
              )}
              {submitting ? copy.admin.login.submitting : copy.admin.login.submit}
            </Button>
          </form>

          <p className="mt-4 border-t border-navy/8 pt-4 text-center text-[10px] leading-5 text-body/55">
            {copy.admin.login.noAccountHint}
          </p>
        </div>
      </div>
    </AdminFrame>
  );
}

export function Admin() {
  const { copy, lang } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);

  usePageMeta(lang, {
    title: copy.admin.metaTitle,
    description: copy.admin.metaDescription,
    path: '/admin',
    noindex: true,
  });

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setChecking(false);
      return;
    }

    let cancelled = false;
    getAdminSession()
      .then((sessionUser) => {
        if (!cancelled) setUser(sessionUser);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSignOut = useCallback(() => {
    void signOutAdmin().finally(() => setUser(null));
  }, []);

  if (!isSupabaseConfigured) {
    return (
      <AdminFrame>
        <BackendSetupNotice
          title={copy.admin.dashboard.configTitle}
          body={copy.admin.dashboard.configBody}
        />
      </AdminFrame>
    );
  }

  if (checking) {
    return (
      <AdminFrame>
        <div className="text-center" role="status" aria-live="polite">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-brand-700" aria-hidden="true" />
          <p className="mt-3 text-xs text-body">{copy.common.loading}</p>
        </div>
      </AdminFrame>
    );
  }

  if (!user) {
    return <AdminLogin onSuccess={setUser} />;
  }

  return <AdminDashboard user={user} onSignOut={handleSignOut} />;
}

function AdminDashboard({ user, onSignOut }: { user: User; onSignOut: () => void }) {
  const { copy, lang } = useLanguage();
  const [conversations, setConversations] = useState<AdminConversation[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState(false);
  const [siteAnalytics, setSiteAnalytics] = useState<AdminSiteAnalytics | null>(null);
  const [analyticsState, setAnalyticsState] = useState<'loading' | 'ready' | 'setup' | 'error'>(
    'loading',
  );
  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [filter, setFilter] = useState<'all' | ConversationStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<'recent' | 'oldest' | 'unread'>('recent');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [threadError, setThreadError] = useState(false);

  const [status, setStatus] = useState<ConversationStatus>('new');
  const [noteDraft, setNoteDraft] = useState('');
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteSaving, setNoteSaving] = useState(false);

  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const messagesRef = useRef<HTMLDivElement | null>(null);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  const selectedIdRef = useRef<string | null>(null);
  const conversationsRef = useRef<AdminConversation[]>([]);
  const requestSequenceRef = useRef(0);
  const feedbackTimerRef = useRef<number | undefined>(undefined);
  const reloadTimerRef = useRef<number | undefined>(undefined);

  const selected = useMemo(
    () => conversations.find((conversation) => conversation.id === selectedId) ?? null,
    [conversations, selectedId],
  );

  const counts = useMemo(
    (): AdminStats => {
      const today = new Date().toDateString();
      return {
        total: conversations.length,
        unread: conversations.reduce((total, conversation) => total + conversation.unread_count, 0),
        today: conversations.filter(
          (conversation) => new Date(conversation.created_at).toDateString() === today,
        ).length,
        new: conversations.filter((conversation) => conversation.status === 'new').length,
        contacted: conversations.filter((conversation) => conversation.status === 'contacted').length,
        won: conversations.filter((conversation) => conversation.status === 'won').length,
        lost: conversations.filter((conversation) => conversation.status === 'lost').length,
      };
    },
    [conversations],
  );

  const filteredConversations = useMemo(
    () => {
      const query = searchTerm.trim().toLocaleLowerCase(lang);
      return conversations
        .filter((conversation) => filter === 'all' || conversation.status === filter)
        .filter(
          (conversation) =>
            !query ||
            conversation.visitor_name.toLocaleLowerCase(lang).includes(query) ||
            (conversation.visitor_phone ?? '').toLocaleLowerCase(lang).includes(query),
        )
        .sort((a, b) => {
          if (sortOrder === 'unread') {
            return (
              b.unread_count - a.unread_count ||
              new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime()
            );
          }
          const dateOrder =
            new Date(a.last_message_at).getTime() - new Date(b.last_message_at).getTime();
          return sortOrder === 'oldest' ? dateOrder : -dateOrder;
        });
    },
    [conversations, filter, lang, searchTerm, sortOrder],
  );

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    if (activeSection !== 'system-logs') return;
    let cancelled = false;
    void (async () => {
      try {
        await loadAdminConversations();
        await loadAdminSiteAnalytics();
      } catch {
        // conversations/site analytics already have their own error handling.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeSection, loadAdminConversations, loadAdminSiteAnalytics]);

  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      if (reloadTimerRef.current) window.clearTimeout(reloadTimerRef.current);
    };
  }, []);

  const showFeedback = useCallback((message: string) => {
    setFeedback(message);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 3200);
  }, []);

  const handleError = useCallback(
    (error: unknown) => {
      if (error instanceof AdminError && error.code === 'UNAUTHORIZED') {
        onSignOut();
        return;
      }
      setActionError(copy.admin.dashboard.errorGeneric);
    },
    [copy.admin.dashboard.errorGeneric, onSignOut],
  );

  const loadSummaries = useCallback(
    async (silent = false) => {
      if (!silent) setListLoading(true);
      try {
        const data = await loadAdminConversations();
        setConversations(data);
        setListError(false);
      } catch (error) {
        if (error instanceof AdminError && error.code === 'UNAUTHORIZED') {
          onSignOut();
          return;
        }
        setListError(true);
      } finally {
        if (!silent) setListLoading(false);
      }
    },
    [onSignOut],
  );

  const loadSiteAnalytics = useCallback(
    async (silent = false) => {
      if (!silent) setAnalyticsState('loading');
      try {
        const analytics = await loadAdminSiteAnalytics();
        setSiteAnalytics(analytics);
        setAnalyticsState('ready');
      } catch (error) {
        if (error instanceof AdminError && error.code === 'UNAUTHORIZED') {
          onSignOut();
          return;
        }
        console.error('Could not load site visitor analytics.', error);
        setAnalyticsState(
          error instanceof AdminError && error.code === 'ANALYTICS_NOT_CONFIGURED'
            ? 'setup'
            : 'error',
        );
      }
    },
    [onSignOut],
  );

  useEffect(() => {
    void loadSummaries();
  }, [loadSummaries]);

  useEffect(() => {
    void loadSiteAnalytics();
    const refresh = window.setInterval(() => {
      if (document.visibilityState === 'visible') void loadSiteAnalytics(true);
    }, 60_000);
    return () => window.clearInterval(refresh);
  }, [loadSiteAnalytics]);

  const handleRealtimeMessage = useCallback(
    (message: ChatMessage) => {
      const conversationIdForMessage = message.conversation_id;
      if (!conversationIdForMessage) return;

      if (message.sender === 'visitor') {
        const showNotification = async () => {
          let visitorName = conversationsRef.current
            .find((conversation) => conversation.id === conversationIdForMessage)
            ?.visitor_name.trim();

          // The first message of a brand-new conversation may arrive before the
          // conversation summary. Fetch the latest list so the name is shown.
          if (!visitorName) {
            try {
              const latest = await loadAdminConversations();
              visitorName = latest
                .find((conversation) => conversation.id === conversationIdForMessage)
                ?.visitor_name.trim();
            } catch {
              // Keep the generic title if the name cannot be loaded.
            }
          }

          await showIncomingChatNotification({
            id: message.id,
            title: visitorName
              ? t(copy.notifications.adminTitle, { name: visitorName })
              : copy.notifications.adminMessage,
            body: message.body,
            url: '/admin',
            lang,
            dir: lang === 'ar' ? 'rtl' : 'ltr',
          });
        };
        void showNotification().catch((error: unknown) => {
          console.error('Could not show the admin chat notification.', error);
        });
      }

      if (selectedIdRef.current === conversationIdForMessage) {
        setMessages((current) => {
          if (current.some((item) => item.id === message.id)) return current;
          return [...current, message].sort(
            (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
          );
        });
      }

      setConversations((current) => {
        const next = current.map((conversation) =>
          conversation.id === conversationIdForMessage
            ? {
                ...conversation,
                last_message_at: message.created_at,
                unread_count:
                  message.sender === 'visitor' &&
                  selectedIdRef.current !== conversationIdForMessage
                    ? conversation.unread_count + 1
                    : conversation.unread_count,
              }
            : conversation,
        );
        return next.sort(
          (a, b) => new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime(),
        );
      });

      if (message.sender === 'visitor' && selectedIdRef.current === conversationIdForMessage) {
        setConversations((current) =>
          current.map((conversation) =>
            conversation.id === conversationIdForMessage
              ? { ...conversation, unread_count: 0 }
              : conversation,
          ),
        );
        void markConversationRead(conversationIdForMessage).catch((error: unknown) => {
          if (error instanceof AdminError && error.code === 'UNAUTHORIZED') onSignOut();
        });
      }

      // New conversations and precise unread counts arrive via a short debounce.
      if (reloadTimerRef.current) window.clearTimeout(reloadTimerRef.current);
      reloadTimerRef.current = window.setTimeout(() => {
        void loadSummaries(true);
        void loadSiteAnalytics(true);
      }, 700);
    },
    [
      copy.notifications.adminMessage,
      copy.notifications.adminTitle,
      lang,
      loadSiteAnalytics,
      loadSummaries,
      onSignOut,
    ],
  );

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    try {
      unsubscribe = subscribeToAdminMessages(handleRealtimeMessage, (channelStatus) => {
        if (channelStatus === 'SUBSCRIBED') void loadSummaries(true);
      });
    } catch {
      // The list can still be refreshed manually.
    }
    return () => unsubscribe?.();
  }, [handleRealtimeMessage, loadSummaries]);

  useLayoutEffect(() => {
    if (!messages.length) return;
    const element = messagesRef.current;
    if (!element) return;

    const frame = window.requestAnimationFrame(() => {
      element.scrollTop = element.scrollHeight;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [messages.length]);

  const closeConversation = () => {
    requestSequenceRef.current += 1;
    setSelectedId(null);
    setMessages([]);
    setThreadError(false);
    setNoteOpen(false);
    setNoteDraft('');
    setReply('');
    setReplyError(null);
    setActionError(null);
    setFeedback(null);
  };

  const openConversation = async (conversation: AdminConversation) => {
    setActiveSection('conversations');
    requestSequenceRef.current += 1;
    const sequence = requestSequenceRef.current;

    setSelectedId(conversation.id);
    setMessages([]);
    setMessagesLoading(true);
    setThreadError(false);
    setActionError(null);
    setReplyError(null);
    setFeedback(null);
    setReply('');
    setStatus(conversation.status);
    setNoteDraft(conversation.admin_note ?? '');
    setNoteOpen(false);

    try {
      const data = await loadConversationMessages(conversation.id);
      if (sequence !== requestSequenceRef.current) return;
      setMessages(data);

      if (conversation.unread_count > 0) {
        await markConversationRead(conversation.id);
        if (sequence !== requestSequenceRef.current) return;
        setConversations((current) =>
          current.map((item) =>
            item.id === conversation.id ? { ...item, unread_count: 0 } : item,
          ),
        );
      }
    } catch (error) {
      if (sequence !== requestSequenceRef.current) return;
      if (error instanceof AdminError && error.code === 'UNAUTHORIZED') {
        onSignOut();
        return;
      }
      setThreadError(true);
    } finally {
      if (sequence === requestSequenceRef.current) setMessagesLoading(false);
    }
  };

  const changeStatus = async (nextStatus: ConversationStatus) => {
    if (!selected) return;
    const previousStatus = status;
    setStatus(nextStatus);
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === selected.id ? { ...conversation, status: nextStatus } : conversation,
      ),
    );
    setActionError(null);

    try {
      await updateAdminConversation(selected.id, nextStatus, noteDraft);
      showFeedback(copy.admin.dashboard.statusUpdated);
    } catch (error) {
      setStatus(previousStatus);
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === selected.id
            ? { ...conversation, status: previousStatus }
            : conversation,
        ),
      );
      handleError(error);
    }
  };

  const saveNote = async () => {
    if (!selected) return;
    setNoteSaving(true);
    setActionError(null);
    try {
      await updateAdminConversation(selected.id, status, noteDraft);
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === selected.id
            ? { ...conversation, admin_note: noteDraft.trim() || null }
            : conversation,
        ),
      );
      showFeedback(copy.admin.dashboard.noteSaved);
    } catch (error) {
      handleError(error);
    } finally {
      setNoteSaving(false);
    }
  };

  const handleReply = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected || !reply.trim()) return;

    if (reply.trim().length > MESSAGE_MAX_LENGTH) {
      setReplyError(copy.chat.errors.tooLong);
      return;
    }

    setSending(true);
    setReplyError(null);
    setActionError(null);

    try {
      const message = await sendAdminReply(selected.id, reply);
      setMessages((current) => {
        if (current.some((item) => item.id === message.id)) return current;
        return [...current, message];
      });
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === selected.id
            ? { ...conversation, last_message_at: message.created_at }
            : conversation,
        ),
      );
      setReply('');
      showFeedback(copy.admin.dashboard.replySent);
      window.setTimeout(() => composerRef.current?.focus(), 50);
    } catch (error) {
      if (error instanceof AdminError && error.code === 'RATE_LIMITED') {
        setReplyError(copy.admin.dashboard.errorRate);
      } else if (error instanceof AdminError && error.code === 'UNAUTHORIZED') {
        onSignOut();
      } else {
        setReplyError(copy.admin.dashboard.errorGeneric);
      }
    } finally {
      setSending(false);
    }
  };

  const filters: Array<{ key: 'all' | ConversationStatus; label: string }> = [
    { key: 'all', label: copy.admin.dashboard.filterAll },
    ...statuses.map((key) => ({ key, label: copy.status[key] })),
  ];

  const navigation = [
    { id: 'overview', label: copy.admin.dashboard.navOverview, icon: LayoutDashboard },
    { id: 'conversations', label: copy.admin.dashboard.navConversations, icon: MessageSquare },
    { id: 'visitors', label: copy.admin.dashboard.navVisitors, icon: Users },
    { id: 'system-logs', label: copy.admin.systemLogs.navTitle, icon: AlertCircle },
  ] as const;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-sand">
      <header className="shrink-0 border-b border-navy/8 bg-lavender">
        <div className="mx-auto flex w-full max-w-[1480px] flex-wrap items-center gap-x-2.5 gap-y-2 px-3 py-2.5 sm:px-5">
          <h1 className="sr-only">{copy.admin.dashboard.title}</h1>
          <Logo />
          <span className="hidden items-center gap-1 rounded-full border border-brand-100 bg-brand-50 px-2 py-1 text-[9px] font-bold text-brand-800 sm:inline-flex">
            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            {copy.admin.dashboard.adminLabel}
          </span>
          <span className="hidden max-w-[180px] truncate text-[10px] text-body/45 lg:inline">
            {user.email}
          </span>

          <div
            className="order-3 flex w-full items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar sm:order-none sm:ms-3 sm:w-auto"
            role="group"
            aria-label={copy.admin.dashboard.leads}
          >
            <span className="shrink-0 text-[9px] font-semibold uppercase tracking-[0.1em] text-body/45">
              {copy.admin.dashboard.leads}
            </span>
            {(['new', 'contacted', 'won'] as const).map((key) => (
              <span
                key={key}
                className={cn(
                  'inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2 text-[9.5px]',
                  statusPill[key],
                )}
              >
                <span className={cn('h-1.5 w-1.5 rounded-full', statusDot[key])} aria-hidden="true" />
                <span className="font-medium">{copy.status[key]}</span>
                <span className="font-bold tabular-nums">
                  {listLoading && conversations.length === 0 ? '—' : counts[key]}
                </span>
              </span>
            ))}
          </div>

          <div className="ms-auto flex items-center gap-1.5">
            <LanguageToggle />
            <Link
              to="/"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-navy/10 text-body transition-colors hover:bg-sand hover:text-navy"
              aria-label={copy.common.backToSite}
              title={copy.common.backToSite}
            >
              <Home className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-navy/10 text-body transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
              aria-label={copy.admin.dashboard.signOut}
              title={copy.admin.dashboard.signOut}
            >
              <LogOut className="rtl-flip h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex min-h-0 w-full max-w-[1480px] flex-1 flex-col gap-2 p-2 sm:gap-3 sm:p-4 md:flex-row">
        <nav
          className={cn(
            'shrink-0 gap-1 overflow-x-auto rounded-xl border border-navy/10 bg-surface p-1.5 md:flex md:w-52 md:flex-col md:overflow-visible md:rounded-2xl md:p-2',
            activeSection === 'conversations' && selectedId ? 'hidden md:flex' : 'flex',
          )}
          aria-label={copy.admin.dashboard.navigation}
        >
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-start text-[11px] font-semibold transition-colors md:w-full',
                  active
                    ? 'bg-navy text-white shadow-sm'
                    : 'text-body hover:bg-cream hover:text-navy',
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {activeSection === 'overview' ? (
          <AdminOverview
            conversations={conversations}
            counts={counts}
            analytics={siteAnalytics}
            analyticsState={analyticsState}
            onOpenConversation={(conversation) => void openConversation(conversation)}
          />
        ) : activeSection === 'visitors' ? (
          <RecentVisitors
            analytics={siteAnalytics}
            analyticsState={analyticsState}
          />
        ) : activeSection === 'system-logs' ? (
          <SystemLogs
            conversations={conversations}
            counts={counts}
            siteAnalytics={siteAnalytics}
            analyticsState={analyticsState}
          />
        ) : (
        <div className="flex min-h-0 min-w-0 flex-1 gap-3">
        <aside
          className={cn(
            'min-h-0 flex-1 flex-col overflow-hidden border border-navy/10 bg-surface shadow-sm md:flex md:max-w-[360px] md:rounded-2xl',
            selectedId ? 'hidden' : 'flex',
          )}
          aria-label={copy.admin.dashboard.title}
        >
          <div className="shrink-0 border-b border-navy/8 px-4 pb-3 pt-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[17px] font-bold text-navy">{copy.admin.dashboard.title}</h2>
                <p className="mt-0.5 text-[10.5px] text-body/60">{copy.admin.dashboard.subtitle}</p>
              </div>
              <span className="rounded-full border border-navy/10 bg-cream px-2.5 py-1 text-[10px] font-bold tabular-nums text-navy">
                {counts.total}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
              <label className="relative min-w-0">
                <span className="sr-only">{copy.admin.dashboard.searchLabel}</span>
                <Search
                  className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-body/55"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  dir={lang === 'ar' ? 'rtl' : 'ltr'}
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder={copy.admin.dashboard.searchPlaceholder}
                  className="field h-10 rounded-xl py-2 ps-9 text-[11px]"
                />
              </label>
              <label>
                <span className="sr-only">{copy.admin.dashboard.sortLabel}</span>
                <select
                  value={sortOrder}
                  onChange={(event) => {
                    const value = event.target.value;
                    if (value === 'recent' || value === 'oldest' || value === 'unread') {
                      setSortOrder(value);
                    }
                  }}
                  className="h-10 max-w-[130px] rounded-xl border border-navy/12 bg-surface px-2.5 text-[10px] font-semibold text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
                >
                  <option value="recent">{copy.admin.dashboard.sortRecent}</option>
                  <option value="oldest">{copy.admin.dashboard.sortOldest}</option>
                  <option value="unread">{copy.admin.dashboard.sortUnread}</option>
                </select>
              </label>
            </div>

            <div
              className="no-scrollbar mt-3 flex gap-1 overflow-x-auto"
              role="group"
              aria-label={copy.admin.dashboard.filters}
            >
              {filters.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setFilter(item.key)}
                  aria-pressed={filter === item.key}
                  className={cn(
                    'shrink-0 rounded-full px-2.5 py-1.5 text-[10px] font-semibold transition-colors',
                    filter === item.key
                      ? 'bg-navy text-white'
                      : 'bg-cream text-body hover:bg-sand hover:text-navy',
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto p-2">
            {listLoading && conversations.length === 0 ? (
              <div className="space-y-2 p-1" aria-hidden="true">
                {[0, 1, 2, 3].map((item) => (
                  <div key={item} className="rounded-xl border border-navy/6 bg-cream/50 p-3">
                    <div className="flex gap-2.5">
                      <span className="h-9 w-9 animate-pulse rounded-full bg-sand" />
                      <div className="flex-1 space-y-2">
                        <span className="block h-2.5 w-24 animate-pulse rounded bg-sand" />
                        <span className="block h-2 w-16 animate-pulse rounded bg-sand/80" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : listError && conversations.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center p-5 text-center">
                <AlertCircle className="h-6 w-6 text-red-600" aria-hidden="true" />
                <p className="mt-2 text-[11px] leading-5 text-body">{copy.admin.dashboard.loadError}</p>
                <Button variant="secondary" size="sm" className="mt-3" onClick={() => void loadSummaries()}>
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  {copy.common.retry}
                </Button>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center p-5 text-center">
                <Inbox className="h-7 w-7 text-body/25" aria-hidden="true" />
                <p className="mt-2 text-[11px] leading-5 text-body">
                  {conversations.length === 0
                    ? copy.admin.dashboard.emptyList
                    : searchTerm.trim()
                      ? copy.admin.dashboard.noSearchResults
                      : copy.admin.dashboard.emptyFiltered}
                </p>
                {conversations.length > 0 && !searchTerm.trim() ? (
                  <p className="mt-1 text-[9.5px] text-body/50">
                    {copy.admin.dashboard.filterEmptyHint}
                  </p>
                ) : null}
              </div>
            ) : (
              <ul className="space-y-2">
                {filteredConversations.map((conversation) => {
                  const initial = Array.from(conversation.visitor_name.trim())[0] ?? '؟';
                  const isActive = conversation.id === selectedId;

                  return (
                    <li key={conversation.id}>
                      <button
                        type="button"
                        onClick={() => void openConversation(conversation)}
                        aria-current={isActive ? 'true' : undefined}
                        className={cn(
                          'min-h-[76px] w-full rounded-xl border px-3.5 py-4 text-start transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700',
                          isActive
                            ? 'border-brand-700/50 bg-brand-100 shadow-sm'
                            : conversation.unread_count > 0
                              ? 'border-brand-200 bg-brand-50 hover:border-brand-400'
                              : 'border-navy/12 bg-surface hover:border-brand-300 hover:bg-cream/70',
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-brand-300/60 bg-navy text-[12px] font-bold text-brand-100 shadow-sm">
                            {initial}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="truncate text-[13.5px] font-bold text-navy">
                                {conversation.visitor_name}
                              </span>
                              {conversation.unread_count > 0 ? (
                                <span className="ms-auto inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full border border-brand-800 bg-brand-700 px-1 text-[9px] font-bold text-white shadow-sm">
                                  {conversation.unread_count > 9 ? '9+' : conversation.unread_count}
                                </span>
                              ) : null}
                            </div>
                            <div className="mt-1 flex items-center gap-1.5">
                              <span
                                className={cn(
                                  'inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[9px] font-semibold',
                                  statusPill[conversation.status],
                                )}
                              >
                                <span
                                  className={cn('h-1 w-1 rounded-full', statusDot[conversation.status])}
                                  aria-hidden="true"
                                />
                                {copy.status[conversation.status]}
                              </span>
                              <span className="ms-auto truncate text-[10px] font-medium text-navy/70">
                                {formatDateTime(conversation.last_message_at, lang)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>

        <section
          className={cn(
            'min-h-0 flex-1 flex-col',
            selectedId ? 'flex' : 'hidden md:flex',
          )}
          aria-label={copy.admin.dashboard.title}
        >
          {!selected ? (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center rounded-2xl border border-navy/10 bg-surface p-8 text-center shadow-sm">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                <Inbox className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="mt-4 max-w-xs text-sm leading-6 text-body">
                {copy.admin.dashboard.emptyThread}
              </p>
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden border-y border-navy/10 bg-surface sm:rounded-2xl sm:border sm:shadow-sm">
              <header className="shrink-0 border-b border-navy/8 px-3 py-2.5 sm:px-4">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={closeConversation}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-body transition-colors hover:bg-sand hover:text-navy md:hidden"
                    aria-label={copy.admin.dashboard.back}
                  >
                    <ArrowLeft className="rtl-flip h-4 w-4" aria-hidden="true" />
                  </button>

                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy text-[11px] font-bold text-brand-100">
                    {Array.from(selected.visitor_name.trim())[0] ?? '؟'}
                  </span>

                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-[13px] font-bold text-navy">
                      {selected.visitor_name}
                    </h2>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[9.5px] text-body/55">
                      {selected.visitor_phone ? (
                        <a
                          href={`tel:${selected.visitor_phone.replace(/[^\d+]/g, '')}`}
                          dir="ltr"
                          className="inline-flex items-center gap-1 hover:text-brand-800"
                        >
                          <Phone className="h-2.5 w-2.5" aria-hidden="true" />
                          {selected.visitor_phone}
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-2.5 w-2.5" aria-hidden="true" />
                          {copy.admin.dashboard.phoneMissing}
                        </span>
                      )}
                      <span className="hidden text-body/25 sm:inline">·</span>
                      <span className="hidden sm:inline">
                        {t(copy.admin.dashboard.joined, {
                          date: formatDateTime(selected.created_at, lang),
                        })}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setNoteOpen((value) => !value)}
                    aria-expanded={noteOpen}
                    aria-controls={noteOpen ? 'admin-private-note' : undefined}
                    className={cn(
                      'relative inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[10px] font-semibold transition-colors',
                      noteOpen
                        ? 'border-brand-600/25 bg-brand-50 text-brand-800'
                        : 'border-navy/10 text-body hover:bg-sand hover:text-navy',
                    )}
                    title={copy.admin.dashboard.privateNote}
                  >
                    <StickyNote className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden lg:inline">{copy.admin.dashboard.privateNote}</span>
                    {noteDraft.trim() ? (
                      <span className="absolute -end-0.5 -top-0.5 h-2 w-2 rounded-full border border-white bg-amber-500" />
                    ) : null}
                  </button>

                  <div className="relative">
                    <label htmlFor="admin-status" className="sr-only">
                      {copy.admin.dashboard.statusLabel}
                    </label>
                    <select
                      id="admin-status"
                      value={status}
                      onChange={(event) => void changeStatus(event.target.value as ConversationStatus)}
                      className="h-8 w-[104px] appearance-none rounded-full border border-navy/10 bg-surface ps-2.5 pe-7 text-[10px] font-semibold text-navy outline-none transition-colors hover:border-brand-600/30 focus:border-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
                    >
                      {statuses.map((value) => (
                        <option key={value} value={value}>
                          {copy.status[value]}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute end-2 top-1/2 h-3 w-3 -translate-y-1/2 text-body/50"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {actionError ? (
                  <p
                    className="mt-2 flex items-center gap-1.5 rounded-lg bg-[#FEF2F2] px-2 py-1.5 text-[10px] text-[#991B1B]"
                    role="alert"
                  >
                    <AlertCircle className="h-3 w-3" aria-hidden="true" />
                    {actionError}
                  </p>
                ) : null}
                {feedback ? (
                  <p className="mt-2 flex items-center gap-1.5 text-[10px] text-emerald-700" role="status">
                    <Check className="h-3 w-3" aria-hidden="true" />
                    {feedback}
                  </p>
                ) : null}
              </header>

              {noteOpen ? (
                <div id="admin-private-note" className="shrink-0 border-b border-navy/8 bg-sand/45 px-3 py-3 sm:px-4">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                    <div className="min-w-0 flex-1">
                      <label
                        htmlFor="admin-note"
                        className="flex items-center gap-1.5 text-[10px] font-semibold text-navy"
                      >
                        <StickyNote className="h-3 w-3 text-brand-700" aria-hidden="true" />
                        {copy.admin.dashboard.privateNote}
                      </label>
                      <textarea
                        id="admin-note"
                        value={noteDraft}
                        onChange={(event) => setNoteDraft(event.target.value)}
                        rows={2}
                        maxLength={2000}
                        placeholder={copy.admin.dashboard.privateNotePlaceholder}
                        className="field mt-1.5 resize-none bg-surface text-[12px] leading-5"
                      />
                      <p className="mt-1 text-[9px] text-body/50">
                        {copy.admin.dashboard.privateNoteHint}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => void saveNote()}
                      disabled={noteSaving}
                      className="shrink-0"
                    >
                      {noteSaving ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {noteSaving ? copy.admin.dashboard.savingNote : copy.admin.dashboard.saveNote}
                    </Button>
                  </div>
                </div>
              ) : null}

              <NotificationPrompt />

              <div
                ref={messagesRef}
                className="chat-pattern thin-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3.5 sm:px-4 sm:py-4"
              >
                {messagesLoading ? (
                  <div className="flex h-full items-center justify-center" role="status" aria-live="polite">
                    <Loader2 className="h-5 w-5 animate-spin text-brand-700" aria-hidden="true" />
                    <span className="sr-only">{copy.common.loading}</span>
                  </div>
                ) : threadError ? (
                  <div className="flex h-full flex-col items-center justify-center p-5 text-center">
                    <AlertCircle className="h-6 w-6 text-red-600" aria-hidden="true" />
                    <p className="mt-2 text-[11px] text-body">{copy.admin.dashboard.threadError}</p>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="mt-3"
                      onClick={() => void openConversation(selected)}
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      {copy.common.retry}
                    </Button>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex h-full items-center justify-center p-5 text-center">
                    <p className="text-[11px] text-body/50">{copy.admin.dashboard.noMessages}</p>
                  </div>
                ) : (
                  <ChatMessageList
                    messages={messages}
                    viewer="admin"
                    visitorName={selected.visitor_name}
                    selfLabel={copy.admin.dashboard.you}
                    otherLabel={selected.visitor_name}
                    otherAvatar="initial"
                  />
                )}
              </div>

              <div className="shrink-0 border-t border-navy/8 bg-surface px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-4 sm:pb-3.5">
                {replyError ? (
                  <p
                    className="mb-2 flex items-start gap-1.5 rounded-lg bg-[#FEF2F2] px-2.5 py-2 text-[10.5px] leading-5 text-[#991B1B]"
                    role="alert"
                  >
                    <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                    {replyError}
                  </p>
                ) : null}
                <form onSubmit={handleReply} className="space-y-1">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
                    <label htmlFor="admin-reply" className="sr-only">
                      {copy.admin.dashboard.replyLabel}
                    </label>
                    <textarea
                      id="admin-reply"
                      ref={composerRef}
                      value={reply}
                      onChange={(event) => {
                        setReply(event.target.value);
                        if (replyError) setReplyError(null);
                      }}
                      onKeyDown={(event) => submitChatOnDesktopEnter(event, sending)}
                      rows={2}
                      maxLength={MESSAGE_MAX_LENGTH}
                      placeholder={copy.admin.dashboard.replyPlaceholder}
                      className="field max-h-32 min-h-[58px] resize-none py-2.5 text-[12.5px] leading-6"
                    />
                    <Button
                      type="submit"
                      className="h-[58px] w-[58px] shrink-0 rounded-xl px-0 shadow-soft sm:w-auto sm:px-3.5"
                      disabled={sending || !reply.trim()}
                      aria-label={copy.admin.dashboard.sendReply}
                    >
                      {sending ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Send
                          className="rtl-flip h-5 w-5 sm:h-4 sm:w-4"
                          strokeWidth={2.25}
                          aria-hidden="true"
                        />
                      )}
                      <span className="hidden sm:inline">
                        {sending ? copy.admin.dashboard.sending : copy.admin.dashboard.sendReply}
                      </span>
                    </Button>
                  </div>
                  <div className="flex items-center justify-between gap-3 px-1">
                    <span className="hidden items-center gap-1 text-[9px] text-body/45 sm:flex">
                      <Send className="rtl-flip h-2.5 w-2.5" aria-hidden="true" />
                      {copy.admin.dashboard.replyNote}
                    </span>
                    <span className="hidden text-[9px] font-medium text-navy/60 md:inline">
                      {copy.chat.thread.enterToSend}
                    </span>
                    <span className="ms-auto text-[9px] tabular-nums text-body/45">
                      {reply.length} / {MESSAGE_MAX_LENGTH}
                    </span>
                  </div>
                </form>
              </div>
            </div>
          )}
        </section>
        </div>
        )}
      </main>
    </div>
  );
}
