import { getReadingPlan } from '../data/readingPlans.js';
import { chaptersOf, chapterUnits, verseInRange } from './progress.js';
import { planStorageKey } from './planStorage.js';
import { parseStored } from './reading.js';

const chapterKey = c => `${c.book}-${c.chapter}`;
const readJson = (storage, key) => {
  try { return JSON.parse(storage.getItem(key)) || {}; } catch { return {}; }
};

// Old schedules were full-chapter plans. Translate completions by chapter, not old dates.
// A completed old chapter covers every fragment of that chapter in the new schedule.
export function migratePlanProgress(previousDays, nextDays, oldRead, oldDone, oldPositions) {
  const completed = new Set();
  for (const day of previousDays) for (const chapter of chapterUnits(day)) {
    const key = chapterKey(chapter);
    if (oldRead.has(day.date) || oldDone.has(`${day.date}:${key}`)) completed.add(key);
  }
  const read = new Set(), done = new Set(), positions = {};
  for (const day of nextDays) {
    const units = chapterUnits(day);
    if (!units.length) continue;
    const complete = units.filter(c => completed.has(chapterKey(c)));
    if (complete.length === units.length) read.add(day.date);
    else for (const c of complete) done.add(`${day.date}:${chapterKey(c)}`);
  }
  for (const [oldDate, position] of Object.entries(oldPositions || {})) {
    const oldDay = previousDays.find(d => d.date === oldDate);
    if (!oldDay || !position || typeof position !== 'object') continue;
    for (const field of ['read', 'audio']) {
      const id = position[field];
      if (typeof id !== 'string' || !/^\d+-\d+(?:-\d+)?$/.test(id)) continue;
      const [book, chapter, verse] = id.split('-').map(Number);
      const key = `${book}-${chapter}`;
      if (!chapterUnits(oldDay).some(c => chapterKey(c) === key) || completed.has(key)) continue;
      const target = nextDays.find(d => chaptersOf(d).some(c => chapterKey(c) === key && (!verse || verseInRange(c, verse))));
      if (!target) continue;
      const existing = positions[target.date] || {};
      const updatedAt = Number(position.updatedAt) || 0;
      if (existing[field] && (existing.updatedAt || 0) > updatedAt) continue;
      positions[target.date] = { ...existing, [field]: id, updatedAt: Math.max(existing.updatedAt || 0, updatedAt) };
    }
  }
  return { read, done, positions };
}

// Idempotent; never modifies old keys or replaces already-initialized new progress.
export function initializePlanProgress(plan, storage) {
  if (!plan.previousId || !storage) return;
  const key = field => planStorageKey(plan.id, field);
  try {
    if (['migrated', 'read', 'chapters', 'position'].some(field => storage.getItem(key(field)) !== null)) return;
    const oldKey = field => planStorageKey(plan.previousId, field);
    const prev = getReadingPlan(plan.previousId);
    const migrated = migratePlanProgress(prev.days, plan.days,
      parseStored(storage.getItem(oldKey('read'))), parseStored(storage.getItem(oldKey('chapters'))),
      readJson(storage, oldKey('position')));
    storage.setItem(key('read'), JSON.stringify([...migrated.read]));
    storage.setItem(key('chapters'), JSON.stringify([...migrated.done]));
    storage.setItem(key('position'), JSON.stringify(migrated.positions));
    storage.setItem(key('migrated'), '1');
  } catch { /* Storage may be disabled; reading remains usable. */ }
}
