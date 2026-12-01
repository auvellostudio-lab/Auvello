import { motion } from 'motion/react';
import { PROCESS_STEPS, WHY_ITEMS } from '../data/auvelloData';

export function WhyAndProcessSection() {
  return (
    <>
      {/* Section 6: Why Auvello? */}
      <section id="why-us" className="border-b border-[#EAEAEA] bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#555555]">Why Auvello</p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#111111] text-balance sm:text-3xl">
              Built on speed, ownership, and zero agency friction.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_ITEMS.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.4, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] p-6"
              >
                <span className="font-mono text-xs tabular-nums text-[#555555]">{item.index}.</span>
                <h3 className="mt-4 font-display text-base font-semibold tracking-tight text-[#111111]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#555555]">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 7: Simple 3-Step Process */}
      <section className="border-b border-[#EAEAEA] bg-[#FAFAFA] py-16 sm:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <p className="text-xs font-medium tracking-wide text-[#555555]">How It Works</p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#111111] text-balance sm:text-3xl">
                From WhatsApp chat to live website in 3 simple steps.
              </h2>
            </div>
            <p className="text-sm text-[#555555]">No long meetings or confusing documents.</p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {PROCESS_STEPS.map((step, idx) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.4, delay: idx * 0.07, ease: [0.16, 1, 0.3, 1] }}
                className="relative flex flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-white p-6 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-4">
                    <span className="font-mono text-sm font-semibold tabular-nums text-[#111111]">
                      {step.step}.
                    </span>
                    <span className="font-mono text-xs text-[#555555]">{step.duration}</span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-[#111111]">
                    {step.step}. {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#555555]">{step.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
