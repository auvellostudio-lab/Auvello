import { ArrowRight, Clock, MapPin, MessageCircle, Monitor, Smartphone, Star, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { DemoConcept } from '../data/auvelloData';

interface ConceptDemoModalProps {
  concept: DemoConcept | null;
  onClose: () => void;
  onRequestSimilar: (concept: DemoConcept) => void;
}

export function ConceptDemoModal({
  concept,
  onClose,
  onRequestSimilar,
}: ConceptDemoModalProps) {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [selectedServiceIdx, setSelectedServiceIdx] = useState(0);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setSelectedServiceIdx(0);
    setImgError(false);
  }, [concept]);

  useEffect(() => {
    if (!concept) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [concept, onClose]);

  if (!concept) return null;

  const selectedItem = concept.items[selectedServiceIdx] ?? concept.items[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="concept-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAEAEA] bg-white px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-[#555555]">
              <span>Live Concept Preview</span>
              <span aria-hidden="true">·</span>
              <span>{concept.category}</span>
            </div>
            <h3
              id="concept-modal-title"
              className="font-display text-base font-bold tracking-tight text-[#111111] sm:text-lg"
            >
              {concept.name}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-1">
              <button
                type="button"
                onClick={() => setDevice('desktop')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  device === 'desktop'
                    ? 'bg-white text-[#111111] shadow-xs'
                    : 'text-[#555555] hover:text-[#111111]'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setDevice('mobile')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  device === 'mobile'
                    ? 'bg-white text-[#111111] shadow-xs'
                    : 'text-[#555555] hover:text-[#111111]'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Mobile</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview modal"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAEAEA] bg-white text-[#111111] hover:bg-neutral-50 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Simulated Live Website Canvas */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div
            className={`mx-auto overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white shadow-sm transition-all duration-300 ${
              device === 'mobile' ? 'max-w-[380px]' : 'max-w-full'
            }`}
          >
            {/* Simulated Client Header */}
            <div className="flex items-center justify-between border-b border-[#EAEAEA] px-5 py-3.5">
              <span className="font-display text-sm font-bold text-[#111111]">{concept.name}</span>
              <span className="inline-flex items-center gap-1 text-xs text-[#555555]">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                <span>{concept.rating}</span>
              </span>
            </div>

            {/* Simulated Split Hero */}
            <div
              className={`grid grid-cols-1 gap-6 p-5 sm:p-7 ${
                device === 'desktop' ? 'md:grid-cols-12 md:items-center' : ''
              }`}
            >
              <div className={device === 'desktop' ? 'md:col-span-6' : ''}>
                <p className="text-xs font-medium text-[#555555]">{concept.city}</p>
                <h4 className="mt-2 font-display text-xl font-bold tracking-tight text-[#111111] sm:text-2xl">
                  {concept.heroHeadline}
                </h4>
                <p className="mt-2.5 text-sm leading-relaxed text-[#555555]">
                  {concept.heroSubline}
                </p>

                <div className="mt-4 flex flex-col gap-2 text-xs text-[#555555]">
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-[#111111]" aria-hidden="true" />
                    {concept.address}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-[#111111]" aria-hidden="true" />
                    {concept.hours}
                  </span>
                </div>
              </div>

              <div className={device === 'desktop' ? 'md:col-span-6' : ''}>
                <div className="aspect-[4/3] overflow-hidden rounded-xl border border-[#EAEAEA] bg-neutral-100">
                  {!imgError ? (
                    <img
                      src={concept.image}
                      alt={concept.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-[#555555]">
                      {concept.name}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Interactive Menu / Services / Plans Strip */}
            <div className="border-t border-[#EAEAEA] bg-[#FAFAFA] p-5 sm:p-7">
              <p className="text-xs font-medium text-[#555555]">
                Tap an item to preview instant WhatsApp inquiry
              </p>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {concept.items.map((item, idx) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => setSelectedServiceIdx(idx)}
                    className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                      selectedServiceIdx === idx
                        ? 'border-[#111111] bg-white shadow-xs'
                        : 'border-[#EAEAEA] bg-white/70 hover:border-[#D4D4D4]'
                    }`}
                  >
                    <div>
                      <p className="font-display text-sm font-semibold text-[#111111]">
                        {item.name}
                      </p>
                      <p className="mt-1 text-xs text-[#555555]">{item.detail}</p>
                    </div>
                    <p className="mt-3 font-mono text-xs font-semibold tabular-nums text-[#111111]">
                      {item.price}
                    </p>
                  </button>
                ))}
              </div>

              <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-xl border border-[#EAEAEA] bg-white p-4 sm:flex-row sm:items-center">
                <div className="text-xs text-[#555555]">
                  Selected:{' '}
                  <span className="font-semibold text-[#111111]">
                    {selectedItem.name} ({selectedItem.price})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onRequestSimilar(concept)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#111111] px-4 py-2 text-xs font-medium text-white hover:bg-[#222222] cursor-pointer whitespace-nowrap"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{concept.ctaLabel}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Bottom Studio Bar */}
        <div className="flex flex-col items-start justify-between gap-3 border-t border-[#EAEAEA] bg-white px-4 py-3.5 sm:flex-row sm:items-center sm:px-6">
          <p className="text-xs text-[#555555]">
            Want a similar layout customized with your brand, photos, and WhatsApp?
          </p>
          <button
            type="button"
            onClick={() => onRequestSimilar(concept)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#111111] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#222222] cursor-pointer whitespace-nowrap"
          >
            <span>Request Free Preview Like This</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
