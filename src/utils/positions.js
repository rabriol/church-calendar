// Where the person stopped in each day: { "2027-03-15": { read: "8-2-5", audio: "8-2-3" } }
import { planStorageKey } from './planStorage.js';

export const loadPositions = (planId) => {
  try {
    const value = JSON.parse(window.localStorage.getItem(planStorageKey(planId, 'position')));
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
};

export const loadPosition = (date, planId) => loadPositions(planId)[date] || {};

export const savePosition = (date, patch, planId) => {
  try {
    const all = JSON.parse(window.localStorage.getItem(planStorageKey(planId, 'position'))) || {};
    all[date] = { ...all[date], ...patch, updatedAt: Date.now() };
    window.localStorage.setItem(planStorageKey(planId, 'position'), JSON.stringify(all));
  } catch (error) {
    console.error('Could not save where the reading stopped:', error);
  }
};
