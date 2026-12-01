import { motion } from 'motion/react';
import { HOOK_ITEMS } from '../data/auvelloData';

export function ProblemSection() {
  return (
    <section className="border-b border-[#EAEAEA] bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#555555]">
            The Local Visibility Gap
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#111111] text-balance sm:text-3xl">
            Why local customers skip businesses without a website
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {HOOK_ITEMS.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.4, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#D4D4D4] hover:bg-white hover:shadow-[0_20px_44px_-18px_rgba(17,17,17,0.1)] sm:p-7"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#555555]">
                  <span className="font-mono tabular-nums">{item.index}</span>
                  <span>{item.stat}</span>
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-[#111111]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-[#555555]">
                  {item.description}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
