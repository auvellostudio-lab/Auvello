import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { FAQ_ITEMS } from '../data/auvelloData';

export function FaqSection() {
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? '' : id));
  };

  return (
    <section className="border-b border-[#EAEAEA] bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-medium tracking-wide text-[#555555]">FAQ</p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#111111] text-balance sm:text-3xl">
              Quick answers before we start.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#555555]">
              Have another question? Message us directly on WhatsApp and get a reply in minutes.
            </p>
          </div>

          <div className="divide-y divide-[#EAEAEA] rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] lg:col-span-8">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className="px-6 py-5 sm:px-7">
                  <button
                    type="button"
                    onClick={() => toggle(item.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111111]"
                  >
                    <span className="font-display text-base font-semibold text-[#111111]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#555555] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#111111]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <p className="mt-3 pr-8 text-sm leading-relaxed text-[#555555]">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
