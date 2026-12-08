import { useState } from 'react';
import { Bell, BellOff, Loader2 } from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import {
  getNotificationAvailability,
  requestBrowserNotifications,
  type NotificationAvailability,
} from '../lib/browser-notifications';
import { Button } from './Button';

export function NotificationPrompt() {
  const { copy } = useLanguage();
  const [availability, setAvailability] = useState<NotificationAvailability>(
    getNotificationAvailability,
  );
  const [requesting, setRequesting] = useState(false);
  const [requestFailed, setRequestFailed] = useState(false);

  if (availability === 'granted') return null;

  const enableNotifications = async () => {
    setRequesting(true);
    setRequestFailed(false);
    try {
      setAvailability(await requestBrowserNotifications());
    } catch {
      setRequestFailed(true);
    } finally {
      setRequesting(false);
    }
  };

  const message =
    availability === 'denied'
      ? copy.notifications.denied
      : availability === 'unsupported'
        ? copy.notifications.unsupported
        : requestFailed
          ? copy.notifications.error
          : copy.notifications.description;

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2.5 border-b border-brand-100 bg-brand-50 px-3 py-2.5 sm:px-4">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-800">
        {availability === 'denied' || availability === 'unsupported' ? (
          <BellOff className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Bell className="h-4 w-4" aria-hidden="true" />
        )}
      </span>
      <p className="min-w-[180px] flex-1 text-[10.5px] leading-5 text-brand-950">
        <span className="font-bold">{copy.notifications.title} </span>
        {message}
      </p>
      {availability === 'default' ? (
        <Button
          type="button"
          size="sm"
          className="h-8 shrink-0 rounded-xl px-3 text-[10px]"
          disabled={requesting}
          onClick={() => void enableNotifications()}
        >
          {requesting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Bell className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {copy.notifications.enable}
        </Button>
      ) : null}
    </div>
  );
}
