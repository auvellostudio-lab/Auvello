import type { User } from 'firebase/auth';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  LogOut,
  Mail,
  MessageCircle,
  RefreshCw,
  Video,
} from 'lucide-react';
import { type FormEvent, type RefObject, useCallback, useEffect, useMemo, useState } from 'react';
import {
  buildWhatsAppUrl,
  PRICING_TIERS,
  type PricingTier,
  STUDIO_EMAIL,
} from '../data/auvelloData';
import {
  getInMemoryAccessToken,
  initGoogleAuth,
  signInWithGoogleWorkspace,
  signOutGoogleWorkspace,
} from '../lib/googleAuth';
import {
  fetchAvailabilitySlots,
  formatDateHeading,
  getISTDateString,
  type TimeSlot,
} from '../lib/slots';
import { GoogleSignInButton } from './GoogleSignInButton';
import type { LegalDocType } from './LegalModal';

interface ContactSectionProps {
  selectedPlanId: PricingTier['id'];
  prefillNote: string;
  externalDate: string;
  externalSlotStartIso: string | null;
  onSlotSync: (dateStr: string, startIso: string | null) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  onOpenLegal: (doc: Exclude<LegalDocType, null>) => void;
}

interface StudioInquiryItem {
  id: string;
  createdAt: string;
  businessName: string;
  clientName: string;
  clientEmail: string;
  whatsappNumber: string;
  categoryCity: string;
  planName: string;
  requirements: string;
  date: string;
  timeLabel: string;
  startIso: string;
  endIso: string;
  meetLink?: string;
  status: 'scheduled' | 'pending-invite';
}

