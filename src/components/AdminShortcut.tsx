import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ShieldCheck, Sparkles } from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import { getAdminSession } from '../lib/admin-api';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

/**
 * Prominent homepage entry point for the verified admin.
 *
 * The local storage flag alone is never trusted: the stored Supabase session is
 * validated against the `user_roles` table before the shortcut is rendered.
 * Visitors without a valid session see exactly the same homepage as before.
 */
export function AdminShortcut() {
  const { copy } = useLanguage();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let cancelled = false;

    const verify = async () => {
      try {
        const user = await getAdminSession();
        if (!cancelled) setIsAdmin(Boolean(user));
      } catch {
        if (!cancelled) setIsAdmin(false);
      }
    };

    void verify();

    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setIsAdmin(false);
        return;
      }
      if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
        // Defer the Supabase calls so the auth callback is never blocked.
        window.setTimeout(() => {
          if (!cancelled) void verify();
        }, 0);
      }
    });

    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, []);

  if (!isAdmin) return null;

  return (
    <div className="relative bg-lavender">
      <div className="container-page pb-1 pt-3 sm:pt-4">
        <Link
          to="/admin"
          aria-label={copy.adminShortcut.ariaLabel}
          className="adm-shortcut group relative flex items-center gap-3 overflow-hidden rounded-2xl border border-white/25 bg-gradient-to-r from-[#3d255f] via-[#5b3f86] to-[#7e57c2] px-3.5 py-3 text-white shadow-[0_18px_45px_-20px_rgba(74,47,114,0.9)] transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:gap-4 sm:px-5 sm:py-3.5"
        >
          <span
            className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]"
            aria-hidden="true"
          >
            <ShieldCheck className="h-5 w-5 text-[#f2d27c]" />
            <span className="adm-shortcut-ring rounded-xl" />
          </span>

          <span className="relative min-w-0 flex-1">
            <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-[#e9d9ff]">
              <Sparkles className="h-2.5 w-2.5 shrink-0 text-[#f2d27c]" aria-hidden="true" />
              <span className="truncate">{copy.adminShortcut.eyebrow}</span>
            </span>
            <span className="mt-0.5 block truncate text-[14px] font-extrabold text-white sm:text-[15.5px]">
              {copy.adminShortcut.title}
            </span>
            <span className="mt-0.5 hidden text-[11px] leading-5 text-[#e9dcf8]/80 sm:block">
              {copy.adminShortcut.subtitle}
            </span>
          </span>

          <span className="relative inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#f6efff] px-2.5 py-2 text-[11px] font-extrabold text-[#4a2f72] shadow-[0_8px_20px_-10px_rgba(0,0,0,0.65)] transition-colors duration-300 group-hover:bg-white sm:px-3.5">
            <span className="hidden sm:inline">{copy.adminShortcut.action}</span>
            <ArrowUpRight className="rtl-flip h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </Link>
      </div>
    </div>
  );
}
