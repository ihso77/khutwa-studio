import { Database, Settings2 } from 'lucide-react';

type BackendSetupNoticeProps = {
  title: string;
  body: string;
};

export function BackendSetupNotice({ title, body }: BackendSetupNoticeProps) {
  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-navy/10 bg-surface p-6 shadow-soft sm:p-8">
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
          <Database className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sand px-2.5 py-1 text-[10px] font-semibold text-body">
            <Settings2 className="h-3 w-3" aria-hidden="true" />
            Setup
          </span>
          <h1 className="mt-3 text-xl font-bold text-navy">{title}</h1>
          <p className="mt-2 text-sm leading-7 text-body">{body}</p>
          <div className="mt-5 rounded-xl border border-navy/10 bg-cream px-4 py-3 font-mono text-[11px] leading-6 text-navy/80" dir="ltr">
            VITE_SUPABASE_URL
            <br />
            VITE_SUPABASE_ANON_KEY
          </div>
        </div>
      </div>
    </div>
  );
}
