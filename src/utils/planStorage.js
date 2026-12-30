// Keep the original traditional-plan keys so existing local progress survives.
export const planStorageKey = (planId, field) =>
  planId && planId !== 'traditional' ? `leitura2027.${planId}.${field}` : `leitura2027.${field}`;

const CHOICE_KEY = 'leitura2027.plan';
export const loadPlanChoice = () => {
  try { return window.localStorage.getItem(CHOICE_KEY); }
  catch { return null; }
};
export const savePlanChoice = id => {
  try { window.localStorage.setItem(CHOICE_KEY, id); }
  catch { /* The chosen plan remains usable while storage is unavailable. */ }
};
