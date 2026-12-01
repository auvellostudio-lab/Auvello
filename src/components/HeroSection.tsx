import {
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  MessageCircle,
  Monitor,
  Phone,
  Smartphone,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { HERO_PREVIEW_IMAGE } from '../data/auvelloData';
import { getInMemoryAccessToken } from '../lib/googleAuth';
import {
  fetchAvailabilitySlots,
  formatDateHeading,
  getISTDateString,
  type TimeSlot,
} from '../lib/slots';

interface HeroSectionProps {
  onRequestPreview: () => void;
  selectedDate: string;
  selectedSlotStartIso: string | null;
  onSelectHomeSlot: (dateStr: string, slot: TimeSlot) => void;
}

const PREVIEW_TABS = [
  {
    id: 'rituals',
    label: 'Skin & Wellness',
    title: 'Botanical Glow Facial',
    duration: '60 mins · Cold-pressed botanicals',
    price: '₹2,400',
  },
  {
    id: 'hair',
    label: 'Hair Therapy',
    title: 'Ayurvedic Scalp Ritual',
    duration: '45 mins · Steam & marma therapy',
    price: '₹1,850',
  },
  {
    id: 'consult',
    label: 'Consultation',
    title: '1-on-1 Skin Analysis',
    duration: '20 mins · Personalized care plan',
    price: 'Complimentary',
  },
];

export function HeroSection({
  onRequestPreview,
  selectedDate,
  selectedSlotStartIso,
  onSelectHomeSlot,
}: HeroSectionProps) {
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>('desktop');
  const [activeTabId, setActiveTabId] = useState<string>('rituals');
  const [imgError, setImgError] = useState(false);

  const dateOptions = useMemo(
    () => Array.from({ length: 5 }, (_, i) => getISTDateString(i)),
    [],
  );
  const [heroDate, setHeroDate] = useState<string>(selectedDate);
  const [heroSlots, setHeroSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotSource, setSlotSource] = useState<'google-calendar' | 'studio-schedule'>(
    'studio-schedule',
  );

  useEffect(() => {
    setHeroDate(selectedDate);
  }, [selectedDate]);

  useEffect(() => {
    let cancelled = false;
    setLoadingSlots(true);
    fetchAvailabilitySlots(heroDate, getInMemoryAccessToken())
      .then((res) => {
        if (cancelled) return;
        setHeroSlots(res.slots);
        setSlotSource(res.source);
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });
    return () => {
      cancelled = true;
    };
  }, [heroDate]);

  const activeService = PREVIEW_TABS.find((t) => t.id === activeTabId) ?? PREVIEW_TABS[0];
  const openCount = heroSlots.filter((s) => s.available).length;

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-[#EAEAEA] bg-[#FAFAFA] pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24"
    >
      {/* Subtle architectural floating dot canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#D9D9D9_1px,transparent_1px)] [background-size:24px_24px] opacity-60 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_35%,#000_40%,transparent_100%)]"
      />

      <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Core Proposition */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            {/* Top Status & Delivery Badge */}
            <div className="mb-6 inline-flex flex-wrap items-center gap-2.5 rounded-full border border-[#EAEAEA] bg-white/95 px-3.5 py-1.5 text-xs font-medium text-[#111111] shadow-[0_2px_10px_rgba(0,0,0,0.03)] backdrop-blur-xs">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#10B981]" aria-hidden="true" />
                <span>Accepting New Projects</span>
              </span>
              <span className="text-[#CCCCCC]" aria-hidden="true">
                ·
              </span>
              <span className="text-[#555555]">
                Built for Growing Indian Businesses • 3-Day Delivery
              </span>
            </div>

            <h1
              className="font-display font-bold tracking-[-0.035em] text-[#111111] text-balance"
              style={{ fontSize: 'clamp(2.25rem, 4.1vw, 3.65rem)', lineHeight: 1.07 }}
            >
              Your Business Deserves More Than Just a WhatsApp Link.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#555555] sm:text-lg">
              Auvello builds fast, premium, mobile-first websites for clinics, salons, cafes, and
              local brands—at prices that pay for themselves with just one new customer.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={onRequestPreview}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#111111] px-6 text-sm font-medium text-white shadow-[0_12px_28px_-8px_rgba(17,17,17,0.38)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#222222] active:translate-y-0 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
              >
                <span>Get a Free Homepage Preview</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <a
                href="#pricing"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-[#EAEAEA] bg-white px-6 text-sm font-medium text-[#111111] shadow-[0_4px_14px_rgba(0,0,0,0.03)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#D4D4D4] hover:bg-neutral-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
              >
                See Simple Pricing
              </a>
            </div>

            {/* Trust Micro-Line */}
            <p className="mt-5 text-xs font-medium text-[#555555] sm:text-[13px]">
              No tech jargon <span className="mx-1.5 text-[#CCCCCC]">•</span> Pay only after you see
              your design <span className="mx-1.5 text-[#CCCCCC]">•</span> 100% mobile-ready
            </p>
          </motion.div>

          {/* Right Column: Multi-Plane Floating Browser Frame Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="relative lg:col-span-6 lg:py-4"
          >
            {/* Top-Right Floating Delivery Card */}
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              className="mb-3 hidden sm:inline-flex sm:absolute sm:-top-3 sm:right-4 z-10 items-center gap-2.5 rounded-xl border border-[#EAEAEA] bg-white/95 px-3.5 py-2 shadow-[0_14px_30px_-10px_rgba(17,17,17,0.12)] backdrop-blur-md"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#111111] text-white">
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-display text-xs font-bold text-[#111111]">48–72 Hr Delivery</p>
                <p className="text-[11px] text-[#555555]">Mobile-first · 1-Tap WhatsApp</p>
              </div>
            </motion.div>

            {/* Outer Floating Browser Mockup Card */}
            <div className="rounded-2xl border border-[#EAEAEA] bg-white p-3 shadow-[0_32px_70px_-18px_rgba(17,17,17,0.12)] sm:p-4">
              {/* Browser Top Chrome */}
              <div className="flex items-center justify-between gap-3 border-b border-[#EAEAEA] pb-3">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E5E5E5]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E5E5E5]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E5E5E5]" />
                </div>

                <div className="flex min-w-0 flex-1 items-center justify-center">
                  <div className="truncate rounded-md bg-[#FAFAFA] px-3 py-1 font-mono text-[11px] text-[#555555] border border-[#EAEAEA]">
                    kayastudio.in
                  </div>
                </div>

                {/* Interactive Viewport Switcher */}
                <div
                  className="flex items-center gap-1 rounded-lg bg-[#FAFAFA] p-0.5 border border-[#EAEAEA]"
                  role="group"
                  aria-label="Preview viewport mode"
                >
                  <button
                    type="button"
                    onClick={() => setViewportMode('desktop')}
                    aria-label="Desktop preview"
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer ${
                      viewportMode === 'desktop'
                        ? 'bg-white text-[#111111] shadow-xs'
                        : 'text-[#777777] hover:text-[#111111]'
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewportMode('mobile')}
                    aria-label="Mobile preview"
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer ${
                      viewportMode === 'mobile'
                        ? 'bg-white text-[#111111] shadow-xs'
                        : 'text-[#777777] hover:text-[#111111]'
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Simulated Local Business Website Viewport */}
              <div className="mt-3 flex justify-center">
                <div
                  className={`w-full overflow-hidden rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] transition-all duration-300 ${
                    viewportMode === 'mobile' ? 'max-w-[320px]' : 'max-w-full'
                  }`}
                >
                  {/* Simulated Site Header */}
                  <div className="flex items-center justify-between border-b border-[#EAEAEA] bg-white px-4 py-2.5">
                    <span className="font-display text-xs font-bold tracking-tight text-[#111111]">
                      Kaya Studio · Bandra
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#555555]">
                      <MapPin className="h-3 w-3" aria-hidden="true" />
                      Mumbai
                    </span>
                  </div>

                  {/* Hero Photography Inside Mockup */}
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-neutral-100">
                    {!imgError ? (
                      <img
                        src={HERO_PREVIEW_IMAGE}
                        alt="Minimalist luxury wellness and skincare studio interior"
                        referrerPolicy="no-referrer"
                        onError={() => setImgError(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200 text-xs font-medium text-[#555555]">
                        Kaya Wellness Studio · Mumbai
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-medium text-white/80">
                          4.9 Google Rating · Open until 8 PM
                        </p>
                        <p className="font-display text-sm font-semibold text-white sm:text-base">
                          Holistic Skin &amp; Scalp Sanctuary
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Service Selector inside Mockup */}
                  <div className="bg-white p-3.5 sm:p-4">
                    <div className="flex flex-wrap items-center gap-1.5 border-b border-[#EAEAEA] pb-3">
                      {PREVIEW_TABS.map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTabId(tab.id)}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            activeTabId === tab.id
                              ? 'bg-[#111111] text-white'
                              : 'bg-[#FAFAFA] text-[#555555] hover:text-[#111111]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-semibold text-[#111111]">
                          {activeService.title}
                        </p>
                        <p className="truncate text-xs text-[#555555]">{activeService.duration}</p>
                      </div>
                      <span className="font-mono text-sm font-semibold tabular-nums text-[#111111] shrink-0">
                        {activeService.price}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={onRequestPreview}
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#111111] px-3 text-xs font-medium text-white transition-colors hover:bg-[#222222] cursor-pointer"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>WhatsApp Book</span>
                      </button>
                      <button
                        type="button"
                        onClick={onRequestPreview}
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] px-3 text-xs font-medium text-[#111111] transition-colors hover:bg-neutral-100 cursor-pointer"
                      >
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>1-Tap Call</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom-Left Floating Result Metric Badge */}
            <motion.div
              animate={{ y: [0, 4, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="mt-4 sm:mt-0 sm:absolute sm:-bottom-4 sm:-left-5 z-10 rounded-xl border border-[#EAEAEA] bg-white/95 px-4 py-3 shadow-[0_18px_40px_-10px_rgba(17,17,17,0.16)] backdrop-blur-md"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#10B981]/10 text-[#059669]">
                  <TrendingUp className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold tracking-tight tabular-nums text-[#111111]">
                    +42% More Calls &amp; WhatsApp Leads
                  </p>
                  <p className="text-[11px] text-[#555555]">Avg. 60-day lift after launch</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Full-Width Floating Slot-by-Slot Homescreen Scheduler Strip */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12 rounded-2xl border border-[#EAEAEA] bg-white/95 p-5 shadow-[0_20px_50px_-18px_rgba(17,17,17,0.09)] backdrop-blur-md sm:p-6"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-[#EAEAEA] pb-4 lg:flex-row lg:items-center">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#555555]">
                <Calendar className="h-3.5 w-3.5 text-[#111111]" aria-hidden="true" />
                <span>Slot-by-Slot Free Consultation Schedule</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#059669] font-semibold">
                  {slotSource === 'google-calendar' ? 'Google Calendar Synced' : '30-Min Google Meet'}
                </span>
              </div>
              <h2 className="mt-1 font-display text-base font-bold tracking-tight text-[#111111] sm:text-lg">
                Pick a free slot today or this week to preview your business website live
              </h2>
            </div>

            {/* Day Selector Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
              {dateOptions.map((dateStr, idx) => (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => setHeroDate(dateStr)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                    heroDate === dateStr
                      ? 'bg-[#111111] text-white shadow-xs'
                      : 'border border-[#EAEAEA] bg-[#FAFAFA] text-[#555555] hover:border-[#D4D4D4] hover:text-[#111111]'
                  }`}
                >
                  {idx === 0 ? `Today · ${formatDateHeading(dateStr)}` : formatDateHeading(dateStr)}
                </button>
              ))}
            </div>
          </div>

          {/* Slot-by-Slot Grid */}
          <div className="mt-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#555555]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#111111]" aria-hidden="true" />
                <span>
                  {loadingSlots
                    ? 'Checking available slots...'
                    : `${openCount} free slots available on ${formatDateHeading(heroDate)} (IST)`}
                </span>
              </span>
              <span className="text-[11px] text-[#777777]">
                Click any available time slot to lock it in &amp; book
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9">
              {heroSlots.map((slot) => {
                const isSelected =
                  selectedDate === heroDate && selectedSlotStartIso === slot.startIso;

                return (
                  <button
                    key={slot.startIso}
                    type="button"
                    disabled={!slot.available}
                    onClick={() => onSelectHomeSlot(heroDate, slot)}
                    className={`group flex flex-col items-center justify-center rounded-xl border px-2.5 py-2.5 text-center transition-all duration-150 ${
                      !slot.available
                        ? 'cursor-not-allowed border-[#F0F0F0] bg-[#FAFAFA] text-[#B5B5B5] line-through'
                        : isSelected
                          ? 'border-[#111111] bg-[#111111] text-white shadow-[0_10px_24px_-8px_rgba(17,17,17,0.35)] cursor-pointer'
                          : 'border-[#EAEAEA] bg-white text-[#111111] hover:-translate-y-0.5 hover:border-[#111111] hover:shadow-[0_8px_18px_-8px_rgba(17,17,17,0.14)] cursor-pointer'
                    }`}
                  >
                    <span className="font-mono text-xs font-semibold tabular-nums whitespace-nowrap">
                      {slot.timeLabel.replace(' IST', '')}
                    </span>
                    <span
                      className={`mt-0.5 text-[10px] font-medium ${
                        !slot.available
                          ? 'text-[#C0C0C0] no-underline'
                          : isSelected
                            ? 'text-emerald-300'
                            : 'text-[#059669]'
                      }`}
                    >
                      {!slot.available ? 'Busy' : isSelected ? 'Selected' : 'Free · Book'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
