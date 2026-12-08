import { useLanguage } from '../lib/i18n';
import { formatDateTime, formatDay, formatTime } from '../lib/format';
import type { ChatMessage } from '../lib/chat-api';
import { cn } from '../lib/cn';
import { LogoImage } from './Logo';

type ChatMessageListProps = {
  messages: ChatMessage[];
  viewer: 'visitor' | 'admin';
  visitorName: string;
  selfLabel: string;
  otherLabel: string;
  otherAvatar: 'brand' | 'initial';
  className?: string;
};

export function ChatMessageList({
  messages,
  viewer,
  visitorName,
  selfLabel,
  otherLabel,
  otherAvatar,
  className,
}: ChatMessageListProps) {
  const { lang, copy } = useLanguage();
  const initial = Array.from(visitorName.trim())[0] ?? '؟';
  let previousDay = '';

  return (
    <div
      className={cn('space-y-5', className)}
      role="log"
      aria-live="polite"
      aria-relevant="additions"
      aria-label={copy.chat.thread.title}
    >
      {messages.map((message) => {
        const own = message.sender === viewer;
        const dayKey = new Date(message.created_at).toDateString();
        const showDay = dayKey !== previousDay;
        previousDay = dayKey;

        return (
          <div key={message.id}>
            {showDay ? (
              <div className="my-4 flex items-center gap-3" aria-hidden="true">
                <span className="h-px flex-1 bg-navy/15" />
                <span className="rounded-full border border-navy/15 bg-surface px-3 py-1 text-[10px] font-semibold text-navy/75">
                  {formatDay(message.created_at, lang)}
                </span>
                <span className="h-px flex-1 bg-navy/15" />
              </div>
            ) : null}

            <div className={cn('flex items-end gap-2.5', own ? 'justify-end' : 'justify-start')}>
              {!own ? (
                otherAvatar === 'brand' ? (
                  <LogoImage className="mb-0.5 h-8 w-auto max-w-[76px]" />
                ) : (
                  <span className="mb-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-navy/15 bg-sand text-[11px] font-bold text-navy">
                    {initial}
                  </span>
                )
              ) : null}

              <div
                className={cn(
                  'flex max-w-[85%] flex-col sm:max-w-[75%]',
                  own ? 'items-end' : 'items-start',
                )}
              >
                <div
                  className={cn(
                    'mb-1.5 flex items-center gap-2 px-0.5 text-[10px] font-medium text-navy/70',
                    own ? 'justify-end' : 'justify-start',
                  )}
                >
                  <span className="font-bold">{own ? selfLabel : otherLabel}</span>
                  <span className="tabular-nums" title={formatDateTime(message.created_at, lang)}>
                    {formatTime(message.created_at, lang)}
                  </span>
                </div>
                <div
                  className={cn(
                    'chat-bubble w-fit max-w-full rounded-2xl px-4 py-3 shadow-sm',
                    lang === 'ar'
                      ? 'text-[15.5px] font-semibold leading-8'
                      : 'text-[14px] font-medium leading-7 sm:text-[14.5px]',
                    own
                      ? viewer === 'admin'
                        ? 'border border-navy bg-navy text-white'
                        : 'border border-brand-800 bg-brand-700 text-white'
                      : 'border border-brand-300 bg-brand-50 text-navy',
                  )}
                >
                  {message.body}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
