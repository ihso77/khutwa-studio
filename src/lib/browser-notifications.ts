export type NotificationAvailability = NotificationPermission | 'unsupported';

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
}) {
  if (
    !('Notification' in window) ||
    Notification.permission !== 'granted' ||
    document.visibilityState !== 'hidden'
  ) {
    return;
  }

  const options: NotificationOptions = {
    body: input.body,
    icon: '/favicon.png',
    badge: '/favicon.png',
    tag: `chat-message-${input.id}`,
    data: { url: input.url },
  };
  const registration = await navigator.serviceWorker?.getRegistration();

  if (registration) {
    await registration.showNotification(input.title, options);
  } else {
    new Notification(input.title, options);
  }
}
