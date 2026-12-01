import { X } from 'lucide-react';
import { useEffect } from 'react';
import { STUDIO_EMAIL } from '../data/auvelloData';

export type LegalDocType = 'privacy' | 'terms' | null;

interface LegalModalProps {
  docType: LegalDocType;
  onClose: () => void;
  onSwitchDoc: (doc: 'privacy' | 'terms') => void;
}

export function LegalModal({ docType, onClose, onSwitchDoc }: LegalModalProps) {
  useEffect(() => {
    if (!docType) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [docType, onClose]);

  if (!docType) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#EAEAEA] px-6 py-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSwitchDoc('privacy')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                docType === 'privacy'
                  ? 'bg-[#111111] text-white'
                  : 'bg-[#FAFAFA] text-[#555555] hover:text-[#111111]'
              }`}
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onSwitchDoc('terms')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                docType === 'terms'
                  ? 'bg-[#111111] text-white'
                  : 'bg-[#FAFAFA] text-[#555555] hover:text-[#111111]'
              }`}
            >
              Terms of Service
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close legal document"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAEAEA] text-[#111111] hover:bg-[#FAFAFA] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 text-sm leading-relaxed text-[#444444]">
          {docType === 'privacy' ? (
            <div className="space-y-4">
              <h2
                id="legal-modal-title"
                className="font-display text-xl font-bold tracking-tight text-[#111111]"
              >
                Privacy Policy
              </h2>
              <p className="text-xs text-[#666666]">
                Last updated: December 2026 · Contact: {STUDIO_EMAIL}
              </p>

              <section className="space-y-2">
                <h3 className="font-display text-sm font-semibold text-[#111111]">
                  1. Information We Collect
                </h3>
                <p>
                  When you request a free homepage concept or book a consultation on Auvello, we
                  collect only the details you voluntarily provide: your name, business name,
                  category/city, email address, WhatsApp number, selected plan, project
                  requirements, and preferred meeting time slot.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-display text-sm font-semibold text-[#111111]">
                  2. How We Use Google Calendar &amp; Gmail Permissions
                </h3>
                <p>
                  If you choose to sign in with Google to check live availability or schedule a
                  consultation directly, Auvello requests permission solely to:
                </p>
                <ul className="list-disc space-y-1 pl-5">
                  <li>Check free/busy consultation slots in your selected time range.</li>
                  <li>
                    Create a Google Calendar consultation event with a Google Meet link after you
                    explicitly review and confirm the booking dialog.
                  </li>
                  <li>
                    Send your project brief email to {STUDIO_EMAIL} only after your explicit
                    confirmation.
                  </li>
                </ul>
                <p>
                  Access tokens are held strictly in active browser memory for your current session,
                  are never written to browser localStorage/sessionStorage, and are cleared
                  immediately when you sign out.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-display text-sm font-semibold text-[#111111]">
                  3. Data Sharing, Retention &amp; Rights
                </h3>
                <p>
                  We do not sell, rent, or trade your personal or business contact details to third
                  parties. Project briefs are used exclusively to prepare your website preview and
                  communicate about your project. In alignment with the Indian Digital Personal Data
                  Protection Act (DPDP), you may request correction or deletion of your inquiry at
                  any time by emailing{' '}
                  <a
                    href={`mailto:${STUDIO_EMAIL}`}
                    className="font-medium text-[#111111] underline underline-offset-2"
                  >
                    {STUDIO_EMAIL}
                  </a>
                  .
                </p>
              </section>
            </div>
          ) : (
            <div className="space-y-4">
              <h2
                id="legal-modal-title"
                className="font-display text-xl font-bold tracking-tight text-[#111111]"
              >
                Terms of Service
              </h2>
              <p className="text-xs text-[#666666]">
                Last updated: December 2026 · Studio Contact: {STUDIO_EMAIL}
              </p>

              <section className="space-y-2">
                <h3 className="font-display text-sm font-semibold text-[#111111]">
                  1. Free Homepage Preview &amp; Scope
                </h3>
                <p>
                  Auvello offers a complimentary homepage concept preview with zero upfront
                  obligation. Full project work begins only after you approve the scope, timeline,
                  and package pricing (Starter Launch ₹2,999, Business Growth ₹5,999, or Pro Store
                  ₹11,999).
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-display text-sm font-semibold text-[#111111]">
                  2. Payment Terms &amp; Custom Domains
                </h3>
                <p>
                  Projects follow a 50% commencement / 50% final delivery milestone structure.
                  Final handover occurs after you review and approve your live staging website.
                  Custom domain registrations (.in / .com) are billed at actual registrar cost in
                  your own business name.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-display text-sm font-semibold text-[#111111]">
                  3. Client Ownership &amp; Content Responsibility
                </h3>
                <p>
                  Upon final settlement, you own 100% of your website codebase, copy, and domain
                  accounts with zero recurring agency lock-in fees. Clients warrant that business
                  logos, photos, and service claims supplied to Auvello are authorized for lawful
                  commercial use.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-display text-sm font-semibold text-[#111111]">
                  4. Consultations &amp; Governing Law
                </h3>
                <p>
                  Scheduled Google Meet consultations are 30 minutes (IST). If you need to
                  reschedule, please write to{' '}
                  <a
                    href={`mailto:${STUDIO_EMAIL}`}
                    className="font-medium text-[#111111] underline underline-offset-2"
                  >
                    {STUDIO_EMAIL}
                  </a>{' '}
                  at least 2 hours beforehand. These terms are governed by the laws of India.
                </p>
              </section>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end border-t border-[#EAEAEA] bg-[#FAFAFA] px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#111111] px-4 py-2 text-xs font-medium text-white hover:bg-[#222222] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
