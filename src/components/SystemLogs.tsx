import { useEffect, useState } from 'react';
import { useLanguage } from '../lib/i18n';
import { cn } from '../lib/cn';
import { AlertCircle, Loader2, MessageCircle, Users, ShieldCheck } from 'lucide-react';
import type { AdminConversation, ConversationStatus } from '../lib/chat-api';
import type { AdminSiteAnalytics } from '../lib/admin-api';

interface SystemLogsProps {
  conversations: AdminConversation[];
  counts: {
    total: number;
    unread: number;
    today: number;
    new: number;
    contacted: number;
    won: number;
    lost: number;
  };
  siteAnalytics: AdminSiteAnalytics | null;
  analyticsState: 'loading' | 'ready' | 'setup' | 'error';
}

export function SystemLogs({ conversations }: SystemLogsProps) {
  const { lang, copy } = useLanguage();
  const isAr = lang === 'ar';

  const labels = {
    title: isAr ? 'سجل النشاط' : 'Activity log',
    subtitle: isAr ? 'آخر العمليات واللقطات التشغيلية' : 'Recent operational activity and snapshots',
    todayConversions: isAr ? 'محادثات اليوم' : 'Conversations today',
    total: isAr ? 'إجمالي المحادثات' : 'Total conversations',
    unread: isAr ? 'غير مقروءة' : 'Unread',
    rateLimits: isAr ? 'حدود الحماية' : 'Protection limits',
    rateLimitsValue: isAr ? '5 محادثات/ساعة لكل IP · 120/ساعة عالميًا' : '5 conversations/hr per IP · 120/hr global',
    recent: isAr ? 'أحدث المحادثات' : 'Recent conversations',
    visitor: isAr ? 'الزائر' : 'Visitor',
    date: isAr ? 'التاريخ' : 'Date',
    status: isAr ? 'الحالة' : 'Status',
    unreadCount: isAr ? 'غير مقروء' : 'Unread',
    noData: isAr ? 'لا توجد بيانات' : 'No data',
    loading: isAr ? 'جارٍ التحميل…' : 'Loading…',
  };

  const [systemData, setSystemData] = useState<{
    totalConversations: number;
    todayConversations: number;
    totalUnread: number;
    lastUpdated: string;
  } | null>(null);
  const [loadingState, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const compute = () => {
      try {
        const today = new Date().toDateString();
        let todayConversations = 0;
        let totalUnread = 0;
        conversations.forEach((c) => {
          if (new Date(c.created_at).toDateString() === today) todayConversations += 1;
          totalUnread += c.unread_count ?? 0;
        });

        if (!cancelled) {
          setSystemData({
            totalConversations: conversations.length,
            todayConversations,
            totalUnread,
            lastUpdated: new Date().toLocaleString(isAr ? 'ar-EG' : 'en-US'),
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    compute();
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') compute();
    }, 30_000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [conversations, isAr]);

  if (loadingState) {
    return (
      <div className="min-h-64 flex flex-col items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-brand-700" aria-hidden="true" />
        <p className="mt-3 text-body/60">{labels.loading}</p>
      </div>
    );
  }

  if (!systemData) {
    return (
      <div className="min-h-64 rounded-2xl border border-navy/10 bg-cream/50 p-8 text-center">
        <AlertCircle className="h-8 w-8 text-brand-400" aria-hidden="true" />
        <p className="mt-4 text-body/60">{labels.noData}</p>
      </div>
    );
  }

  const recent = [...conversations]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 10);

  const statusClass = (status: ConversationStatus) =>
    status === 'new'
      ? 'border-brand-200 bg-brand-50 text-brand-800'
      : status === 'contacted'
        ? 'border-amber-200 bg-amber-50 text-amber-800'
        : status === 'won'
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
          : 'border-slate-200 bg-slate-100 text-slate-600';

  return (
    <div className="min-h-64 overflow-x-auto">
      <div className="container-page p-4 sm:p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-navy">{labels.title}</h2>
            <p className="mt-1 text-xs text-body/60">{labels.subtitle}</p>
          </div>
          <p className="text-[10px] text-body/50">{systemData.lastUpdated}</p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className={cn('rounded-2xl border border-navy/10 bg-cream/70 p-4 hover:border-brand-300/50 hover:bg-brand-50 transition-colors')}>
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-1 h-5 w-5 text-brand-500" aria-hidden="true" />
              <div>
                <p className="text-[12px] font-medium text-navy">{labels.todayConversions}</p>
                <p className="mt-1 text-3xl font-bold tabular-nums text-navy">{systemData.todayConversations}</p>
              </div>
            </div>
          </div>

          <div className={cn('rounded-2xl border border-navy/10 bg-cream/70 p-4 hover:border-brand-300/50 hover:bg-brand-50 transition-colors')}>
            <div className="flex items-start gap-3">
              <MessageCircle className="mt-1 h-5 w-5 text-brand-500" aria-hidden="true" />
              <div>
                <p className="text-[12px] font-medium text-navy">{labels.total}</p>
                <p className="mt-1 text-3xl font-bold tabular-nums text-navy">{systemData.totalConversations}</p>
              </div>
            </div>
          </div>

          <div className={cn('rounded-2xl border border-navy/10 bg-cream/70 p-4 hover:border-brand-300/50 hover:bg-brand-50 transition-colors')}>
            <div className="flex items-start gap-3">
              <Users className="mt-1 h-5 w-5 text-brand-500" aria-hidden="true" />
              <div>
                <p className="text-[12px] font-medium text-navy">{labels.unread}</p>
                <p className="mt-1 text-3xl font-bold tabular-nums text-brand-600">{systemData.totalUnread}</p>
              </div>
            </div>
          </div>

          <div className={cn('rounded-2xl border border-navy/10 bg-cream/70 p-4 hover:border-brand-300/50 hover:bg-brand-50 transition-colors')}>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-1 h-5 w-5 text-brand-500" aria-hidden="true" />
              <div>
                <p className="text-[12px] font-medium text-navy">{labels.rateLimits}</p>
                <p className="mt-1 text-[11px] leading-5 text-body/80">{labels.rateLimitsValue}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <h3 className="mb-3 text-sm font-bold text-navy">{labels.recent}</h3>
          <div className="overflow-x-auto">
            <table className="w-full rounded-2xl border border-navy/10 bg-cream/60 text-[10px]">
              <thead>
                <tr className="border-b border-navy/15">
                  <th className="p-3 text-start text-[10px] font-semibold text-body/70">{labels.visitor}</th>
                  <th className="p-3 text-start text-[10px] font-semibold text-body/70">{labels.date}</th>
                  <th className="p-3 text-start text-[10px] font-semibold text-body/70">{labels.unreadCount}</th>
                  <th className="p-3 text-start text-[10px] font-semibold text-body/70">{labels.status}</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((conversation) => {
                  const status = (conversation.status ?? 'new') as ConversationStatus;
                  const created = new Date(conversation.created_at);
                  const dateStr = created.toLocaleDateString(isAr ? 'ar-EG' : 'en-US');
                  const timeStr = created.toLocaleTimeString(isAr ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' });
                  return (
                    <tr key={conversation.id} className="border-b border-navy/10">
                      <td className="p-3">
                        <span className="font-medium text-navy">{conversation.visitor_name ?? (isAr ? 'مجهول' : 'Unknown')}</span>
                      </td>
                      <td className="p-3">
                        <span className="text-body/80">{dateStr} {timeStr}</span>
                      </td>
                      <td className="p-3">
                        <span className="text-body/80">{conversation.unread_count ?? 0}</span>
                      </td>
                      <td className="p-3">
                        <span className={cn('inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2 text-[9px] font-semibold', statusClass(status))}>
                          {copy.status[status]}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {recent.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-6 text-center text-body/60">{labels.noData}</td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
