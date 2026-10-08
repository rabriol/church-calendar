// Helpers for the mobile-first agenda layout.

const TIME_RE = /(\d+):(\d+)(?::\d+)?\s*(AM|PM)/i;

// "7:30 PM" / "7:30:00 PM" -> minutes since midnight (or null)
export const timeToMinutes = (timeString) => {
  if (!timeString) return null;
  const match = String(timeString).match(TIME_RE);
  if (!match) return null;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
};

// "2026-10-03" -> Date at local midnight
export const parseDateKey = (dateKey) => {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const toDateKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const atMinutes = (dateKey, minutes) => {
  const date = parseDateKey(dateKey);
  date.setMinutes(minutes);
  return date;
};

export const isAllDay = (event) => timeToMinutes(event.time) === null;

export const getEventStart = (event) => {
  const minutes = timeToMinutes(event.time);
  return atMinutes(event.date, minutes ?? 0);
};

// Last day of a non-recurring multi-day event ("10/18/2026" in the sheet), as a date key
export const getMultiDayEnd = (event) => {
  const raw = event._original?.end_date;
  if (!raw || event.recurrence_rule || raw === event._original?.start_date) return null;
  const [m, d, y] = raw.split('/').map(Number);
  if (!m || !d || !y) return null;
  const key = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  return key > event.date ? key : null;
};

// End: real end time, else start + 2h, else end of day for all-day events
export const getEventEnd = (event) => {
  const multiEnd = getMultiDayEnd(event);
  if (multiEnd) return atMinutes(multiEnd, timeToMinutes(event.endTime) ?? 24 * 60 - 1);
  const start = timeToMinutes(event.time);
  if (start === null) return atMinutes(event.date, 24 * 60 - 1);
  const end = timeToMinutes(event.endTime);
  if (end !== null && end > start) return atMinutes(event.date, end);
  return atMinutes(event.date, start + 120);
};

export const isEventPast = (event, now = new Date()) => getEventEnd(event) < now;

export const isEventOngoing = (event, now = new Date()) =>
  !isAllDay(event) && getEventStart(event) <= now && now < getEventEnd(event);

// Stable key used in the URL (#evento=...) — recurring occurrences get base id + date
export const getEventKey = (event) =>
  `${String(event.id).replace(/-occurrence-\d+$/, '')}@${event.date}`;

export const sortByStart = (a, b) => {
  const ta = timeToMinutes(a.time) ?? -1;
  const tb = timeToMinutes(b.time) ?? -1;
  return ta - tb;
};

export const isDonationEvent = (event) => Boolean(event.fundraiserDataSheetId);

export const hasFundraiserProgress = (event) =>
  typeof event.fundraiserGoal === 'number' && event.fundraiserGoal > 0 &&
  typeof event.fundraiserCurrent === 'number';

export const fundraiserPercent = (event) =>
  hasFundraiserProgress(event)
    ? Math.min(100, Math.round((event.fundraiserCurrent / event.fundraiserGoal) * 100))
    : 0;

// All-day events that repeat on 3+ days of the month are shown once as a
// "theme of the month" banner instead of repeating in every day group.
export const splitSeries = (monthEvents) => {
  const byTitle = new Map();
  monthEvents.forEach((event) => {
    if (!isAllDay(event) || isDonationEvent(event)) return;
    const list = byTitle.get(event.title) || [];
    list.push(event);
    byTitle.set(event.title, list);
  });
  const series = [];
  const seriesIds = new Set();
  byTitle.forEach((list) => {
    const days = new Set(list.map((e) => e.date));
    if (days.size >= 3) {
      const sorted = [...list].sort((a, b) => a.date.localeCompare(b.date));
      series.push({ event: sorted[0], first: sorted[0].date, last: sorted[sorted.length - 1].date, count: days.size });
      list.forEach((e) => seriesIds.add(e.id));
    }
  });
  return { series, rest: monthEvents.filter((e) => !seriesIds.has(e.id)) };
};

const pad = (n) => String(n).padStart(2, '0');
const calStamp = (date) =>
  `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;

// "Add to Google Calendar" link
export const googleCalendarUrl = (event, details = '') => {
  const params = new URLSearchParams({ action: 'TEMPLATE', text: event.title });
  if (isAllDay(event)) {
    const start = parseDateKey(event.date);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    params.set('dates', `${toDateKey(start).replace(/-/g, '')}/${toDateKey(end).replace(/-/g, '')}`);
  } else {
    params.set('dates', `${calStamp(getEventStart(event))}/${calStamp(getEventEnd(event))}`);
    params.set('ctz', event._original?.timezone || 'America/Los_Angeles');
  }
  if (event.location) params.set('location', event.location);
  if (details) params.set('details', details);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

// A location that looks like a street address gets a "Directions" button
export const mapsUrl = (location) =>
  location && /\d/.test(location)
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`
    : '';

export const formatUSD = (amount) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);

// The program item happening right now (for live events)
export const currentProgramItem = (event, now) => {
  const items = event.program || [];
  const nowMinutes = (now - parseDateKey(event.date)) / 60000;
  for (let i = 0; i < items.length; i++) {
    const start = timeToMinutes(items[i].startTime);
    const end = timeToMinutes(items[i].endTime) ?? timeToMinutes(items[i + 1]?.startTime);
    if (start !== null && nowMinutes >= start && (end === null || nowMinutes < end)) {
      return { item: items[i], next: items[i + 1] || null, start, end };
    }
  }
  return null;
};
