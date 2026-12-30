// Original traditional plan: every chapter in canonical order, split evenly over
// the 365 days of 2027. Keep its ID and schedule stable for existing local progress.
import { bibleBooks } from './bibleBooks.js';

const chapters = bibleBooks.flatMap((b, book) => Array.from({ length: b.chapters }, (_, i) => ({ book, chapter: i + 1 })));
const pad = (n) => String(n).padStart(2, '0');

export const readingPlan = Array.from({ length: 365 }, (_, day) => {
  const d = new Date(2027, 0, day + 1);
  const passages = [];
  chapters.slice(Math.floor((day * chapters.length) / 365), Math.floor(((day + 1) * chapters.length) / 365)).forEach(({ book, chapter }) => {
    const last = passages.at(-1);
    if (last?.book === book) last.to = chapter;
    else passages.push({ book, from: chapter, to: chapter });
  });
  return { date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, passages };
});
