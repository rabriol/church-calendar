export const LANGUAGE_KEY = 'ncc.language';
export const isAgendaLanguage = value => ['pt', 'en', 'es', 'ro'].includes(value);
// Only the four interface languages. Scripture languages are independent.
export const isSiteLanguage = isAgendaLanguage;
export const siteLocale = value => ({zh:'zh-CN',pa:'pa-IN'}[value] || value);

export const loadLanguageChoice = () => {
  try {
    const value = window.localStorage.getItem(LANGUAGE_KEY);
    return isSiteLanguage(value) ? value : null;
  } catch { return null; }
};

export const saveLanguageChoice = language => {
  if (!isSiteLanguage(language)) return;
  try { window.localStorage.setItem(LANGUAGE_KEY, language); }
  catch { /* The page remains usable if browser storage is unavailable. */ }
};
