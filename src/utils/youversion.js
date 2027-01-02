import { bookCodes } from '../data/translations';
import { createResponseCache } from './apiResponseCache';
import { parseVerses, parseSectionHeadings, rankRecordings, clipNarrationTrack } from './recorded';

const API = 'https://api.youversion.com/v1';

// Vite puts the key in the page, as YouVersion's own web examples do
const KEY = import.meta.env?.VITE_YOUVERSION_APP_KEY;

export const hasYouVersion = Boolean(KEY);

const get = createResponseCache(path => fetch(`${API}/${path}`, { cache: 'no-store', headers: { 'X-YVP-App-Key': KEY } }));

// Fetch only when online choices are requested; cache according to Cache-Control.
export const listVersions = (language) => get(`bibles?language_ranges[]=${language}&page_size=99`).then(list =>
  list.data.map(b => ({ id: b.id, abbreviation: b.localized_abbreviation || b.abbreviation, title: b.localized_title || b.title, books: b.books }))
);

// Text of the day's chapters in one version, shaped like the local files
export const loadPassages = async (id, chapters) => {
  const [version, ...passages] = await Promise.all([
    get(`bibles/${id}`),
    ...chapters.map((c) => get(`bibles/${id}/passages/${bookCodes[c.book]}.${c.chapter}?format=html`)),
  ]);
  return {
    copyright: version.copyright || '',
    chapters: chapters.map((c, i) => ({
      ...c,
      verses: Object.entries(parseVerses(passages[i].content)).map(([n, verse]) => [Number(n), verse]),
      headings: parseSectionHeadings(passages[i].content),
    })),
  };
};

const narrate = async (recording, versionId, chapters) => {
  // The text shown is the one being read aloud
  const textId = versionId;
  const [text, ...audios] = await Promise.all([
    loadPassages(textId, chapters),
    ...chapters.map((c) => get(`audio-bibles/${encodeURIComponent(recording.id)}/books/${bookCodes[c.book]}/chapters/${c.chapter}`)),
  ]);
  const tracks = audios.map((audio, i) => {
    const sources = audio.playback_sources;
    const mp3 = (Array.isArray(sources) ? sources : Object.values(sources)).find((x) => /mpeg$|\.mp3/.test(`${x.mime_type || x.type || ''} ${x.url}`));
    if (!mp3 || !audio.timings?.length) throw new Error(`Incomplete narration in ${recording.title}`);
    const { book, chapter, verses } = text.chapters[i];
    return clipNarrationTrack({ book, chapter, url: mp3.url, duration: audio.duration_ms / 1000, timings: audio.timings, verses: Object.fromEntries(verses) }, chapters[i]);
  });
  return { title: recording.title, credit: [recording.copyright, text.copyright].filter(Boolean).join(' '), tracks };
};

// Local editions must have an exact provider counterpart, never a language-only fallback.
export const providerVersionId = (language, id) => /^\d+$/.test(String(id)) ? Number(id) :
  language === 'en' && id === 'local-bsb' ? 3034 :
  language === 'en' && id === 'local-kjv' ? 1 :
  language === 'es' && id === 'local-vbl' ? 3291 :
  language === 'es' && id === 'local' ? 1718 : null;

const matchingRecordings = async (language, versionId) => {
  if (versionId == null) return [];
  const list = await get(`audio-bibles?language_ranges[]=${language}&page_size=99`);
  return rankRecordings(list.data, versionId);
};
export const hasMatchingNarration = async (language, versionId) =>
  (await matchingRecordings(language, versionId)).length > 0;

// Narration of the selected edition only; no alternative translation.
export const loadNarration = async (language, versionId, chapters) => {
  let failure = new Error(`No narration for ${language}`);
  for (const recording of (await matchingRecordings(language, versionId)).slice(0, 3)) {
    try {
      return await narrate(recording, versionId, chapters);
    } catch (error) {
      failure = error;
    }
  }
  throw failure;
};
