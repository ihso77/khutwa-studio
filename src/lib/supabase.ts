import { createClient } from '@supabase/supabase-js';

const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

function looksConfigured(value: string) {
  return Boolean(value) && !value.includes('YOUR-PROJECT') && !value.includes('YOUR-ANON-KEY');
}

export const isSupabaseConfigured = looksConfigured(url) && looksConfigured(anonKey);

if (isSupabaseConfigured && !/^https:\/\//i.test(url)) {
  // Avoid a confusing runtime failure when someone pastes only a project ref.
  console.warn('VITE_SUPABASE_URL should look like https://your-project.supabase.co');
}

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        storageKey: 'kutwa_admin_auth',
      },
    })
  : null;
