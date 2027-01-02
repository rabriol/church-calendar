import { getMultiDayEnd, parseDateKey } from '../../utils/agenda';

export const dayLabel = (dateKey, s) => {
  const d = parseDateKey(dateKey);
  if (s.dateLocale) return new Intl.DateTimeFormat(s.dateLocale, {weekday:'long',month:'short',day:'numeric'}).format(d);
  return `${s.weekdays[d.getDay()]}, ${d.getDate()} ${s.monthsShort[d.getMonth()]}`;
};

export const fullDateLabel = (dateKey, s) => {
  const d = parseDateKey(dateKey);
  return `${s.weekdays[d.getDay()]}, ${d.getDate()} ${s.months[d.getMonth()]} ${d.getFullYear()}`;
};

export const rangeLabel = (firstKey, lastKey, s) => {
  const a = parseDateKey(firstKey);
  const b = parseDateKey(lastKey);
  if (a.getMonth() === b.getMonth()) return `${a.getDate()} – ${b.getDate()} ${s.monthsShort[b.getMonth()]}`;
  return `${a.getDate()} ${s.monthsShort[a.getMonth()]} – ${b.getDate()} ${s.monthsShort[b.getMonth()]}`;
};

// "until Sun, 18 Oct" for multi-day events, "until 8:00 PM" otherwise
export const untilLabel = (event, s) => {
  const multiEnd = getMultiDayEnd(event);
  if (multiEnd) return `${s.until} ${dayLabel(multiEnd, s)}`;
  return event.endTime ? `${s.until} ${event.endTime}` : '';
};

export const timeRange = (event, s) => {
  const multiEnd = getMultiDayEnd(event);
  if (multiEnd) {
    return `${event.time || s.allDay} – ${dayLabel(multiEnd, s)}${event.endTime ? `, ${event.endTime}` : ''}`;
  }
  if (!event.time) return s.allDay;
  return event.endTime ? `${event.time} – ${event.endTime}` : event.time;
};

export const eventColor = (event) => event.color?.hex || '#9A978F';

// Light tint of the event colour for backgrounds (hex + alpha)
export const eventTint = (event, alpha = '33') => `${eventColor(event)}${alpha}`;

export const countdownLabel = (minutes) => {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
};
