import { buildWhatsAppUrl, STUDIO_EMAIL } from '../data/auvelloData';
import type { LegalDocType } from './LegalModal';

interface FooterProps {
  onOpenLegal: (doc: Exclude<LegalDocType, null>) => void;
}

export function Footer({ onOpenLegal }: FooterProps) {
  return (
    <footer className="border-t border-[#EAEAEA] bg-white py-10 sm:py-12">
      <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-[#111111]"
          >
            auvello.
          </a>
          <p className="mt-1 text-sm text-[#555555]">
            Minimalist websites for ambitious local brands.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-sm text-[#555555]">
          <a href="#work" className="transition-colors hover:text-[#111111]">
            Work
          </a>
          <a href="#pricing" className="transition-colors hover:text-[#111111]">
            Pricing
          </a>
          <a
            href={buildWhatsAppUrl("Hi Auvello! I'd like to discuss a website for my business.")}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[#111111]"
          >
            WhatsApp
          </a>
          <a
            href={`mailto:${STUDIO_EMAIL}`}
            className="transition-colors hover:text-[#111111]"
          >
            {STUDIO_EMAIL}
          </a>
          <button
            type="button"
            onClick={() => onOpenLegal('privacy')}
            className="transition-colors hover:text-[#111111] cursor-pointer"
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => onOpenLegal('terms')}
            className="transition-colors hover:text-[#111111] cursor-pointer"
          >
            Terms
          </button>
          <span className="text-xs text-[#777777]">© 2026 Auvello. Crafted in India.</span>
        </div>
      </div>
    </footer>
  );
}
