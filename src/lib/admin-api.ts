import type { User } from '@supabase/supabase-js';
import type { AdminConversation, ChatMessage, ConversationStatus } from './chat-api';
import { ChatApiError } from './chat-api';
import { supabase } from './supabase';

export class AdminError extends Error {
  code:
    | 'INVALID_CREDENTIALS'
    | 'UNAUTHORIZED'
    | 'NOT_CONFIGURED'
    | 'ANALYTICS_NOT_CONFIGURED'
    | 'RATE_LIMITED'
    | 'UNKNOWN';

  constructor(code: AdminError['code'], message?: string) {
    super(message ?? code);
    this.name = 'AdminError';
    this.code = code;
  }
}

export type SiteVisitorSession = {
  session_id: string;
  first_seen_at: string;
  last_seen_at: string;
  last_page: '/' | '/chat' | '/privacy';
  page_views: number;
  country_code: string | null;
};

export type AdminSiteAnalytics = {
  total_visitors: number;
  today_visitors: number;
  active_visitors: number;
  page_views: number;
  recent_visitors: SiteVisitorSession[];
};

function requireClient() {
  if (!supabase) throw new AdminError('NOT_CONFIGURED');
  return supabase;
}

export async function checkIsAdmin(userId: string) {
  const client = requireClient();
  const { data, error } = await client
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .eq('role', 'admin')
    .maybeSingle();

  if (error) return false;
  return Boolean(data);
}

export async function signInAdmin(email: string, password: string): Promise<User> {
  const client = requireClient();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    const code = error.message.toLowerCase().includes('invalid') ? 'INVALID_CREDENTIALS' : 'UNKNOWN';
    throw new AdminError(code, error.message);
  }
  if (!data.user) throw new AdminError('UNKNOWN');

  const isAdmin = await checkIsAdmin(data.user.id);
  if (!isAdmin) {
    await client.auth.signOut();
    throw new AdminError('UNAUTHORIZED');
  }

  return data.user;
}

export async function signOutAdmin() {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function getAdminSession() {
  const client = requireClient();
  const { data, error } = await client.auth.getSession();
  if (error) throw new AdminError('UNKNOWN', error.message);
  if (!data.session?.user) return null;

  const isAdmin = await checkIsAdmin(data.session.user.id);
  if (!isAdmin) {
    await client.auth.signOut();
    return null;
  }
  return data.session.user;
}

export async function loadAdminConversations() {
  const client = requireClient();
  const { data, error } = await client.rpc('admin_list_conversations');

  if (error) {
    if (error.code === '42501') throw new AdminError('UNAUTHORIZED', error.message);
    throw new AdminError('UNKNOWN', error.message);
  }
  return (data ?? []) as AdminConversation[];
}

export async function loadAdminSiteAnalytics(): Promise<AdminSiteAnalytics> {
  const client = requireClient();
  const { data, error } = await client.rpc('admin_get_site_analytics');

  if (error) {
    if (error.code === '42501') throw new AdminError('UNAUTHORIZED', error.message);
    if (error.code === 'PGRST202' || error.code === '42883') {
      throw new AdminError('ANALYTICS_NOT_CONFIGURED', error.message);
    }
    throw new AdminError('UNKNOWN', error.message);
  }
  if (!data || typeof data !== 'object') throw new AdminError('UNKNOWN');
  return data as AdminSiteAnalytics;
}

export async function loadConversationMessages(conversationId: string) {
  const client = requireClient();
  const { data, error } = await client
    .from('messages')
    .select('id, conversation_id, sender, body, created_at, read')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })
    .limit(2000)
    .returns<ChatMessage[]>();

  if (error) {
    if (error.code === '42501') throw new AdminError('UNAUTHORIZED', error.message);
    throw new AdminError('UNKNOWN', error.message);
  }
  return data ?? [];
}

export async function markConversationRead(conversationId: string) {
  const client = requireClient();
  const { error } = await client.rpc('admin_mark_read', {
    p_conversation_id: conversationId,
  });
  if (error) throw mapMutationError(error);
}

export async function sendAdminReply(conversationId: string, body: string) {
  const client = requireClient();
  const { data, error } = await client.rpc('admin_send_reply', {
    p_conversation_id: conversationId,
    p_body: body.trim(),
  });

  if (error) throw mapMutationError(error);
  if (!data) throw new AdminError('UNKNOWN');
  return data as ChatMessage;
}

export async function updateAdminConversation(
  conversationId: string,
  status: ConversationStatus,
  adminNote: string,
) {
  const client = requireClient();
  const { data, error } = await client
    .rpc('admin_update_conversation', {
      p_conversation_id: conversationId,
      p_status: status,
      p_admin_note: adminNote.trim() || null,
    })
    .returns<boolean>();

  if (error) throw mapMutationError(error);
  return Boolean(data);
}

function mapMutationError(error: { code?: string; message?: string }) {
  if (error.code === 'P0001' && error.message?.includes('RATE_LIMITED')) {
    return new AdminError('RATE_LIMITED');
  }
  if (error.code === '42501' || error.message?.includes('FORBIDDEN')) {
    return new AdminError('UNAUTHORIZED', error.message);
  }
  return new AdminError('UNKNOWN', error.message);
}

/**
 * Realtime on the messages table. RLS allows only authenticated admins to
 * receive these rows; visitors use the token-scoped broadcast channel instead.
 */
export function subscribeToAdminMessages(
  onInsert: (message: ChatMessage) => void,
  onStatus?: (status: 'SUBSCRIBED' | 'TIMED_OUT' | 'CLOSED' | 'CHANNEL_ERROR') => void,
) {
  const client = requireClient();
  const channel = client
    .channel('admin-messages')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'messages' },
      (payload) => {
        const message = payload.new as ChatMessage;
        if (message?.id) onInsert(message);
      },
    )
    .subscribe((status) => onStatus?.(status));

  return () => {
    void client.removeChannel(channel);
  };
}

export { ChatApiError };
