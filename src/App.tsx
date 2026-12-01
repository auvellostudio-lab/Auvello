/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useRef, useState } from 'react';
import { ConceptDemoModal } from './components/ConceptDemoModal';
import { ContactSection } from './components/ContactSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { LegalModal, type LegalDocType } from './components/LegalModal';
import { Navbar } from './components/Navbar';
import { PricingSection } from './components/PricingSection';
import { ProblemSection } from './components/ProblemSection';
import { ServicesBento } from './components/ServicesBento';
import { ShowcaseSection } from './components/ShowcaseSection';
import { WhyAndProcessSection } from './components/WhyAndProcessSection';
import type { DemoConcept, PricingTier } from './data/auvelloData';
import { getISTDateString, type TimeSlot } from './lib/slots';

export default function App() {
  const [selectedPlanId, setSelectedPlanId] = useState<PricingTier['id']>('growth');
  const [prefillNote, setPrefillNote] = useState('');
  const [selectedSlotDate, setSelectedSlotDate] = useState<string>(() => getISTDateString(0));
  const [selectedSlotStartIso, setSelectedSlotStartIso] = useState<string | null>(null);
  const [activeConcept, setActiveConcept] = useState<DemoConcept | null>(null);
  const [legalDoc, setLegalDoc] = useState<LegalDocType>(null);
  const contactInputRef = useRef<HTMLInputElement | null>(null);

  const scrollToContactAndFocus = () => {
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      contactInputRef.current?.focus({ preventScroll: true });
    }, 450);
  };

  const handleChoosePlan = (tier: PricingTier) => {
    setSelectedPlanId(tier.id);
    scrollToContactAndFocus();
  };

  const handleSelectService = (serviceTitle: string) => {
    setPrefillNote(serviceTitle);
    scrollToContactAndFocus();
  };

  const handleSelectHomeSlot = (dateStr: string, slot: TimeSlot) => {
    setSelectedSlotDate(dateStr);
    setSelectedSlotStartIso(slot.startIso);
    scrollToContactAndFocus();
  };

  const handleRequestSimilarFromConcept = (concept: DemoConcept) => {
    setActiveConcept(null);
    setPrefillNote(`Like ${concept.name} (${concept.category})`);
    setSelectedPlanId('growth');
    scrollToContactAndFocus();
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111]">
      <Navbar onBookDemo={scrollToContactAndFocus} />

      <main>
        <HeroSection
          onRequestPreview={scrollToContactAndFocus}
          selectedDate={selectedSlotDate}
          selectedSlotStartIso={selectedSlotStartIso}
          onSelectHomeSlot={handleSelectHomeSlot}
        />
        <ProblemSection />
        <ServicesBento onSelectService={handleSelectService} />
        <ShowcaseSection onOpenConcept={setActiveConcept} />
        <PricingSection selectedPlanId={selectedPlanId} onChoosePlan={handleChoosePlan} />
        <WhyAndProcessSection />
        <FaqSection />
        <ContactSection
          selectedPlanId={selectedPlanId}
          prefillNote={prefillNote}
          externalDate={selectedSlotDate}
          externalSlotStartIso={selectedSlotStartIso}
          onSlotSync={(dateStr, startIso) => {
            setSelectedSlotDate(dateStr);
            setSelectedSlotStartIso(startIso);
          }}
          inputRef={contactInputRef}
          onOpenLegal={setLegalDoc}
        />
      </main>

      <Footer onOpenLegal={setLegalDoc} />

      <ConceptDemoModal
        concept={activeConcept}
        onClose={() => setActiveConcept(null)}
        onRequestSimilar={handleRequestSimilarFromConcept}
      />

      <LegalModal
        docType={legalDoc}
        onClose={() => setLegalDoc(null)}
        onSwitchDoc={(doc) => setLegalDoc(doc)}
      />
    </div>
  );
}
