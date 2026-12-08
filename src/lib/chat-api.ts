import { supabase } from './supabase';

export type ConversationStatus = 'new' | 'contacted' | 'won' | 'lost';
export type MessageSender = 'visitor' | 'admin';

export type ChatMessage = {
  id: string;
  conversation_id?: string;
  sender: MessageSender;
  body: string;
  created_at: string;
  read?: boolean;
};

export type VisitorConversation = {
  id: string;
  visitor_name: string;
  status: ConversationStatus;
  created_at: string;
};

export type ConversationSnapshot = {
  conversation: VisitorConversation;
  messages: ChatMessage[];
};

export type AdminConversation = {
  id: string;
  visitor_name: string;
  visitor_phone: string | null;
  status: ConversationStatus;
  admin_note: string | null;
  created_at: string;
  last_message_at: string;
  unread_count: number;
};

export const VISITOR_TOKEN_KEY = 'kutwa_visitor_token';

export class ChatApiError extends Error {
  code: string;

  constructor(code: string, message?: string) {
    super(message ?? code);
    this.name = 'ChatApiError';
    this.code = code;
  }
}

function requireClient() {
  if (!supabase) throw new ChatApiError('NOT_CONFIGURED');
  return supabase;
}

function cleanString(value: string) {
  // Remove NUL bytes and other non-printing control characters before sending.
  // Rendering stays plain text (React escapes it), so HTML is never interpreted.
  return value
    .replace(/\u0000/g, '')
    .replace(/[\u0001-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

export function createVisitorToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function getStoredVisitorToken() {
  try {
    const value = window.localStorage.getItem(VISITOR_TOKEN_KEY);
    return value && /^[a-f0-9]{64}$/.test(value) ? value : null;
  } catch {
    return null;
  }
}

export function storeVisitorToken(token: string) {
  try {
    window.localStorage.setItem(VISITOR_TOKEN_KEY, token);
  } catch {
    // The chat still works for this tab if storage is blocked.
  }
}

export function clearStoredVisitorToken() {
  try {
    window.localStorage.removeItem(VISITOR_TOKEN_KEY);
  } catch {
    // Ignore blocked storage.
  }
}

function mapDatabaseError(error: { message?: string; code?: string } | null): ChatApiError {
  const message = error?.message ?? '';

  if (
    message.includes('RATE_LIMITED') ||
    message.includes('TOO_FAST') ||
    error?.code === 'P0001'
  ) {
    return new ChatApiError(message.includes('TOO_FAST') ? 'TOO_FAST' : 'RATE_LIMITED');
  }
  if (message.includes('INVALID_NAME')) return new ChatApiError('INVALID_NAME');
  if (message.includes('INVALID_PHONE')) return new ChatApiError('INVALID_PHONE');
  if (message.includes('INVALID_MESSAGE')) return new ChatApiError('INVALID_MESSAGE');
  if (message.includes('INVALID_TOKEN')) return new ChatApiError('INVALID_TOKEN');
  if (message.includes('TOKEN_EXISTS') || error?.code === '23505') {
    return new ChatApiError('TOKEN_EXISTS');
  }
  if (message.includes('NOT_FOUND')) return new ChatApiError('NOT_FOUND');
  if (!navigator.onLine) return new ChatApiError('NETWORK');
  return new ChatApiError('UNKNOWN', message || 'UNKNOWN');
}

export async function startConversation(input: {
  name: string;
  phone: string;
  body: string;
  token: string;
}) {
  const client = requireClient();
  const { data, error } = await client.rpc('start_conversation', {
    p_name: cleanString(input.name),
    p_phone: cleanString(input.phone) || null,
    p_token: input.token,
    p_body: cleanString(input.body),
  });

  if (error) throw mapDatabaseError(error);
  if (!data) throw new ChatApiError('UNKNOWN');
  return data as ConversationSnapshot;
}

export async function getVisitorConversation(token: string) {
  const client = requireClient();
  const { data, error } = await client.rpc('visitor_get_conversation', { p_token: token });

  if (error) throw mapDatabaseError(error);
  return (data ?? null) as ConversationSnapshot | null;
}

export async function sendVisitorMessage(token: string, body: string) {
  const client = requireClient();
  const { data, error } = await client.rpc('visitor_send_message', {
    p_token: token,
    p_body: cleanString(body),
  });

  if (error) throw mapDatabaseError(error);
  if (!data) throw new ChatApiError('UNKNOWN');
  return data as ChatMessage;
}

/**
 * The database broadcasts every new message to a secret channel whose topic
 * includes the visitor token. Only someone with the same token can subscribe.
 * The chat still polls as a fallback in case Realtime is unavailable.
 */
export function subscribeToVisitorMessages(
  token: string,
  onMessage: (message: ChatMessage) => void,
  onStatus?: (status: 'SUBSCRIBED' | 'TIMED_OUT' | 'CLOSED' | 'CHANNEL_ERROR') => void,
) {
  const client = requireClient();
  const channel = client
    .channel(`chat:${token}`, { config: { broadcast: { self: false } } })
    .on('broadcast', { event: 'message' }, ({ payload }) => {
      const message = (payload as { message?: ChatMessage } | null)?.message;
      if (message?.id) onMessage(message);
    })
    .subscribe((status) => onStatus?.(status));

  return () => {
    void client.removeChannel(channel);
  };
}
