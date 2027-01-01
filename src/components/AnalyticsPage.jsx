import { useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { trackPage } from '../utils/analytics';

// Only the production host's coarse views are counted. No UI or storage changes.
export default function AnalyticsPage() {
  const { language } = useLanguage();
  useEffect(() => {
    const record = () => trackPage(language);
    record();
    window.addEventListener('hashchange', record);
    return () => window.removeEventListener('hashchange', record);
  }, [language]);
  return null;
}
