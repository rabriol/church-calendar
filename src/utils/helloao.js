import { bookCodes, helloAOChapterUrl } from '../data/translations.js';
import { selectChapterVerses } from './progress.js';

// The provider's simplified JSON preserves actual verse numbers and original
// headings. Never re-number omitted verses or invent headings/verse timings.
export function parseHelloAOChapter(data, text, chapter) {
  if (data?.translation?.id !== text.helloAO || data?.book?.id !== bookCodes[chapter.book] ||
      data?.chapter?.number !== chapter.chapter || !Array.isArray(data.chapter.content)) {
    throw new Error('Unexpected HelloAO scripture response');
  }
  const verses = [], headings = [];
  const seen = new Set();
  let pendingHeadings = [];
  for (const item of data.chapter.content) {
    if (item.type === 'heading' && typeof item.text === 'string' && item.text.trim()) {
      pendingHeadings.push(item.text);
      continue;
    }
    if (item.type !== 'verse') continue;
    const number = item.number;
    if (!Number.isInteger(number) || number < 0 || typeof item.text !== 'string' || !item.text.trim() ||
        seen.has(number)) throw new Error('Invalid HelloAO verse sequence');
    // Some editions deliberately print verses out of numerical order (OCCB
    // Isaiah 38). Preserve the published sequence and original unique IDs.
    seen.add(number);
    // Keep source Unicode verbatim, including Gurmukhi orthography.
    verses.push([number, item.text]);
    headings.push(...pendingHeadings.map(title => [number, title, 's1']));
    pendingHeadings = [];
  }
  if (!verses.length) throw new Error('Empty HelloAO chapter');
  const selected = selectChapterVerses(chapter, verses);
  // A published translation can omit disputed verses; preserve source numbering.
  return { ...chapter, bookName: data.book.commonName || data.book.name, verses: selected, headings };
}

export async function loadHelloAOPassages(text, chapterList, fetchChapter = fetch) {
  const unique = new Map();
  const chapterData = c => {
    const url = helloAOChapterUrl(text, c.book, c.chapter);
    if (!unique.has(url)) unique.set(url, (async () => {
      const response = await fetchChapter(url, { credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (!response.ok) throw new Error(`HelloAO HTTP ${response.status}`);
      return await response.json();
    })());
    return unique.get(url);
  };
  return { chapters: await Promise.all(chapterList.map(async c => parseHelloAOChapter(await chapterData(c), text, c))) };
}
