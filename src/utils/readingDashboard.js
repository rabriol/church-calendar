import { chaptersOf, chapterUnits, verseInRange, isChapterDone } from './progress.js';
import { dayState } from './reading.js';

export const MINUTES_PER_CHAPTER = 4;
export const chapterKey = (c) => `${c.book}-${c.chapter}`;

export function dayProgress(day, read, done, position = {}) {
  const chapters = chapterUnits(day);
  const finished = chapters.filter((c) => isChapterDone(read, done, day.date, c)).length;
  const remaining = chapters.length - finished;
  const firstOpen = chapters.find((c) => !isChapterDone(read, done, day.date, c));
  const validPosition = (value) => typeof value === 'string' && /^\d+-\d+(?:-\d+)?$/.test(value) &&
    chaptersOf(day).some(c => !isChapterDone(read, done, day.date, c) && chapterKey(c) === value.split('-').slice(0, 2).join('-') &&
      (!value.split('-')[2] || verseInRange(c, Number(value.split('-')[2]))));
  const readPosition = validPosition(position?.read) ? position.read : null;
  const audioPosition = validPosition(position?.audio) ? position.audio : null;
  const saved = readPosition || audioPosition;
  return { chapters, finished, remaining, minutes: remaining * MINUTES_PER_CHAPTER,
    readPosition, audioPosition, started: remaining > 0 && (finished > 0 || Boolean(saved)), resume: saved || (firstOpen && chapterKey(firstOpen)) || null };
}

export function getResumeDay(plan, today, read, done, positions) {
  const unfinished = plan.filter((day) => day.passages.length && !read.has(day.date));
  const started = unfinished.filter((day) => dayProgress(day, read, done, positions[day.date]).started);
  started.sort((a, b) => (positions[b.date]?.updatedAt || 0) - (positions[a.date]?.updatedAt || 0) || b.date.localeCompare(a.date));
  return started[0] || unfinished.find((d) => d.date === today) || unfinished.find((d) => d.date < today) || unfinished[0] || null;
}

export function monthReadings(plan, year, month, today, read) {
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
  const days = plan.filter((d) => d.date.startsWith(prefix));
  const counts = { all: days.length, read: 0, late: 0, today: 0, future: 0 };
  days.forEach(d => { if (d.passages.length) counts[dayState(d.date, today, read)]++; else counts.rest = (counts.rest || 0) + 1; });
  return { days, counts };
}

export function getDashboardSelection(plan, today, read, done, positions, picked) {
  const todayDay = plan.find(day => day.date === today) || null;
  const resume = getResumeDay(plan,today,read,done,positions);
  const chosen = plan.find(day => day.date === picked);
  const boundary = today < plan[0]?.date ? plan[0] : plan.at(-1);
  const selected = chosen || resume || todayDay || boundary;
  return { selected, resume, todayDay, calendarAnchor: chosen || todayDay || boundary };
}
