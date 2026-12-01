import { Check } from 'lucide-react';
import { motion } from 'motion/react';
import { PRICING_TIERS, type PricingTier } from '../data/auvelloData';

interface PricingSectionProps {
  selectedPlanId: PricingTier['id'];
  onChoosePlan: (tier: PricingTier) => void;
}

export function PricingSection({ selectedPlanId, onChoosePlan }: PricingSectionProps) {
  return (
    <section id="pricing" className="border-b border-[#EAEAEA] bg-[#FAFAFA] py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium tracking-wide text-[#555555]">Transparent Pricing</p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#111111] text-balance sm:text-4xl">
            Simple, Honest Pricing. Zero Hidden Charges.
          </h2>
          <p className="mt-3 text-base text-[#555555]">
            Start small or go all-in. Pay 50% to start, 50% only after you love your website.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
          {PRICING_TIERS.map((tier, idx) => {
            const isHighlighted = Boolean(tier.popular);
            const isSelected = selectedPlanId === tier.id;

            return (
              <motion.div
                key={tier.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className={`relative flex flex-col justify-between rounded-2xl bg-white p-7 transition-all duration-200 hover:-translate-y-1 sm:p-8 ${
                  isHighlighted
                    ? 'border-2 border-[#111111] shadow-[0_28px_60px_-20px_rgba(17,17,17,0.18)]'
                    : 'border border-[#EAEAEA] hover:border-[#D4D4D4] hover:shadow-[0_20px_44px_-18px_rgba(17,17,17,0.1)]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#111111]">
                      {tier.name}
                    </h3>
                    {tier.popular && (
                      <span className="rounded-full bg-[#111111] px-3 py-1 text-[11px] font-medium text-white whitespace-nowrap">
                        Most Popular
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-xs font-medium text-[#555555]">{tier.tag}</p>

                  <div className="mt-6 flex items-baseline gap-2 border-b border-[#EAEAEA] pb-6">
                    <span className="font-display text-4xl font-bold tracking-tight tabular-nums text-[#111111]">
                      {tier.price}
                    </span>
                    <span className="text-xs font-medium text-[#555555]">({tier.billing})</span>
                  </div>

                  <ul className="mt-6 space-y-3.5">
                    {tier.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3 text-sm text-[#333333]">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]"
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-4">
                  <button
                    type="button"
                    onClick={() => onChoosePlan(tier)}
                    className={`flex h-12 w-full items-center justify-center rounded-xl px-5 text-sm font-medium transition-all duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] ${
                      isHighlighted || isSelected
                        ? 'bg-[#111111] text-white hover:-translate-y-0.5 hover:bg-[#222222]'
                        : 'border border-[#EAEAEA] bg-[#FAFAFA] text-[#111111] hover:border-[#111111] hover:bg-white'
                    }`}
                  >
                    {tier.buttonLabel}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>

        <p className="mt-8 text-center text-xs text-[#555555] sm:text-sm">
          *Need a custom .in or .com domain? We help you register it in your own name at actual
          cost (<span className="font-mono tabular-nums">~₹699–₹999/year</span>).
        </p>
      </div>
    </section>
  );
}
