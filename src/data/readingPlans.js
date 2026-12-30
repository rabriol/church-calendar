import { readingPlan } from './readingPlan2027.js';
import { thematicPlan, thematicCredit } from './thematicPlan2027.js';
import { chronologicalPlan } from './chronologicalPlan2027.js';
import { traditionalSourcePlan, traditionalSourceCredit } from './traditionalSourcePlan2027.js';
import { chronologicalSourcePlan, chronologicalSourceCredit } from './chronologicalSourcePlan2027.js';

export const LEGACY_TRADITIONAL_ID = 'traditional';
export const DEFAULT_PLAN_ID = 'traditional-price';

// The three current plans. A different schedule always gets a distinct ID.
export const readingPlans = [
  { id: DEFAULT_PLAN_ID, kind: 'traditional', days: traditionalSourcePlan, credit: traditionalSourceCredit, previousId: 'traditional' },
  { id: 'thematic', kind: 'thematic', days: thematicPlan, credit: thematicCredit },
  { id: 'chronological-price', kind: 'chronological', days: chronologicalSourcePlan, credit: chronologicalSourceCredit, previousId: 'chronological' },
];

// Old links and saved progress remain valid. Only shown in the selector when opened directly.
export const legacyPlans = [
  { id: 'traditional', kind: 'traditional', days: readingPlan, legacy: true },
  { id: 'chronological', kind: 'chronological', days: chronologicalPlan, legacy: true },
];
export const getReadingPlan = id => [...readingPlans, ...legacyPlans].find(plan => plan.id === id) || readingPlans[0];
export const preferredReadingPlan = id => readingPlans.find(plan => plan.id === id || plan.previousId === id) || readingPlans[0];
