import type { KeyboardEvent } from 'react';

export function submitChatOnDesktopEnter(
  event: KeyboardEvent<HTMLTextAreaElement>,
  sending: boolean,
) {
  if (
    event.key !== 'Enter' ||
    event.shiftKey ||
    event.nativeEvent.isComposing ||
    !event.currentTarget.value.trim() ||
    !window.matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine)').matches
  ) {
    return;
  }

  event.preventDefault();
  if (!sending) event.currentTarget.form?.requestSubmit();
}
