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
    .map(({ id, abbreviation, name, displayName }) => ({ id, abbreviation, title: displayName || name }));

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
