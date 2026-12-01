export interface TimeSlot {
  timeLabel: string;
  startIso: string;
  endIso: string;
  available: boolean;
}

export function getISTDateString(offsetDays = 0): string {
  const now = new Date();
  const istMs = now.getTime() + 5.5 * 60 * 60 * 1000 + offsetDays * 86400 * 1000;
  return new Date(istMs).toISOString().slice(0, 10);
}

export function formatDateHeading(dateStr: string): string {
  const d = new Date(`${dateStr}T12:00:00+05:30`);
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function buildFallbackSlots(dateStr: string): TimeSlot[] {
  const nowMs = Date.now();
  const slots: TimeSlot[] = [];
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
      const startIso = `${dateStr}T${startH}:${startM}:00+05:30`;
      const endIso = `${dateStr}T${endH}:${endM}:00+05:30`;
      const isPast = new Date(startIso).getTime() <= nowMs + 15 * 60 * 1000;
      slots.push({
        timeLabel: `${displayHour}:${startM} ${period} IST`,
        startIso,
        endIso,
        available: !isPast,
      });
    }
  }
  return slots;
}

export async function fetchAvailabilitySlots(
  dateStr: string,
  accessToken: string | null,
): Promise<{
  source: 'google-calendar' | 'studio-schedule';
  slots: TimeSlot[];
}> {
  try {
    const res = await fetch(`/api/availability?date=${encodeURIComponent(dateStr)}`, {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
    });
    if (!res.ok) throw new Error('Availability API unavailable');
    const data = (await res.json()) as {
      source: 'google-calendar' | 'studio-schedule';
      slots: TimeSlot[];
    };
    return { source: data.source, slots: data.slots };
  } catch {
    let fallbackSlots = buildFallbackSlots(dateStr);
    let fallbackSource: 'google-calendar' | 'studio-schedule' = 'studio-schedule';

    if (accessToken) {
      try {
        const fbRes = await fetch('https://www.googleapis.com/calendar/v3/freeBusy', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            timeMin: `${dateStr}T00:00:00+05:30`,
            timeMax: `${dateStr}T23:59:59+05:30`,
            timeZone: 'Asia/Kolkata',
            items: [{ id: 'primary' }],
          }),
        });
        if (fbRes.ok) {
          const fbData = (await fbRes.json()) as {
            calendars?: { primary?: { busy?: Array<{ start: string; end: string }> } };
          };
          const busy = fbData.calendars?.primary?.busy ?? [];
          fallbackSlots = fallbackSlots.map((slot) => {
            const sMs = new Date(slot.startIso).getTime();
            const eMs = new Date(slot.endIso).getTime();
            const isBusy = busy.some(
              (b) => sMs < new Date(b.end).getTime() && eMs > new Date(b.start).getTime(),
            );
            return { ...slot, available: slot.available && !isBusy };
          });
          fallbackSource = 'google-calendar';
        }
      } catch {
        // Keep local IST schedule
      }
    }

    return { source: fallbackSource, slots: fallbackSlots };
  }
}
