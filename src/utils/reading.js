// Bible reading progress. No React and no browser APIs, so a phone app can reuse it.
// Dates are "YYYY-MM-DD" strings; `read` is a Set of the dates already read.

const pad = (n) => String(n).padStart(2, '0');
const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromKey = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const dayState = (date, today, read) => {
  if (read.has(date)) return 'read';
  if (date === today) return 'today';
  return date < today ? 'late' : 'future';
};

export const summarize = (plan, today, read) => ({
  total: plan.filter(d => d.passages.length).length,
  read: plan.filter((d) => d.passages.length && read.has(d.date)).length,
  late: plan.filter((d) => d.passages.length && dayState(d.date, today, read) === 'late').map((d) => d.date),
  daysToStart: today < plan[0].date ? Math.round((fromKey(plan[0].date) - fromKey(today)) / 86400000) : 0,
});

// "?hoje=2027-03-15" simulates the date, to try the screen before 2027
export const todayKey = (search, now) => {
  const asked = new URLSearchParams(search).get('hoje');
  return asked && /^\d{4}-\d{2}-\d{2}$/.test(asked) && keyOf(fromKey(asked)) === asked ? asked : keyOf(now);
};

export const parseStored = (raw) => {
  try {
    const list = JSON.parse(raw);
    return new Set(Array.isArray(list) ? list.filter((x) => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
};

export const toggleDate = (read, date) => {
  const next = new Set(read);
  if (!next.delete(date)) next.add(date);
  return next;
};

export const formatPassage = (p, books, language) => {
  if (p.from === p.to && p.fromVerse && !p.toVerse) {
    const end = {pt:'fim', en:'end', es:'fin', ro:'sfârșit', zh:'末尾', pa:'ਅੰਤ'}[language] || 'end';
    return `${books[p.book].names[language]} ${p.from}:${p.fromVerse}${p.fromPart || ''}–${end}`;
  }
  if (p.from === p.to && !p.fromVerse && p.toVerse) {
    return `${books[p.book].names[language]} ${p.from}:1–${p.toVerse}${p.toPart || ''}`;
  }
  const first = `${p.from}${p.fromVerse ? `:${p.fromVerse}${p.fromPart || ''}` : ''}`;
  const last = p.from === p.to && p.fromVerse && p.toVerse
    ? `${p.toVerse}${p.toPart || ''}`
    : `${p.to}${p.toVerse ? `:${p.toVerse}${p.toPart || ''}` : ''}`;
  const same = p.from === p.to && ((!p.fromVerse && !p.toVerse) ||
    (p.fromVerse === p.toVerse && p.fromPart === p.toPart));
  return `${books[p.book].names[language]} ${first}${same ? '' : `–${last}`}`;
};

export const formatPassages = (passages, books, language) =>
  passages.map(p => formatPassage(p, books, language)).join('; ');

// The seven date keys, Sunday first, of the week that holds `date`
export const weekOf = (date) => {
  const [y, m, d] = date.split('-').map(Number);
  const sunday = d - new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(y, m - 1, sunday + i)).toISOString().slice(0, 10));
};
