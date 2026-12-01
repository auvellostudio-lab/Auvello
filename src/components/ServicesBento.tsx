import { ArrowUpRight, Globe, MapPin, MessageCircle, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { SERVICE_ITEMS } from '../data/auvelloData';

interface ServicesBentoProps {
  onSelectService: (serviceTitle: string) => void;
}

const ICON_MAP: Record<string, typeof Globe> = {
  'high-converting': Globe,
  'whatsapp-call': MessageCircle,
  'local-seo': MapPin,
  'website-makeover': Sparkles,
};

export function ServicesBento({ onSelectService }: ServicesBentoProps) {
  return (
    <section id="services" className="border-b border-[#EAEAEA] bg-[#FAFAFA] py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-wide text-[#555555]">What We Do</p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#111111] text-balance sm:text-3xl">
              Focused digital craft built to bring walk-ins, calls, and bookings.
            </h2>
          </div>
          <p className="max-w-xs text-sm text-[#555555]">
            Everything a local brand needs to look credible on mobile—nothing bloated.
          </p>
        </div>

        {/* Asymmetric 4-Card Bento Grid */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {SERVICE_ITEMS.map((item, idx) => {
            const Icon = ICON_MAP[item.id] ?? Globe;
            const isWide = item.span === 'wide';

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.4, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                className={`group flex flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#D4D4D4] hover:shadow-[0_22px_48px_-18px_rgba(17,17,17,0.1)] sm:p-8 ${
                  isWide ? 'md:col-span-2' : 'md:col-span-1'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs tabular-nums text-[#555555]">
                      {item.index}.
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] text-[#111111]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                  </div>

                  <h3 className="mt-6 font-display text-xl font-semibold tracking-tight text-[#111111]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 max-w-lg text-[15px] leading-relaxed text-[#555555]">
                    {item.description}
                  </p>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-[#EAEAEA] pt-4">
                  <span className="text-xs font-medium text-[#555555]">{item.highlight}</span>
                  <button
                    type="button"
                    onClick={() => onSelectService(item.title)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#111111] transition-transform duration-150 group-hover:translate-x-0.5 cursor-pointer whitespace-nowrap"
                  >
                    <span>Preview for your business</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
