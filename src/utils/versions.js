import { orderedLocalVersions, helloAOVersions, preferredHelloAOVersion } from './versionCatalog';
import { PREFERRED } from './recorded';
import { hasYouVersion } from './youversion';

const KEY = 'leitura2027.version';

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

const defaultVersion = (language) => localVersion(language) || preferredHelloAOVersion(language) || (hasYouVersion ? { id: PREFERRED[language], ...RECORDED[language] } : undefined);

export const loadVersion = (language) => {
  try {
    const stored = JSON.parse(window.localStorage.getItem(KEY))?.[language];
    const local = localVersions(language).find(v => v.id === stored?.id);
    if (local) return local;
    const ao = helloAOVersions(language).find(v => v.id === stored?.id);
    if (ao) return ao;
    if (stored && /^\d+$/.test(String(stored.id)) && hasYouVersion && !['zh','pa'].includes(language)) return stored;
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
