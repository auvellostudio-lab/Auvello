import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { DEMO_CONCEPTS, type DemoConcept } from '../data/auvelloData';

interface ShowcaseSectionProps {
  onOpenConcept: (concept: DemoConcept) => void;
}

export function ShowcaseSection({ onOpenConcept }: ShowcaseSectionProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section id="work" className="border-b border-[#EAEAEA] bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#555555]">Concept Showcase</p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#111111] text-balance sm:text-3xl">
            Designed to Convert. Built to Impress.
          </h2>
          <p className="mt-3 text-base text-[#555555]">
            Explore sample layouts crafted for local businesses.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {DEMO_CONCEPTS.map((concept, idx) => {
            const hasFailed = failedImages[concept.id];

            return (
              <motion.article
                key={concept.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] transition-all duration-200 hover:-translate-y-1 hover:border-[#D4D4D4] hover:bg-white hover:shadow-[0_24px_50px_-18px_rgba(17,17,17,0.12)]"
              >
                {/* Minimalist UI Thumbnail Frame */}
                <button
                  type="button"
                  onClick={() => onOpenConcept(concept)}
                  className="relative block w-full overflow-hidden border-b border-[#EAEAEA] bg-white p-3 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#111111]"
                >
                  {/* Mini Browser Bar inside Thumbnail */}
                  <div className="mb-2.5 flex items-center justify-between px-1">
                    <span className="font-mono text-[11px] text-[#555555] truncate">
                      {concept.id}.auvello.in
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-[#FAFAFA] px-2.5 py-0.5 text-[11px] font-medium text-[#111111] shrink-0">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
                      Live Concept
                    </span>
                  </div>

                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-neutral-100">
                    {!hasFailed ? (
                      <img
                        src={concept.image}
                        alt={concept.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [concept.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200 p-4 text-center">
                        <span className="font-display text-base font-semibold text-[#111111]">
                          {concept.name}
                        </span>
                        <span className="mt-1 text-xs text-[#555555]">{concept.city}</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
                      <div>
                        <p className="text-[11px] text-white/80">
                          {concept.category} · {concept.city}
                        </p>
                        <p className="font-display text-sm font-semibold">{concept.heroHeadline}</p>
                      </div>
                    </div>
                  </div>
                </button>

                {/* Card Copy & Interactive Preview Action */}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold tracking-tight text-[#111111]">
                        {concept.name}
                      </h3>
                      <span className="text-xs text-[#555555]">{concept.category}</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#555555]">
                      {concept.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#EAEAEA]">
                    <button
                      type="button"
                      onClick={() => onOpenConcept(concept)}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#111111] transition-colors hover:text-[#444444] cursor-pointer"
                    >
                      <span>Inspect Interactive Concept</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
