import { bibleTexts } from '../data/translations';
import { PREFERRED } from './recorded';
import { hasYouVersion } from './youversion';

const KEY = 'leitura2027.version';

// The text kept inside the site, which also works offline; Romanian has none
export const localVersion = (language) => bibleTexts[language] && { id: 'local', abbreviation: bibleTexts[language].name, title: bibleTexts[language].name };

// With YouVersion each language starts on a version that has a recording
const RECORDED = {
  pt: { abbreviation: 'NVI', title: 'Nova Versão Internacional' },
  en: { abbreviation: 'BSB', title: 'Berean Standard Bible' },
  es: { abbreviation: 'NVI', title: 'Nueva Versión Internacional' },
  ro: { abbreviation: 'NTR', title: 'Noua Traducere Românească' },
};

const defaultVersion = (language) => (hasYouVersion ? { id: PREFERRED[language], ...RECORDED[language] } : localVersion(language));

export const loadVersion = (language) => {
  try {
    const stored = JSON.parse(window.localStorage.getItem(KEY))?.[language];
    if (stored?.id === 'local') return localVersion(language);
    if (stored && hasYouVersion) return stored;
  } catch {
    // storage blocked: use the default
  }
  return defaultVersion(language);
};

export const saveVersion = (language, version) => {
  try {
    const all = JSON.parse(window.localStorage.getItem(KEY)) || {};
    all[language] = version;
    window.localStorage.setItem(KEY, JSON.stringify(all));
  } catch (error) {
    console.error('Could not save the chosen version:', error);
  }
};