export function ContactSection({
  selectedPlanId,
  prefillNote,
  externalDate,
  externalSlotStartIso,
  onSlotSync,
  inputRef,
  onOpenLegal,
}: ContactSectionProps) {
  const [businessName, setBusinessName] = useState('');
  const [clientName, setClientName] = useState('');
  const [categoryCity, setCategoryCity] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [requirements, setRequirements] = useState('');
  const [planId, setPlanId] = useState<PricingTier['id']>(selectedPlanId);
  const [acceptedLegal, setAcceptedLegal] = useState(false);

  const dateOptions = useMemo(
    () => Array.from({ length: 7 }, (_, i) => getISTDateString(i)),
    [],
  );
  const [selectedDate, setSelectedDate] = useState<string>(externalDate);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [availabilitySource, setAvailabilitySource] = useState<'google-calendar' | 'studio-schedule'>('studio-schedule');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);

  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(() => getInMemoryAccessToken());
  const [authBusy, setAuthBusy] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [pendingConfirm, setPendingConfirm] = useState<{
    mode: 'workspace' | 'studio-push';
    inquiry?: StudioInquiryItem;
  } | null>(null);

  const [confirmationResult, setConfirmationResult] = useState<{
    mode: 'workspace' | 'inquiry';
    businessName: string;
    date: string;
    timeLabel: string;
    meetLink?: string;
    htmlLink?: string;
    gmailSent?: boolean;
  } | null>(null);

  const [studioInquiries, setStudioInquiries] = useState<StudioInquiryItem[]>([]);
  const [loadingStudioLeads, setLoadingStudioLeads] = useState(false);

  useEffect(() => {
    setPlanId(selectedPlanId);
  }, [selectedPlanId]);

  useEffect(() => {
    if (prefillNote) {
      setCategoryCity(prefillNote);
    }
  }, [prefillNote]);

  useEffect(() => {
    const unsubscribe = initGoogleAuth(
      (user, token) => {
        setGoogleUser(user);
        setAccessToken(token);
      },
      () => {
        setGoogleUser(null);
        setAccessToken(null);
        setStudioInquiries([]);
      },
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    setSelectedDate(externalDate);
  }, [externalDate]);

  useEffect(() => {
    if (!externalSlotStartIso || slots.length === 0) return;
    const match = slots.find((s) => s.startIso === externalSlotStartIso && s.available);
    if (match) {
      setSelectedSlot(match);
    }
  }, [externalSlotStartIso, slots]);

  const loadAvailability = useCallback(
    async (dateStr: string, tokenOverride?: string | null) => {
      setLoadingSlots(true);
      try {
        const activeToken = tokenOverride !== undefined ? tokenOverride : accessToken;
        const data = await fetchAvailabilitySlots(dateStr, activeToken);
        setSlots(data.slots);
        setAvailabilitySource(data.source);
        setSelectedSlot((prev) => {
          const preferredIso = externalSlotStartIso ?? prev?.startIso ?? null;
          const stillAvailable = preferredIso
            ? data.slots.find((s) => s.startIso === preferredIso && s.available)
            : null;
          return stillAvailable ?? data.slots.find((s) => s.available) ?? null;
        });
      } finally {
        setLoadingSlots(false);
      }
    },
    [accessToken, externalSlotStartIso],
  );

  useEffect(() => {
    loadAvailability(selectedDate);
  }, [selectedDate, loadAvailability]);

  const isStudioOwner = googleUser?.email?.toLowerCase() === STUDIO_EMAIL;

  const loadStudioInquiries = useCallback(async (token: string) => {
    setLoadingStudioLeads(true);
    try {
      const res = await fetch('/api/studio/inquiries', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as { inquiries: StudioInquiryItem[] };
        setStudioInquiries(data.inquiries);
      }
    } finally {
      setLoadingStudioLeads(false);
    }
  }, []);

  useEffect(() => {
    if (isStudioOwner && accessToken) {
      loadStudioInquiries(accessToken);
    }
  }, [isStudioOwner, accessToken, loadStudioInquiries]);

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    setAuthBusy(true);
    try {
      const result = await signInWithGoogleWorkspace();
      if (result) {
        setGoogleUser(result.user);
        setAccessToken(result.accessToken);
        if (result.user.email && !clientEmail) {
          setClientEmail(result.user.email);
        }
        if (result.user.displayName && !clientName) {
          setClientName(result.user.displayName);
        }
        await loadAvailability(selectedDate, result.accessToken);
      }
    } catch {
      setErrorMsg('Google sign-in was cancelled or blocked. You can still submit your brief below.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleLogout = async () => {
    await signOutGoogleWorkspace();
    setGoogleUser(null);
    setAccessToken(null);
    setStudioInquiries([]);
  };

  const selectedPlan = PRICING_TIERS.find((p) => p.id === planId) ?? PRICING_TIERS[1];

  const validateBrief = (): boolean => {
    if (businessName.trim().length < 2) {
      setErrorMsg('Please enter your business name.');
      return false;
    }

    const trimmedEmail = clientEmail.trim();
    const digits = whatsappNumber.replace(/\D/g, '');
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
    const phoneOk = digits.length >= 10 && digits.length <= 13;

    if (accessToken && !emailOk) {
      setErrorMsg('Please enter a valid email address for your Google Meet calendar invite.');
      return false;
    }

    if (!emailOk && !phoneOk) {
      setErrorMsg('Please enter a valid email address or 10-digit WhatsApp number.');
      return false;
    }

    if (!selectedSlot) {
      setErrorMsg('Please pick a free consultation time slot.');
      return false;
    }

    if (!acceptedLegal) {
      setErrorMsg('Please accept the Privacy Policy and Terms of Service to continue.');
      return false;
    }

    return true;
  };

  const handleFormSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');
    if (!validateBrief() || !selectedSlot) return;

    if (accessToken) {
      // Mandatory user confirmation dialog before creating a Google Calendar event & sending Gmail
      setPendingConfirm({ mode: 'workspace' });
      return;
    }

    // Without Google sign-in: record inquiry cleanly on server + give 1-click Gmail/WhatsApp send
    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: businessName.trim(),
          clientName: clientName.trim(),
          clientEmail: clientEmail.trim(),
          whatsappNumber: whatsappNumber.trim(),
          categoryCity: categoryCity.trim(),
          planName: `${selectedPlan.name} (${selectedPlan.price})`,
          requirements: requirements.trim(),
          date: selectedDate,
          timeLabel: selectedSlot.timeLabel,
          startIso: selectedSlot.startIso,
          endIso: selectedSlot.endIso,
          acceptedLegal: true,
        }),
      });

      if (res.status === 404 || res.status === 405) {
        // Static hosting fallback: still allow immediate WhatsApp & Email dispatch
        setConfirmationResult({
          mode: 'inquiry',
          businessName: businessName.trim(),
          date: selectedDate,
          timeLabel: selectedSlot.timeLabel,
        });
        return;
      }

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not reserve that slot. Please try another.');
        await loadAvailability(selectedDate);
        return;
      }

      setConfirmationResult({
        mode: 'inquiry',
        businessName: businessName.trim(),
        date: selectedDate,
        timeLabel: selectedSlot.timeLabel,
      });
      await loadAvailability(selectedDate);
    } catch {
      // Static-host fallback: proceed cleanly to 1-click Email/WhatsApp confirmation
      setConfirmationResult({
        mode: 'inquiry',
        businessName: businessName.trim(),
        date: selectedDate,
        timeLabel: selectedSlot.timeLabel,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const executeConfirmedWorkspaceBooking = async () => {
    if (!accessToken || !pendingConfirm) return;
    setSubmitting(true);
    setErrorMsg('');

    try {
      const target =
        pendingConfirm.mode === 'studio-push' && pendingConfirm.inquiry
          ? {
              businessName: pendingConfirm.inquiry.businessName,
              clientName: pendingConfirm.inquiry.clientName,
              clientEmail: pendingConfirm.inquiry.clientEmail,
              whatsappNumber: pendingConfirm.inquiry.whatsappNumber,
              categoryCity: pendingConfirm.inquiry.categoryCity,
              planName: pendingConfirm.inquiry.planName,
              requirements: pendingConfirm.inquiry.requirements,
              date: pendingConfirm.inquiry.date,
              timeLabel: pendingConfirm.inquiry.timeLabel,
              startIso: pendingConfirm.inquiry.startIso,
              endIso: pendingConfirm.inquiry.endIso,
              inquiryId: pendingConfirm.inquiry.id,
            }
          : {
              businessName: businessName.trim(),
              clientName: clientName.trim(),
              clientEmail: clientEmail.trim(),
              whatsappNumber: whatsappNumber.trim(),
              categoryCity: categoryCity.trim(),
              planName: `${selectedPlan.name} (${selectedPlan.price})`,
              requirements: requirements.trim(),
              date: selectedDate,
              timeLabel: selectedSlot?.timeLabel ?? '',
              startIso: selectedSlot?.startIso ?? '',
              endIso: selectedSlot?.endIso ?? '',
              inquiryId: undefined,
            };

      const bookRes = await fetch('/api/calendar/book', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...target,
          acceptedLegal: true,
        }),
      });

      const bookData = (await bookRes.json()) as {
        error?: string;
        eventId?: string;
        htmlLink?: string;
        meetLink?: string;
      };

      if (!bookRes.ok) {
        setErrorMsg(bookData.error || 'Could not schedule the calendar meeting.');
        setPendingConfirm(null);
        return;
      }

      // Send formatted brief email via Gmail API to auvello.studio@gmail.com
      const gmailRes = await fetch('/api/gmail/send', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...target,
          meetLink: bookData.meetLink ?? '',
          acceptedLegal: true,
        }),
      });

      if (target.inquiryId) {
        await fetch(`/api/studio/inquiries/${encodeURIComponent(target.inquiryId)}`, {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            meetLink: bookData.meetLink ?? '',
            calendarEventId: bookData.eventId ?? '',
          }),
        });
        await loadStudioInquiries(accessToken);
      }

      setPendingConfirm(null);
      setConfirmationResult({
        mode: 'workspace',
        businessName: target.businessName,
        date: target.date,
        timeLabel: target.timeLabel,
        meetLink: bookData.meetLink,
        htmlLink: bookData.htmlLink,
        gmailSent: gmailRes.ok,
      });
      await loadAvailability(selectedDate, accessToken);
    } catch {
      setErrorMsg('Failed to complete Google Calendar & Gmail booking.');
      setPendingConfirm(null);
    } finally {
      setSubmitting(false);
    }
  };

  const directBriefSummary = [
    `Business: ${businessName.trim() || 'Not specified'}`,
    `Client: ${clientName.trim() || 'Not specified'}`,
    `Category & City: ${categoryCity.trim() || 'Not specified'}`,
    `Plan: ${selectedPlan.name} (${selectedPlan.price})`,
    `Meeting Time: ${selectedDate}${selectedSlot ? ` at ${selectedSlot.timeLabel}` : ''}`,
    `WhatsApp: ${whatsappNumber.trim() || 'Not specified'}`,
    `Email: ${clientEmail.trim() || 'Not specified'}`,
    `What I want: ${requirements.trim() || 'Free homepage preview & website consultation'}`,
  ].join('\n');

  const directWhatsappMessage = businessName.trim()
    ? `Hi Auvello!\n${directBriefSummary}`
    : `Hi Auvello! I'd like to see a free homepage concept and book a meeting (${selectedPlan.name}).`;

  const directMailtoHref = `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(
    `Website Project Brief — ${businessName.trim() || 'New Client'} (${selectedPlan.name})`,
  )}&body=${encodeURIComponent(directBriefSummary)}`;

  return (
    <section id="contact" className="bg-[#FAFAFA] py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#111111] p-6 text-white shadow-[0_24px_60px_-20px_rgba(17,17,17,0.4)] sm:p-10 lg:p-14">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            {/* Left Copy & Direct WhatsApp / Gmail CTAs */}
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-neutral-300">
                <span className="h-2 w-2 rounded-full bg-[#10B981]" aria-hidden="true" />
                <span>Free 24-Hour Homepage Concept</span>
              </div>

              <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-white text-balance sm:text-4xl">
                Want to see how your business website will look—for free?
              </h2>

              <p className="mt-4 text-base leading-relaxed text-neutral-300">
                Tell us what your business needs and pick a free time slot on our calendar. We
                review every request at{' '}
                <a
                  href={`mailto:${STUDIO_EMAIL}`}
                  className="font-medium text-white underline decoration-neutral-600 underline-offset-4 hover:decoration-white"
                >
                  {STUDIO_EMAIL}
                </a>{' '}
                and meet on Google Meet.
              </p>

              <div className="mt-8 flex flex-col items-start gap-3.5">
                <a
                  href={buildWhatsAppUrl(directWhatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-2.5 rounded-xl bg-white px-6 text-sm font-semibold text-[#111111] transition-all duration-150 hover:-translate-y-0.5 hover:bg-neutral-100 whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Chat on WhatsApp Now</span>
                </a>

                <a
                  href={directMailtoHref}
                  className="inline-flex items-center gap-2 text-sm font-medium text-neutral-300 underline decoration-neutral-600 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Or email {STUDIO_EMAIL}</span>
                </a>
              </div>

              {/* Google Workspace Connection Box */}
              <div className="mt-8 rounded-2xl border border-white/12 bg-white/[0.04] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-white">
                      Google Calendar &amp; Gmail Sync
                    </p>
                    <p className="mt-0.5 text-[11px] text-neutral-400">
                      {googleUser
                        ? `Connected as ${googleUser.email}`
                        : 'Connect Google to view live free slots & get an instant Meet invite.'}
                    </p>
                  </div>

                  {googleUser ? (
                    <button
                      type="button"
                      onClick={handleGoogleLogout}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-white/10 cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Sign out</span>
                    </button>
                  ) : (
                    <GoogleSignInButton onClick={handleGoogleLogin} disabled={authBusy} />
                  )}
                </div>
              </div>
            </div>

            {/* Right Interactive Client Brief + Free Time Slot Booking Form */}
            <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-5 sm:p-7 lg:col-span-7">
              {confirmationResult ? (
                <div className="py-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#10B981]/15 text-[#34D399]">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  </div>

                  <h3 className="mt-4 font-display text-xl font-semibold text-white">
                    {confirmationResult.mode === 'workspace'
                      ? `Google Meet scheduled for ${confirmationResult.businessName}`
                      : `Project brief & slot reserved for ${confirmationResult.businessName}`}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-neutral-300">
                    Slot:{' '}
                    <span className="font-medium text-white">
                      {formatDateHeading(confirmationResult.date)} · {confirmationResult.timeLabel}
                    </span>
                    {confirmationResult.gmailSent && (
                      <>
                        {' '}
                        · Your project details were emailed to{' '}
                        <span className="font-medium text-white">{STUDIO_EMAIL}</span>.
                      </>
                    )}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    {confirmationResult.meetLink && (
                      <a
                        href={confirmationResult.meetLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-xs font-semibold text-[#111111] hover:bg-neutral-100"
                      >
                        <Video className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Open Google Meet</span>
                      </a>
                    )}

                    {confirmationResult.htmlLink && (
                      <a
                        href={confirmationResult.htmlLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/20 px-4 text-xs font-medium text-white hover:bg-white/10"
                      >
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View Calendar Event</span>
                      </a>
                    )}

                    {confirmationResult.mode === 'inquiry' && (
                      <a
                        href={directMailtoHref}
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-xs font-semibold text-[#111111] hover:bg-neutral-100"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Send Copy to {STUDIO_EMAIL}</span>
                      </a>
                    )}

                    <a
                      href={buildWhatsAppUrl(directWhatsappMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/20 px-4 text-xs font-medium text-white hover:bg-white/10"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Confirm on WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        setConfirmationResult(null);
                        setBusinessName('');
                        setRequirements('');
                      }}
                      className="inline-flex h-10 items-center rounded-xl border border-white/15 px-4 text-xs font-medium text-neutral-300 hover:bg-white/10 cursor-pointer"
                    >
                      New Request
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display text-base font-semibold text-white">
                        Book a Free Consultation &amp; Website Preview
                      </h3>
                      <p className="mt-0.5 text-xs text-neutral-400">
                        Tell us what you want and choose an open 30-minute time slot (IST).
                      </p>
                    </div>
                  </div>

                  {/* Business & Client Info */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="business-name"
                        className="mb-1 block text-xs font-medium text-neutral-300"
                      >
                        Business Name *
                      </label>
                      <input
                        ref={inputRef}
                        id="business-name"
                        type="text"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="e.g. Glow Dental Clinic"
                        className="h-10 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="client-name"
                        className="mb-1 block text-xs font-medium text-neutral-300"
                      >
                        Your Name
                      </label>
                      <input
                        id="client-name"
                        type="text"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="e.g. Aarav Mehta"
                        className="h-10 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="client-email"
                        className="mb-1 block text-xs font-medium text-neutral-300"
                      >
                        Email (for Google Meet invite) *
                      </label>
                      <input
                        id="client-email"
                        type="email"
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        placeholder="you@business.com"
                        className="h-10 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="whatsapp-number"
                        className="mb-1 block text-xs font-medium text-neutral-300"
                      >
                        WhatsApp Number
                      </label>
                      <input
                        id="whatsapp-number"
                        type="tel"
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        placeholder="e.g. +91 98204 11890"
                        className="h-10 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="business-category"
                        className="mb-1 block text-xs font-medium text-neutral-300"
                      >
                        Category &amp; City
                      </label>
                      <input
                        id="business-category"
                        type="text"
                        value={categoryCity}
                        onChange={(e) => setCategoryCity(e.target.value)}
                        placeholder="e.g. Salon in Pune"
                        className="h-10 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="plan-select"
                        className="mb-1 block text-xs font-medium text-neutral-300"
                      >
                        Selected Plan
                      </label>
                      <select
                        id="plan-select"
                        value={planId}
                        onChange={(e) => setPlanId(e.target.value as PricingTier['id'])}
                        className="h-10 w-full rounded-xl border border-white/15 bg-[#1A1A1A] px-3 text-sm text-white focus:border-white focus:outline-none"
                      >
                        {PRICING_TIERS.map((tier) => (
                          <option key={tier.id} value={tier.id}>
                            {tier.name} ({tier.price})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* What the client wants */}
                  <div>
                    <label
                      htmlFor="client-requirements"
                      className="mb-1 block text-xs font-medium text-neutral-300"
                    >
                      What do you want on your website?
                    </label>
                    <textarea
                      id="client-requirements"
                      rows={2}
                      value={requirements}
                      onChange={(e) => setRequirements(e.target.value)}
                      placeholder="e.g. Digital menu, WhatsApp appointment booking, Google Maps, 5 pages..."
                      className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
                    />
                  </div>

                  {/* Free Time Slot Picker */}
                  <div className="rounded-xl border border-white/12 bg-black/25 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white">
                        <Clock className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                        <span>
                          Free Consultation Slots (
                          {availabilitySource === 'google-calendar'
                            ? 'Live Calendar Synced'
                            : 'Studio Hours'}
                          )
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => loadAvailability(selectedDate)}
                        className="inline-flex items-center gap-1 text-[11px] text-neutral-400 hover:text-white cursor-pointer"
                      >
                        <RefreshCw
                          className={`h-3 w-3 ${loadingSlots ? 'animate-spin' : ''}`}
                          aria-hidden="true"
                        />
                        <span>Refresh</span>
                      </button>
                    </div>

                    {/* Date Chips */}
                    <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-1">
                      {dateOptions.map((dateStr) => (
                        <button
                          key={dateStr}
                          type="button"
                          onClick={() => {
                            setSelectedDate(dateStr);
                            onSlotSync(dateStr, null);
                          }}
                          className={`rounded-lg px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                            selectedDate === dateStr
                              ? 'bg-white text-[#111111]'
                              : 'border border-white/12 bg-white/5 text-neutral-300 hover:bg-white/10'
                          }`}
                        >
                          {formatDateHeading(dateStr)}
                        </button>
                      ))}
                    </div>

                    {/* Time Slot Grid */}
                    <div className="mt-2.5 grid grid-cols-3 gap-1.5 sm:grid-cols-4">
                      {loadingSlots ? (
                        <p className="col-span-full py-2 text-xs text-neutral-400">
                          Checking free slots...
                        </p>
                      ) : slots.length === 0 ? (
                        <p className="col-span-full py-2 text-xs text-neutral-400">
                          No slots available for this date. Please select another day.
                        </p>
                      ) : (
                        slots.map((slot) => {
                          const isChosen = selectedSlot?.startIso === slot.startIso;
                          return (
                            <button
                              key={slot.startIso}
                              type="button"
                              disabled={!slot.available}
                              onClick={() => {
                                setSelectedSlot(slot);
                                onSlotSync(selectedDate, slot.startIso);
                              }}
                              className={`rounded-lg px-2 py-1.5 font-mono text-[11px] tabular-nums transition-colors ${
                                !slot.available
                                  ? 'cursor-not-allowed border border-white/5 bg-white/[0.02] text-neutral-600 line-through'
                                  : isChosen
                                    ? 'bg-[#10B981] font-semibold text-[#111111] cursor-pointer'
                                    : 'border border-white/12 bg-white/5 text-neutral-200 hover:border-white/35 cursor-pointer'
                              }`}
                            >
                              {slot.timeLabel.replace(' IST', '')}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Legal Consent Checkbox */}
                  <label className="flex items-start gap-2.5 text-xs text-neutral-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acceptedLegal}
                      onChange={(e) => setAcceptedLegal(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-white/30 bg-transparent accent-white cursor-pointer"
                    />
                    <span>
                      I agree to the{' '}
                      <button
                        type="button"
                        onClick={() => onOpenLegal('privacy')}
                        className="font-medium text-white underline underline-offset-2 hover:text-neutral-200 cursor-pointer"
                      >
                        Privacy Policy
                      </button>{' '}
                      and{' '}
                      <button
                        type="button"
                        onClick={() => onOpenLegal('terms')}
                        className="font-medium text-white underline underline-offset-2 hover:text-neutral-200 cursor-pointer"
                      >
                        Terms of Service
                      </button>
                      .
                    </span>
                  </label>

                  {errorMsg && (
                    <p role="alert" className="text-xs font-medium text-amber-300">
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-[#111111] transition-colors hover:bg-neutral-100 disabled:opacity-60 cursor-pointer"
                  >
                    <span>
                      {submitting
                        ? 'Scheduling...'
                        : accessToken
                          ? 'Schedule Google Meet & Email Brief'
                          : 'Reserve Slot & Send Project Brief'}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Studio Owner Inbox Panel (Visible only when signed in as auvello.studio@gmail.com) */}
          {isStudioOwner && (
            <div className="mt-10 border-t border-white/12 pt-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#34D399]">
                    Studio Desk · {STUDIO_EMAIL}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-semibold text-white">
                    Website Client Requests &amp; Meeting Queue
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => accessToken && loadStudioInquiries(accessToken)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10 cursor-pointer"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${loadingStudioLeads ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>Refresh Leads</span>
                </button>
              </div>

              {studioInquiries.length === 0 ? (
                <p className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs text-neutral-400">
                  No website client submissions in this session yet. New client requests and booked
                  slots will appear here with 1-click Google Meet scheduling.
                </p>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                  {studioInquiries.map((lead) => (
                    <div
                      key={lead.id}
                      className="flex flex-col justify-between rounded-xl border border-white/12 bg-white/[0.04] p-4 text-xs"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-semibold text-white">
                            {lead.businessName}
                          </span>
                          <span className="font-mono text-[11px] text-neutral-300">
                            {lead.date} · {lead.timeLabel}
                          </span>
                        </div>
                        <p className="mt-1 text-neutral-300">
                          {lead.planName} · {lead.categoryCity || 'Local Business'}
                        </p>
                        <p className="mt-2 text-neutral-200">
                          <span className="text-neutral-400">Wants:</span>{' '}
                          {lead.requirements || 'Free homepage preview'}
                        </p>
                        <p className="mt-1 text-neutral-400">
                          {lead.clientEmail} {lead.whatsappNumber ? `· ${lead.whatsappNumber}` : ''}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
                        <span className="text-[11px] text-neutral-300">
                          {lead.status === 'scheduled' ? 'Google Meet Scheduled' : 'Pending Invite'}
                        </span>
                        {lead.meetLink ? (
                          <a
                            href={lead.meetLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-white underline underline-offset-2"
                          >
                            <span>Meet Link</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPendingConfirm({ mode: 'studio-push', inquiry: lead })}
                            className="rounded-lg bg-white px-3 py-1 font-semibold text-[#111111] hover:bg-neutral-100 cursor-pointer"
                          >
                            Send Calendar Invite
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mandatory Confirmation Dialog Before Creating Google Calendar Event & Sending Gmail */}
      {pendingConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-booking-title"
          onClick={() => !submitting && setPendingConfirm(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#EAEAEA] bg-white p-6 text-[#111111] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              id="confirm-booking-title"
              className="font-display text-lg font-bold tracking-tight text-[#111111]"
            >
              Confirm Google Calendar &amp; Gmail Action
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#555555]">
              With your permission, Auvello will perform the following actions:
            </p>
            <ul className="mt-3 space-y-2 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-3.5 text-xs text-[#333333]">
              <li>
                <span className="font-semibold text-[#111111]">1. Google Calendar Invite:</span>{' '}
                Schedule a 30-min Google Meet on{' '}
                <span className="font-medium">
                  {pendingConfirm.mode === 'studio-push' && pendingConfirm.inquiry
                    ? `${pendingConfirm.inquiry.date} at ${pendingConfirm.inquiry.timeLabel}`
                    : `${selectedDate} at ${selectedSlot?.timeLabel}`}
                </span>{' '}
                with <span className="font-medium">{STUDIO_EMAIL}</span>.
              </li>
              <li>
                <span className="font-semibold text-[#111111]">2. Gmail Brief:</span> Send your
                website requirements and contact details to{' '}
                <span className="font-medium">{STUDIO_EMAIL}</span>.
              </li>
            </ul>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setPendingConfirm(null)}
                className="h-10 rounded-xl border border-[#EAEAEA] bg-white px-4 text-xs font-medium text-[#111111] hover:bg-[#FAFAFA] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={executeConfirmedWorkspaceBooking}
                className="h-10 rounded-xl bg-[#111111] px-4 text-xs font-semibold text-white hover:bg-[#222222] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Scheduling...' : 'Confirm & Schedule Meeting'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
