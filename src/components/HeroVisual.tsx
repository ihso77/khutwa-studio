import { Check, Languages, MessageCircle, Smartphone } from 'lucide-react';
import { useLanguage } from '../lib/i18n';

export function HeroVisual() {
  const { copy } = useLanguage();
  const visual = copy.hero.visual;

  return (
    <div
      className="relative mx-auto w-full max-w-[500px] pb-10 lg:pb-12"
      role="img"
      aria-label={visual.decorativeAlt}
    >
      <div aria-hidden="true">
        <div className="absolute -top-6 end-2 h-44 w-44 rounded-full bg-brand-200/55 blur-3xl" />
        <div className="absolute bottom-0 start-0 h-48 w-48 rounded-full bg-navy/10 blur-3xl" />
        <div className="absolute inset-x-6 top-14 bottom-4 rounded-[3rem] border border-brand-700/10" />

        <div className="relative z-10 mx-auto mt-7 max-w-[385px] rounded-[26px] border border-white/60 bg-navy p-[9px] shadow-lift">
          <div className="overflow-hidden rounded-[19px] bg-surface">
            <div className="flex items-center gap-2 border-b border-navy/8 bg-surface/75 px-3 py-2.5">
              <span className="flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
                <span className="h-1.5 w-1.5 rounded-full bg-brand-300" />
                <span className="h-1.5 w-1.5 rounded-full bg-navy/30" />
              </span>
              <div
                className="mx-auto flex h-5 min-w-0 items-center gap-1 rounded-full bg-sand px-3 text-[8px] font-medium text-body/70"
                dir="ltr"
              >
                <span className="h-1 w-1 rounded-full bg-brand-500" />
                your-business.com
              </div>
            </div>

            <div className="p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[9px] font-bold text-navy">{copy.common.brandName}</span>
                <div className="flex items-center gap-1.5">
                  <span className="h-1 w-5 rounded-full bg-navy/10" />
                  <span className="h-1 w-3.5 rounded-full bg-navy/10" />
                  <span className="h-1 w-4 rounded-full bg-navy/10" />
                  <span className="ms-1 h-4 w-9 rounded-full bg-brand-700" />
                </div>
              </div>

              <div className="mt-5 max-w-[82%]">
                <span className="text-[7px] font-semibold uppercase tracking-[0.16em] text-brand-700">
                  {visual.browserLabel}
                </span>
                <p className="mt-1.5 text-[18px] font-bold leading-snug text-navy sm:text-[20px]">
                  {visual.floatingTitle}
                </p>
                <p className="mt-1.5 text-[9px] leading-5 text-body">{visual.floatingSubtitle}</p>
                <div className="mt-3 flex items-center gap-1.5">
                  <span className="flex h-6 items-center rounded-lg bg-brand-700 px-2.5 text-[7px] font-semibold text-white">
                    {copy.common.chatWithUs}
                  </span>
                  <span className="flex h-6 items-center rounded-lg border border-navy/10 bg-surface px-2.5 text-[7px] font-semibold text-navy">
                    {copy.common.seeDemoProjects}
                  </span>
                </div>
              </div>

              <div className="relative mt-5 h-[132px] overflow-hidden rounded-[14px] bg-brand-700 p-3.5">
                <div className="absolute -end-8 -top-10 h-32 w-32 rounded-full border-[16px] border-white/10" />
                <div className="absolute -bottom-8 start-8 h-24 w-24 rounded-full bg-brand-300/20 blur-xl" />
                <div className="relative flex h-full flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-white/12 px-2 py-1 text-[7px] font-medium text-white/90">
                      {visual.bilingualLabel}
                    </span>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/12">
                      <Check className="h-3 w-3 text-brand-100" />
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <span className="block h-1.5 w-28 rounded-full bg-white/70" />
                    <span className="block h-1.5 w-20 rounded-full bg-white/30" />
                  </div>
                  <div className="flex gap-1.5">
                    <span className="h-5 w-14 rounded-md bg-white/15" />
                    <span className="h-5 w-10 rounded-md bg-white/10" />
                    <span className="h-5 w-12 rounded-md bg-white/10" />
                  </div>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-1.5">
                {[1, 2, 3].map((step) => (
                  <div
                    key={step}
                    className="rounded-lg border border-navy/8 bg-surface/80 px-2 py-2"
                  >
                    <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-brand-50 text-[6px] font-bold text-brand-800">
                      {step}
                    </span>
                    <span className="mt-1 block text-[6px] font-medium text-body/60">
                      {visual.stepLabel} {step}
                    </span>
                    <span className="mt-1 block h-1 w-8 rounded-full bg-navy/10" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="absolute -start-1 bottom-0 z-20 w-[148px] rounded-[22px] border-[5px] border-navy bg-surface p-2 shadow-soft sm:-start-3 sm:w-[158px]">
          <div className="mx-auto mb-1.5 h-1 w-8 rounded-full bg-navy/15" />
          <div className="flex items-center gap-1.5 border-b border-navy/8 pb-2">
            <div>
              <span className="block text-[7px] font-bold leading-tight text-navy">
                {copy.common.brandName}
              </span>
              <span className="block text-[5.5px] leading-tight text-brand-700">
                {visual.mobileLabel}
              </span>
            </div>
            <span className="ms-auto h-1.5 w-1.5 rounded-full bg-brand-500" />
          </div>
          <div className="space-y-1.5 py-2">
            <div className="max-w-[88%] rounded-lg rounded-ss-sm bg-sand px-2 py-1.5">
              <p className="text-[7px] leading-3 text-navy">{visual.chatQuestion}</p>
            </div>
            <div className="ms-auto max-w-[90%] rounded-lg rounded-ee-sm bg-brand-700 px-2 py-1.5">
              <p className="text-[7px] leading-3 text-white">{visual.chatAnswer}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-sand/80 px-2 py-1">
            <span className="text-[6px] text-body/60">{copy.chat.thread.composerPlaceholder}</span>
            <MessageCircle className="ms-auto h-2.5 w-2.5 text-brand-700" />
          </div>
        </div>

        <div className="absolute end-0 top-14 z-20 flex items-center gap-1.5 rounded-2xl border border-surface/80 bg-surface/95 px-3 py-2 shadow-soft backdrop-blur sm:-end-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-brand-50">
            <Languages className="h-3.5 w-3.5 text-brand-700" />
          </span>
          <span className="text-[8px] font-bold text-navy">{visual.bilingualLabel}</span>
        </div>

        <div className="absolute -end-1 bottom-16 z-20 flex items-center gap-1.5 rounded-2xl border border-surface/80 bg-surface/95 px-3 py-2 shadow-soft backdrop-blur sm:-end-4">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-brand-50">
            <Smartphone className="h-3.5 w-3.5 text-brand-700" />
          </span>
          <span className="text-[8px] font-bold text-navy">{visual.mobileLabel}</span>
        </div>
      </div>
    </div>
  );
}
