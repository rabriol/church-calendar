import { chapterKey, dayProgress } from './readingDashboard.js';
import { parseReaderHash } from './progress.js';
import { LEGACY_TRADITIONAL_ID, getReadingPlan, preferredReadingPlan } from '../data/readingPlans.js';

export const readerHref = (date, chapter = null, listen = false, planId = LEGACY_TRADITIONAL_ID) =>
  `#leitura/${planId === LEGACY_TRADITIONAL_ID ? '' : `plano/${planId}/`}ler/${date}${chapter ? `/${chapter}` : ''}${listen ? '/ouvir' : ''}`;

export const adjacentReadingDays = (plan, date) => {
  const index = plan.findIndex(day => day.date === date);
  return index < 0 ? { previous: null, next: null } : {
    previous: plan.slice(0, index).reverse().find(day => day.passages.length) || null,
    next: plan.slice(index + 1).find(day => day.passages.length) || null,
  };
};

export function readerStart(day, isRead, done, saved, requestedChapter) {
  const progress = dayProgress(day, new Set(isRead ? [day.date] : []), done, isRead ? {} : saved);
  const explicit = progress.chapters.some(chapter => chapterKey(chapter) === requestedChapter) ? requestedChapter : null;
  const readAt = explicit || progress.readPosition || progress.audioPosition || progress.resume || (progress.chapters[0] && chapterKey(progress.chapters[0]));
  if (!readAt) return { readAt: null, audioAt: null, chapter: null };
  return { readAt, audioAt: explicit || progress.audioPosition || readAt, chapter: readAt.split('-').slice(0, 2).join('-') };
}

// A saved reading verse is not a request for verse-synchronized audio. Only
// a valid, previously saved audio verse requires the timed recording/device
// path; a normal Listen action can resume its chapter using recorded audio.
export const requiresTimedResume = (initial, saved) =>
  Boolean(initial.audioAt?.split('-').length === 3 && saved?.audio === initial.audioAt);

// A reader link is plan-specific; bare #leitura uses the browser's preferred plan.
export const planDashboardHref = planId => `#leitura/plano/${planId}`;
export const planForHash = (hash, preferred) => {
  const reader = parseReaderHash(hash);
  const explicit = hash.match(/^#leitura\/plano\/([a-z0-9-]+)$/)?.[1];
  return reader || explicit ? getReadingPlan(reader ? reader.planId || LEGACY_TRADITIONAL_ID : explicit) : preferredReadingPlan(preferred);
};
