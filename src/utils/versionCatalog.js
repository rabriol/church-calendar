import { bookCodes, localTexts, preferredOnlineIds, helloAOTexts } from '../data/translations.js';

// Keep the legacy local "local" IDs; prefer the requested local
// alternatives when no choice has been saved or an online version fails.
const localPriority = {
  pt: ['local-nbv', 'local'],
  en: ['local-kjv', 'local-bsb', 'local'],
  es: ['local', 'local-vbl'],
};
const order = (items, ids) => {
  const rank = id => {
    const i = ids.findIndex(x => String(x) === String(id));
    return i < 0 ? ids.length : i;
  };
  return [...items].sort((a, b) => rank(a.id) - rank(b.id));
};

export const orderedLocalVersions = language =>
  order(localTexts(language), localPriority[language] || [])
    .map(({ id, abbreviation, name, displayName }) => ({ id, abbreviation, title: displayName || name, language }));

export const helloAOVersions = language => helloAOTexts.filter(text => !language || text.language === language).map(({ id, abbreviation, displayName, language }) => ({ id, abbreviation, title: displayName, language }));
export const preferredHelloAOVersion = language => helloAOVersions(language)[0];

const knownOnlineTitles = {
  129: 'Nova Versão Internacional', 1608: 'Almeida Revista e Atualizada',
  111: 'New International Version', 59: 'English Standard Version',
  149: 'Reina-Valera 1960', 128: 'Nueva Versión Internacional',
  191: 'Biblia Cornilescu', 126: 'Noua Traducere Românească',
  1: 'King James Version', 3034: 'Berean Standard Bible',
};

export function formatVersionLabel(version) {
  const abbreviation = String(version?.abbreviation || '').trim();
  const title = String(version?.title || '').trim();
  const same = title.replace(/ \(NCC\)$/, '').toLowerCase() === abbreviation.toLowerCase();
  const fullName = (!title || same) && /^\d+$/.test(String(version?.id))
    ? knownOnlineTitles[version.id] || title : title;
  if (!abbreviation) return fullName;
  if (!fullName || fullName.replace(/ \(NCC\)$/, '').toLowerCase() === abbreviation.toLowerCase()) return fullName || abbreviation;
  return `${abbreviation} - ${fullName}`;
}

// The requested editions are prioritized only if the authorized provider
// returns them; a public Bible.com ID alone does not imply API access.
export function buildVersionOptions(language, online, books, selected) {
  const aoOnly = ['zh','pa'].includes(language);
  const available = (aoOnly ? [] : online).filter(v => books.every(book =>
    !Array.isArray(v.books) || v.books.some(code =>
      (typeof code === 'string' ? code : code?.id || code?.code) === bookCodes[book]
    )
  ));
  const preferred = preferredOnlineIds[language] || [];
  const prioritized = order(available.filter(v => preferred.includes(Number(v.id))), preferred);
  const local = orderedLocalVersions(language).map(v => ({ ...v, title: `${v.title} (NCC)` }));
  // The default local edition remains first even when online options are discovered.
  const ao = helloAOVersions(language);
  const first = local.length ? local.slice(0, 1) : ao.slice(0, 1);
  const keepSelected = selected && (local.some(v => v.id === selected.id) || ao.some(v => v.id === selected.id) || (!aoOnly && /^\d+$/.test(String(selected.id))));
  const rest = available.filter(v => !preferred.includes(Number(v.id)));
  const seen = new Set();
  return [...first, ...prioritized, ...local, ...ao, ...rest, ...(keepSelected ? [selected] : [])]
    .filter(v => {
      if (seen.has(String(v.id))) return false;
      seen.add(String(v.id));
      return true;
    });
}

// Scripture catalog groups are independent of the four interface languages.
export const BIBLE_LANGUAGES = [
  { id: 'pt', label: 'Português' }, { id: 'en', label: 'English' },
  { id: 'es', label: 'Español' }, { id: 'ro', label: 'Română' },
  { id: 'zh', label: 'Mandarin / 中文' }, { id: 'pa', label: 'Punjabi / ਪੰਜਾਬੀ' },
];
export const PROVIDER_LANGUAGES = ['pt', 'en', 'es', 'ro'];

// Three old local editions share the ID "local". Preserve the legacy value
// for the interface language and disambiguate the other two in the select.
export const versionValue = (version, interfaceLanguage) => version?.id === 'local' && version.language !== interfaceLanguage
  ? `local-${version.language}` : String(version?.id ?? '');
export const versionIdentity = version => `${version?.language || ''}:${version?.id || ''}`;

export function buildGroupedVersionOptions(interfaceLanguage, onlineByLanguage, books, selected) {
  const order = [interfaceLanguage, ...BIBLE_LANGUAGES.map(l => l.id).filter(id => id !== interfaceLanguage)];
  const seen = new Set();
  return order.flatMap(language => {
    const group = BIBLE_LANGUAGES.find(l => l.id === language)?.label;
    return buildVersionOptions(language, onlineByLanguage[language] || [], books,
      selected?.language === language ? selected : null).map(v => {
      const version = { ...v, language, group };
      return { ...version, value: versionValue(version, interfaceLanguage) };
    });
  }).filter(v => {
    if (seen.has(v.value)) return false;
    seen.add(v.value); return true;
  });
}

// Existing records keyed by interface language may not carry the text language.
// Recover unique local/HelloAO IDs globally; only legacy "local" uses its
// former key. Online editions remain restricted to authorized service languages.
export function resolveStoredVersion(interfaceLanguage, stored, onlineAllowed = false) {
  if (!stored?.id) return null;
  const local = stored.id === 'local'
    ? orderedLocalVersions(stored.language || interfaceLanguage).find(v => v.id === 'local')
    : BIBLE_LANGUAGES.flatMap(l => orderedLocalVersions(l.id)).find(v => v.id === stored.id);
  if (local) return local;
  const ao = helloAOVersions().find(v => v.id === stored.id);
  if (ao) return ao;
  const language = stored.language || interfaceLanguage;
  return onlineAllowed && PROVIDER_LANGUAGES.includes(language) && /^\d+$/.test(String(stored.id))
    ? { ...stored, language } : null;
}
