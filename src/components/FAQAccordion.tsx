import { useState } from 'react';
import { Plus } from 'lucide-react';
import { cn } from '../lib/cn';

type FAQItem = {
  question: string;
  answer: string;
};

export function FAQAccordion({ items }: { items: readonly FAQItem[] }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="divide-y divide-navy/10 border-y border-navy/10">
      {items.map((item, index) => {
        const open = openIndex === index;
        const panelId = `faq-panel-${index}`;
        const buttonId = `faq-button-${index}`;

        return (
          <div key={item.question}>
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenIndex(open ? -1 : index)}
                className="group flex w-full items-center gap-4 py-5 text-start"
              >
                <span
                  className={cn(
                    'flex-1 text-[15px] font-semibold leading-7 transition-colors sm:text-base',
                    open ? 'text-brand-800' : 'text-navy group-hover:text-brand-800',
                  )}
                >
                  {item.question}
                </span>
                <span
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300',
                    open
                      ? 'rotate-45 border-brand-700 bg-brand-700 text-white'
                      : 'border-navy/12 bg-surface text-navy group-hover:border-brand-600/40 group-hover:bg-brand-50',
                  )}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              aria-hidden={!open}
              className={cn(
                'grid transition-[grid-template-rows,opacity] duration-300 ease-out',
                open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
              )}
            >
              <div className="overflow-hidden">
                <p className="max-w-2xl pb-6 pe-12 text-[14px] leading-7 text-body sm:text-[15px]">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
