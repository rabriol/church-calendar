import { bookCodes, localTexts, preferredOnlineIds } from '../data/translations.js';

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
    .map(({ id, abbreviation, name }) => ({ id, abbreviation, title: name }));

// The requested editions are prioritized only if the authorized provider
// returns them; a public Bible.com ID alone does not imply API access.
export function buildVersionOptions(language, online, books, selected) {
  const available = online.filter(v => books.every(book =>
    !Array.isArray(v.books) || v.books.some(code =>
      (typeof code === 'string' ? code : code?.id || code?.code) === bookCodes[book]
    )
  ));
  const preferred = preferredOnlineIds[language] || [];
  const prioritized = order(available.filter(v => preferred.includes(Number(v.id))), preferred);
  const local = orderedLocalVersions(language).map(v => ({ ...v, title: `${v.title} (NCC)` }));
  // KJV is the first English option, even after online editions are discovered.
  const first = language === 'en' ? local.filter(v => v.id === 'local-kjv') : [];
  const rest = available.filter(v => !preferred.includes(Number(v.id)));
  const seen = new Set();
  return [...first, ...prioritized, ...local, ...rest, ...(selected ? [selected] : [])]
    .filter(v => {
      if (seen.has(String(v.id))) return false;
      seen.add(String(v.id));
      return true;
    });
}
