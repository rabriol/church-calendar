import { orderedLocalVersions, preferredHelloAOVersion, resolveStoredVersion } from './versionCatalog';
import { PREFERRED } from './recorded';
import { hasYouVersion } from './youversion';

import { VERSION_KEY } from './versionStorage';

// Local text is served by NCC and does not consume a third-party quota.
export const localVersions = orderedLocalVersions;
export const localVersion = (language) => localVersions(language)[0];
export const isLocalVersion = (language, id) => localVersions(language).some(v => v.id === id);

// Keep the existing online fallback for languages without a local edition.
const RECORDED = {
  pt: { abbreviation: 'NVI', title: 'Nova Versão Internacional' },
  en: { abbreviation: 'BSB', title: 'Berean Standard Bible' },
  es: { abbreviation: 'NVI', title: 'Nueva Versión Internacional' },
  ro: { abbreviation: 'NTR', title: 'Noua Traducere Românească' },
};

export const defaultVersion = (language) => localVersion(language) || preferredHelloAOVersion(language) || (hasYouVersion && PREFERRED[language] ? { id: PREFERRED[language], language, ...RECORDED[language] } : undefined);

export const loadVersion = (language) => {
  try {
    const stored = JSON.parse(window.localStorage.getItem(VERSION_KEY))?.[language];
    const version = resolveStoredVersion(language, stored, hasYouVersion);
    if (version) return version;
  } catch {
    // storage blocked: use the default
  }
  return defaultVersion(language);
};

export const saveVersion = (language, version) => {
  try {
    const all = JSON.parse(window.localStorage.getItem(VERSION_KEY)) || {};
    all[language] = version;
    window.localStorage.setItem(VERSION_KEY, JSON.stringify(all));
  } catch (error) {
    console.error('Could not save the chosen version:', error);
  }
};
