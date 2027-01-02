export const LANGUAGE_KEY = 'ncc.language';
export const isAgendaLanguage = value => ['pt', 'en', 'es', 'ro'].includes(value);
export const isSiteLanguage = value => isAgendaLanguage(value) || ['zh', 'pa'].includes(value);
export const siteLocale = value => ({pt:'pt-BR',zh:'zh-CN',pa:'pa-IN'}[value] || value);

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
