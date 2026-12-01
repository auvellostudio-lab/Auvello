import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const STUDIO_EMAIL = 'auvello.studio@gmail.com';
const IST_OFFSET = '+05:30';

interface BusyInterval {
  start: string;
  end: string;
}

interface ClientInquiry {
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
  calendarEventId?: string;
  status: 'scheduled' | 'pending-invite';
}

const studioBusyCache = new Map<string, BusyInterval[]>();
const reservedSlotKeys = new Set<string>();
const clientInquiries: ClientInquiry[] = [];

function stripHeaderCRLF(value: string): string {
  return value.replace(/[\r\n\u0000-\u001F\u007F]/g, ' ').trim();
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidDateStr(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T00:00:00${IST_OFFSET}`);
  return !Number.isNaN(parsed.getTime());
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length > 10 ? token : null;
}

async function fetchGoogleUserInfo(
  token: string,
): Promise<{ email: string; name?: string } | null> {
  const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { email?: string; name?: string };
  if (!data.email) return null;
  return { email: data.email, name: data.name };
}

function buildDailySlots(dateStr: string) {
  const slots: Array<{
    timeLabel: string;
    startIso: string;
    endIso: string;
  }> = [];

  // 10:00 AM to 6:30 PM IST (30-minute consultation windows)
  for (let hour = 10; hour <= 18; hour += 1) {
    for (const minute of [0, 30]) {
      if (hour === 18 && minute === 30) continue;
      const startH = String(hour).padStart(2, '0');
      const startM = String(minute).padStart(2, '0');
      const endTotalMins = hour * 60 + minute + 30;
      const endH = String(Math.floor(endTotalMins / 60)).padStart(2, '0');
      const endM = String(endTotalMins % 60).padStart(2, '0');

      const displayHour = hour > 12 ? hour - 12 : hour;
      const period = hour >= 12 ? 'PM' : 'AM';
      const timeLabel = `${displayHour}:${startM} ${period} IST`;

      slots.push({
        timeLabel,
        startIso: `${dateStr}T${startH}:${startM}:00${IST_OFFSET}`,
        endIso: `${dateStr}T${endH}:${endM}:00${IST_OFFSET}`,
      });
    }
  }
  return slots;
}

function overlaps(aStartMs: number, aEndMs: number, bStartMs: number, bEndMs: number): boolean {
  return aStartMs < bEndMs && aEndMs > bStartMs;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, studioEmail: STUDIO_EMAIL });
  });

  // Availability endpoint: checks live Google Calendar freeBusy when authenticated,
  // and caches studio owner free/busy booleans safely (zero event details leaked).
  app.get('/api/availability', async (req: Request, res: Response) => {
    try {
      const dateStr = typeof req.query.date === 'string' ? req.query.date : '';
      if (!isValidDateStr(dateStr)) {
        res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD.' });
        return;
      }

      const token = extractBearerToken(req);
      let busyIntervals: BusyInterval[] = studioBusyCache.get(dateStr) ?? [];
      let source: 'google-calendar' | 'studio-schedule' = studioBusyCache.has(dateStr)
        ? 'google-calendar'
        : 'studio-schedule';
      let calendarError: string | undefined;

      if (token) {
        const timeMin = `${dateStr}T00:00:00${IST_OFFSET}`;
        const timeMax = `${dateStr}T23:59:59${IST_OFFSET}`;

        const fbRes = await fetch('https://www.googleapis.com/calendar/v3/freeBusy', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            timeMin,
            timeMax,
            timeZone: 'Asia/Kolkata',
            items: [{ id: 'primary' }],
          }),
        });

        if (fbRes.ok) {
          const fbData = (await fbRes.json()) as {
            calendars?: { primary?: { busy?: BusyInterval[] } };
          };
          busyIntervals = fbData.calendars?.primary?.busy ?? [];
          source = 'google-calendar';

          // If studio owner signed in, safely cache free/busy intervals for visitors
          const userInfo = await fetchGoogleUserInfo(token);
          if (userInfo && userInfo.email.toLowerCase() === STUDIO_EMAIL) {
            studioBusyCache.set(dateStr, busyIntervals);
          }
        } else {
          calendarError = 'Could not refresh live calendar; showing studio schedule.';
        }
      }

      const nowMs = Date.now();
      const rawSlots = buildDailySlots(dateStr);
      const slots = rawSlots.map((slot) => {
        const slotStartMs = new Date(slot.startIso).getTime();
        const slotEndMs = new Date(slot.endIso).getTime();
        const isPast = slotStartMs <= nowMs + 15 * 60 * 1000;
        const isLocallyBooked = reservedSlotKeys.has(`${dateStr}|${slot.startIso}`);
        const isBusyInCalendar = busyIntervals.some((b) =>
          overlaps(slotStartMs, slotEndMs, new Date(b.start).getTime(), new Date(b.end).getTime()),
        );

        return {
          ...slot,
          available: !isPast && !isLocallyBooked && !isBusyInCalendar,
        };
      });

      res.json({
        date: dateStr,
        timezone: 'Asia/Kolkata',
        source,
        calendarError,
        slots,
      });
    } catch {
      res.status(500).json({ error: 'Failed to load availability.' });
    }
  });

  // Create a Google Calendar event with Google Meet link
  app.post('/api/calendar/book', async (req: Request, res: Response) => {
    try {
      const token = extractBearerToken(req);
      if (!token) {
        res.status(401).json({ error: 'Google sign-in required to book directly on Calendar.' });
        return;
      }

      const body = req.body as Record<string, unknown>;
      if (body.acceptedLegal !== true) {
        res.status(400).json({ error: 'You must accept the Privacy Policy and Terms of Service.' });
        return;
      }

      const businessName = sanitizeText(body.businessName, 120);
      const clientName = sanitizeText(body.clientName, 100);
      const clientEmail = sanitizeText(body.clientEmail, 160);
      const whatsappNumber = sanitizeText(body.whatsappNumber, 30);
      const categoryCity = sanitizeText(body.categoryCity, 120);
      const planName = sanitizeText(body.planName, 80);
      const requirements = sanitizeText(body.requirements, 1500);
      const date = sanitizeText(body.date, 10);
      const timeLabel = sanitizeText(body.timeLabel, 40);
      const startIso = sanitizeText(body.startIso, 40);
      const endIso = sanitizeText(body.endIso, 40);

      if (!businessName || !isValidEmail(clientEmail) || !isValidDateStr(date) || !startIso || !endIso) {
        res.status(400).json({ error: 'Please provide valid business details, email, and time slot.' });
        return;
      }

      const attendees: Array<{ email: string }> = [{ email: STUDIO_EMAIL }];
      if (clientEmail.toLowerCase() !== STUDIO_EMAIL) {
        attendees.push({ email: clientEmail });
      }

      const descriptionLines = [
        `Auvello Client Website Consultation`,
        ``,
        `Business Name: ${businessName}`,
        `Client Name: ${clientName || 'Not specified'}`,
        `Client Email: ${clientEmail}`,
        `WhatsApp / Phone: ${whatsappNumber || 'Not specified'}`,
        `Category & City: ${categoryCity || 'Not specified'}`,
        `Selected Plan: ${planName}`,
        `Preferred Slot: ${date} at ${timeLabel}`,
        ``,
        `What the client wants:`,
        requirements || 'Free homepage concept & website consultation.',
      ];

      const calRes = await fetch(
        'https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1&sendUpdates=all',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            summary: `Auvello Consultation — ${stripHeaderCRLF(businessName)}`,
            description: descriptionLines.join('\n'),
            start: { dateTime: startIso, timeZone: 'Asia/Kolkata' },
            end: { dateTime: endIso, timeZone: 'Asia/Kolkata' },
            attendees,
            conferenceData: {
              createRequest: {
                requestId: crypto.randomUUID(),
                conferenceSolutionKey: { type: 'hangoutsMeet' },
              },
            },
          }),
        },
      );

      if (!calRes.ok) {
        const errText = await calRes.text();
        res.status(calRes.status).json({
          error: 'Unable to schedule Google Calendar event. Please confirm calendar permissions.',
          detail: errText.slice(0, 200),
        });
        return;
      }

      const eventData = (await calRes.json()) as {
        id?: string;
        htmlLink?: string;
        hangoutLink?: string;
        conferenceData?: { entryPoints?: Array<{ uri?: string; entryPointType?: string }> };
      };

      const meetLink =
        eventData.hangoutLink ||
        eventData.conferenceData?.entryPoints?.find((ep) => ep.entryPointType === 'video')?.uri ||
        '';

      reservedSlotKeys.add(`${date}|${startIso}`);
      clientInquiries.unshift({
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        businessName,
        clientName,
        clientEmail,
        whatsappNumber,
        categoryCity,
        planName,
        requirements,
        date,
        timeLabel,
        startIso,
        endIso,
        meetLink,
        calendarEventId: eventData.id,
        status: 'scheduled',
      });

      if (clientInquiries.length > 100) {
        clientInquiries.pop();
      }

      res.json({
        eventId: eventData.id,
        htmlLink: eventData.htmlLink,
        meetLink,
        startIso,
        endIso,
      });
    } catch {
      res.status(500).json({ error: 'Unexpected error creating calendar meeting.' });
    }
  });

  // Send client inquiry & meeting summary via Gmail API to auvello.studio@gmail.com
  app.post('/api/gmail/send', async (req: Request, res: Response) => {
    try {
      const token = extractBearerToken(req);
      if (!token) {
        res.status(401).json({ error: 'Google sign-in required to send via Gmail.' });
        return;
      }

      const body = req.body as Record<string, unknown>;
      if (body.acceptedLegal !== true) {
        res.status(400).json({ error: 'Legal consent is required.' });
        return;
      }

      const businessName = stripHeaderCRLF(sanitizeText(body.businessName, 120));
      const clientName = stripHeaderCRLF(sanitizeText(body.clientName, 100));
      const clientEmail = stripHeaderCRLF(sanitizeText(body.clientEmail, 160));
      const whatsappNumber = stripHeaderCRLF(sanitizeText(body.whatsappNumber, 30));
      const categoryCity = stripHeaderCRLF(sanitizeText(body.categoryCity, 120));
      const planName = stripHeaderCRLF(sanitizeText(body.planName, 80));
      const requirements = sanitizeText(body.requirements, 1500);
      const date = stripHeaderCRLF(sanitizeText(body.date, 20));
      const timeLabel = stripHeaderCRLF(sanitizeText(body.timeLabel, 40));
      const meetLink = stripHeaderCRLF(sanitizeText(body.meetLink, 300));

      if (!businessName || !isValidEmail(clientEmail)) {
        res.status(400).json({ error: 'Invalid business name or client email.' });
        return;
      }

      const subject = `[Auvello Lead] ${businessName} — ${planName} (${date} ${timeLabel})`;
      const messageBody = [
        `New Client Request via Auvello Website`,
        `=====================================`,
        `Business Name: ${businessName}`,
        `Client Name: ${clientName || 'Not provided'}`,
        `Client Email: ${clientEmail}`,
        `WhatsApp / Phone: ${whatsappNumber || 'Not provided'}`,
        `Category & City: ${categoryCity || 'Not provided'}`,
        `Selected Plan: ${planName}`,
        `Requested Meeting Time: ${date} at ${timeLabel}`,
        meetLink ? `Google Meet Link: ${meetLink}` : '',
        ``,
        `What the Client Wants:`,
        requirements || 'Free homepage concept preview requested.',
      ]
        .filter((line) => line !== undefined)
        .join('\r\n');

      const rawMime = [
        `To: ${STUDIO_EMAIL}`,
        `Reply-To: ${clientEmail}`,
        `Subject: =?UTF-8?B?${Buffer.from(subject, 'utf8').toString('base64')}?=`,
        `MIME-Version: 1.0`,
        `Content-Type: text/plain; charset="UTF-8"`,
        `Content-Transfer-Encoding: 8bit`,
        ``,
        messageBody,
      ].join('\r\n');

      const encodedMessage = Buffer.from(rawMime, 'utf8')
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

      const gmailRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ raw: encodedMessage }),
      });

      if (!gmailRes.ok) {
        const errText = await gmailRes.text();
        res.status(gmailRes.status).json({
          error: 'Could not send email via Gmail. Please verify Gmail permissions.',
          detail: errText.slice(0, 200),
        });
        return;
      }

      const gmailData = (await gmailRes.json()) as { id?: string };
      res.json({ messageId: gmailData.id, status: 'sent' });
    } catch {
      res.status(500).json({ error: 'Unexpected error sending email.' });
    }
  });

  // Public inquiry submission (works even when visitor hasn't signed into Google)
  app.post('/api/inquiries', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    if (body.acceptedLegal !== true) {
      res.status(400).json({ error: 'Please accept the Privacy Policy and Terms of Service.' });
      return;
    }

    const businessName = sanitizeText(body.businessName, 120);
    const clientName = sanitizeText(body.clientName, 100);
    const clientEmail = sanitizeText(body.clientEmail, 160);
    const whatsappNumber = sanitizeText(body.whatsappNumber, 30);
    const categoryCity = sanitizeText(body.categoryCity, 120);
    const planName = sanitizeText(body.planName, 80);
    const requirements = sanitizeText(body.requirements, 1500);
    const date = sanitizeText(body.date, 10);
    const timeLabel = sanitizeText(body.timeLabel, 40);
    const startIso = sanitizeText(body.startIso, 40);
    const endIso = sanitizeText(body.endIso, 40);

    const digits = whatsappNumber.replace(/\D/g, '');
    if (
      businessName.length < 2 ||
      (!isValidEmail(clientEmail) && digits.length < 10) ||
      !isValidDateStr(date) ||
      !startIso
    ) {
      res.status(400).json({
        error: 'Please enter business name, valid email or WhatsApp number, and choose a meeting slot.',
      });
      return;
    }

    const slotKey = `${date}|${startIso}`;
    if (reservedSlotKeys.has(slotKey)) {
      res.status(409).json({ error: 'That time slot was just reserved. Please pick another free slot.' });
      return;
    }

    reservedSlotKeys.add(slotKey);
    const inquiry: ClientInquiry = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      businessName,
      clientName,
      clientEmail,
      whatsappNumber,
      categoryCity,
      planName,
      requirements,
      date,
      timeLabel,
      startIso,
      endIso,
      status: 'pending-invite',
    };
    clientInquiries.unshift(inquiry);
    if (clientInquiries.length > 100) {
      clientInquiries.pop();
    }

    res.json({
      inquiryId: inquiry.id,
      status: 'recorded',
      studioEmail: STUDIO_EMAIL,
    });
  });

  // Protected studio owner route: view all client leads & requested meeting times
  app.get('/api/studio/inquiries', async (req: Request, res: Response) => {
    try {
      const token = extractBearerToken(req);
      if (!token) {
        res.status(401).json({ error: 'Authentication required.' });
        return;
      }

      const userInfo = await fetchGoogleUserInfo(token);
      if (!userInfo || userInfo.email.toLowerCase() !== STUDIO_EMAIL) {
        res.status(403).json({
          error: `Restricted to studio owner (${STUDIO_EMAIL}).`,
        });
        return;
      }

      res.json({
        studioEmail: STUDIO_EMAIL,
        inquiries: clientInquiries,
      });
    } catch {
      res.status(500).json({ error: 'Failed to load studio inquiries.' });
    }
  });

  // Mark a pending inquiry as scheduled after founder pushes it to Calendar
  app.patch('/api/studio/inquiries/:id', async (req: Request, res: Response) => {
    try {
      const token = extractBearerToken(req);
      if (!token) {
        res.status(401).json({ error: 'Authentication required.' });
        return;
      }
      const userInfo = await fetchGoogleUserInfo(token);
      if (!userInfo || userInfo.email.toLowerCase() !== STUDIO_EMAIL) {
        res.status(403).json({ error: `Restricted to studio owner (${STUDIO_EMAIL}).` });
        return;
      }

      const target = clientInquiries.find((item) => item.id === req.params.id);
      if (!target) {
        res.status(404).json({ error: 'Inquiry not found.' });
        return;
      }

      const body = req.body as Record<string, unknown>;
      target.status = 'scheduled';
      if (typeof body.meetLink === 'string') {
        target.meetLink = sanitizeText(body.meetLink, 300);
      }
      if (typeof body.calendarEventId === 'string') {
        target.calendarEventId = sanitizeText(body.calendarEventId, 120);
      }

      res.json({ inquiry: target });
    } catch {
      res.status(500).json({ error: 'Failed to update inquiry.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Auvello server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
