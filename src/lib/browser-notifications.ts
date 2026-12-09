export type NotificationAvailability = NotificationPermission | 'unsupported';

const NOTIFICATION_BODY_MAX_LENGTH = 160;

function normalizeNotificationBody(body: string) {
  const normalized = body.replace(/\s+/g, ' ').trim();
  if (normalized.length <= NOTIFICATION_BODY_MAX_LENGTH) return normalized;
  return `${normalized.slice(0, NOTIFICATION_BODY_MAX_LENGTH - 1).trimEnd()}…`;
}

export function getNotificationAvailability(): NotificationAvailability {
  return 'Notification' in window ? Notification.permission : 'unsupported';
}

export async function requestBrowserNotifications(): Promise<NotificationAvailability> {
  if (!('Notification' in window)) return 'unsupported';
  return Notification.requestPermission();
}

export async function showIncomingChatNotification(input: {
  id: string;
  title: string;
  body: string;
  url: '/chat' | '/admin';
  lang?: string;
  dir?: NotificationDirection;
}) {
  if (
    !('Notification' in window) ||
    Notification.permission !== 'granted' ||
    document.visibilityState !== 'hidden'
  ) {
    return;
  }

  const options: NotificationOptions = {
    body: normalizeNotificationBody(input.body),
    icon: '/favicon.png',
    badge: '/favicon.png',
    tag: `chat-message-${input.id}`,
    data: { url: input.url },
  };
  if (input.lang) options.lang = input.lang;
  if (input.dir) options.dir = input.dir;

  const registration = await navigator.serviceWorker?.getRegistration();

  if (registration) {
    await registration.showNotification(input.title, options);
  } else {
    new Notification(input.title, options);
  }
}
