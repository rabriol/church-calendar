import React, { createContext, useContext, useEffect, useState } from 'react';
import { trackUsage } from '../utils/analytics';
import { translations } from '../i18n/translations';
import { initialSiteLanguage, languageSelectionUrl } from '../utils/siteRoutes';
import { clearVersionChoice } from '../utils/versionStorage';
import { isSiteLanguage, siteLocale, loadLanguageChoice, saveLanguageChoice } from '../utils/languageStorage';

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export const LanguageProvider = ({ children, reading = false }) => {
  const [language, setLanguage] = useState(() => initialSiteLanguage(window.location.search, loadLanguageChoice()));
  const [versionRevision, setVersionRevision] = useState(0);
  useEffect(() => {
    document.documentElement.lang = siteLocale(language);
    // A cross-host URL carries an explicit choice; a bare URL's default is not a choice.
    if (isSiteLanguage(new URLSearchParams(window.location.search).get('lang'))) {
      saveLanguageChoice(language);
    }
  }, [language]);

  const t = (key) => {
    const keys = key.split('.');
    let value = translations[language] || translations.en;

    for (const k of keys) {
      value = value?.[k];
    }

    return value || key;
  };

  const switchLanguage = (lang) => {
    if (!isSiteLanguage(lang)) return;
    if (reading) { clearVersionChoice(lang); setVersionRevision(v => v + 1); }
    if (lang !== language) trackUsage('language_changed', lang);
    saveLanguageChoice(lang);
    const updatedUrl = languageSelectionUrl(window.location, lang);
    if (updatedUrl) window.history.replaceState(window.history.state, '', updatedUrl);
    setLanguage(lang);
  };

  return (
    <LanguageContext.Provider value={{ language, t, switchLanguage, versionRevision }}>
      {children}
    </LanguageContext.Provider>
  );
};
