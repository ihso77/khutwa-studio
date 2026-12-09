import { useEffect, useState } from 'react';
import { useLanguage } from '../lib/i18n';
import { cn } from '../lib/cn';
import { AlertCircle, Loader2, MessageCircle, Users, ShieldCheck } from 'lucide-react';
import { loadAdminConversations, loadAdminSiteAnalytics } from '../lib/admin-api';

interface SystemLogsProps {
  conversations: any[];
  counts: any;
  siteAnalytics: any | null;
  analyticsState: 'loading' | 'ready' | 'setup' | 'error';
}

export function SystemLogs({ conversations, counts, siteAnalytics, analyticsState }: SystemLogsProps) {
  const { lang, copy } = useLanguage();

  const systemCopy = {
    navTitle: lang === 'ar' ? 'سجل النشاط' : 'Activity log',
    navClearance: lang === 'ar' ? 'عمليات اليوم' : 'Conversions today',
    navMessages: lang === 'ar' ? 'رسائل اليوم' : 'Messages today',
    navRateLimits: lang === 'ar' ? 'Limits' : 'Rate limits',
    noData: lang === 'ar' ? 'لا توجد بيانات' : 'No data',
    loading: lang === 'ar' ? 'جارٍ التحميل…' : 'Loading…',
  };

  const [systemData, setSystemData] = useState<any>(null);
  const [loadingState, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const fetchSystemData = async () => {
      try {
        const convCount = conversations.length;
        const today = new Date().toDateString();
        let todayConversations = 0;
        let totalUnread = 0;
        const allMessages: any[] = [];
        conversations.forEach((c) => {
          if (new Date(c.created_at).toDateString() === today) {
            todayConversations++;
          }
          totalUnread += c.unread_count ?? 0;
          if (c.messages) {
            c.messages.forEach((m: any) => allMessages.push(m));
          }
        });
        const todayMessages = allMessages.filter(
          (m) => new Date(m.created_at).toDateString() === today,
        ).length;

        setSystemData({
          totalConversations: convCount,
          todayConversations,
          totalUnread,
          todayMessages,
          rateLimitBuckets: 'Private rate-limit table active (5/hr IP, 120/hour global)',
          lastUpdated: new Date().toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US'),
        });
      } catch (error) {
        console.error('Could not fetch system logs.', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void fetchSystemData();

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') void fetchSystemData();
    }, 30_000);
    return () => window.clearInterval(interval);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [conversations, counts, siteAnalytics, analyticsState, lang]);

  if (loadingState) {
    return (
      <div className="min-h-64 flex flex-col items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-brand-700" aria-hidden="true" />
        <p className="mt-3 text-body/60">{systemCopy.loading}</p>
      </div>
    );
  }

  if (!systemData) {
    return (
      <div className="min-h-64 rounded-2xl border border-navy/10 bg-cream/50 p-8 text-center">
        <AlertCircle className="h-8 w-8 text-brand-400" aria-hidden="true" />
        <p className="mt-4 text-body/60">{systemCopy.noData}</p>
      </div>
    );
  }

  return (
    <div className="min-h-64 overflow-x-auto">
      <div className="container-page p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row gap-4 sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-navy">{systemCopy.navTitle}</h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-navy/10 bg-cream px-2.5 py-1 text-[10px] font-bold tabular-nums text-navy">
              {systemData.totalConversations}
            </span>
            <span className="text-[9px] text-body/60">
              {systemCopy.navClearance}
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div
            className={cn(
              'rounded-2xl border border-navy/10 bg-cream/70 p-4',
              'hover:border-brand-300/50 hover:bg-brand-50 transition-colors',
            )}
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-1 h-5 w-5 text-brand-500" aria-hidden="true" />
              <div>
                <p className="text-[12px] font-medium text-navy">{systemCopy.navClearance}</p>
                <p className="mt-1 text-3xl font-bold tabular-nums text-navy">
                  {systemData.todayConversations}
                </p>
              </div>
            </div>
          </div>

          <div
            className={cn(
              'rounded-2xl border border-navy/10 bg-cream/70 p-4',
              'hover:border-brand-300/50 hover:bg-brand-50 transition-colors',
            )}
          >
            <div className="flex items-start gap-3">
              <MessageCircle className="mt-1 h-5 w-5 text-brand-500" aria-hidden="true" />
              <div>
                <p className="text-[12px] font-medium text-navy">{systemCopy.navMessages}</p>
                <p className="mt-1 text-3xl font-bold tabular-nums text-navy">
                  {systemData.todayMessages}
                </p>
              </div>
            </div>
          </div>

          <div
            className={cn(
              'rounded-2xl border border-navy/10 bg-cream/70 p-4',
              'hover:border-brand-300/50 hover:bg-brand-50 transition-colors',
            )}
          >
            <div className="flex items-start gap-3">
              <Users className="mt-1 h-5 w-5 text-brand-500" aria-hidden="true" />
              <div>
                <p className="text-[12px] font-medium text-navy">Unread</p>
                <p className="mt-1 text-3xl font-bold tabular-nums text-brand-600">
                  {systemData.totalUnread}
                </p>
              </div>
            </div>
          </div>

          <div
            className={cn(
              'rounded-2xl border border-navy/10 bg-cream/70 p-4',
              'hover:border-brand-300/50 hover:bg-brand-50 transition-colors',
            )}
          >
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-1 h-5 w-5 text-brand-500" aria-hidden="true" />
              <div>
                <p className="text-[12px] font-medium text-navy">Rate Limits</p>
                <p className="mt-1 text-sm text-body/80">
                  {systemData.rateLimitBuckets}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-bold text-navy mb-3">Recent Conversations</h3>
          <div className="overflow-x-auto">
            <table className="w-full rounded-2xl border border-navy/10 bg-cream/60 text-[10px]">
              <thead>
                <tr className="border-b border-navy/15">
                  <th className="text-left p-3 text-[10px] font-semibold text-body/70">
                    {lang === 'ar' ? 'Name' : 'Visitor'}
                  </th>
                  <th className="text-left p-3 text-[10px] font-semibold text-body/70">
                    {lang === 'ar' ? 'Date' : 'Date'}
                  </th>
                  <th className="text-left p-3 text-[10px] font-semibold text-body/70">
                    {lang === 'ar' ? 'Messages' : 'Messages'}
                  </th>
                  <th className="text-left p-3 text-[10px] font-semibold text-body/70">
                    {lang === 'ar' ? 'Status' : 'Status'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {conversations
                  .sort(
                    (a, b) =>
                      new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
                  )
                  .slice(0, 10)
                  .map((conversation) => {
                    const status = conversation.status ?? 'new';
                    const created = new Date(conversation.created_at);
                    const dateStr = created.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US');
                    const timeStr = created.toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-US');

                    return (
                      <tr key={conversation.id} className="border-b border-navy/10">
                        <td className="p-3">
                          <span className="font-medium text-navy truncate">
                            {conversation.visitor_name ?? 'Unknown'}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="text-body/80">{dateStr} {timeStr}</span>
                        </td>
                        <td className="p-3">
                          <span className="text-body/80">{conversation.unread_count ?? 0}+</span>
                        </td>
                        <td className="p-3">
                          <span
                            className={cn(
                              'inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2 text-[9px]',
                              status === 'new'
                                ? 'border-brand-200 bg-brand-50 text-brand-800'
                                : status === 'contacted'
                                  ? 'border-amber-200 bg-amber-50 text-amber-800'
                                  : status === 'won'
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                    : 'border-slate-200 bg-slate-100 text-slate-600',
                            )}
                          >
                            {copy.status[status]}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}