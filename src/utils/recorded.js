// Recorded narration: timings are per verse, times are in seconds unless named otherwise

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&nbsp;': ' ' };

// Match section headings in the authorized passage HTML, never notes, cross
// references, speaker labels or Psalm superscriptions. They are display-only.
const SECTION = /<div class="((?:s[1-4]?|ms[1-3]?|qa))">([\s\S]*?)<\/div>/g;
const VERSE = /<span class="yv-v" v="(\d+)[^"]*"><\/span>/g;
const textFromHtml = value => value
  .replace(/<\/div>/g, ' ')
  .replace(/<[^>]+>/g, '')
  .replace(/&#(x?)([0-9a-f]+);/gi, (_, hex, n) => {
    const code = parseInt(n, hex ? 16 : 10);
    return code <= 0x10ffff ? String.fromCodePoint(code) : '\ufffd';
  })
  .replace(/&[a-z]+;/g, e => ENTITIES[e] ?? e)
  .replace(/\s+/g, ' ')
  .trim();

// Titles attach to the next verse marker in the source HTML. A trailing
// heading with no following verse is not part of the requested passage.
export function parseSectionHeadings(html) {
  const events = [...html.matchAll(SECTION)].map(m => ({ at: m.index, style: m[1], text: textFromHtml(m[2]) }));
  const verses = [...html.matchAll(VERSE)].map(m => ({ at: m.index, verse: Number(m[1]) }));
  return events.flatMap(({at, text, style}) => {
    const next = verses.find(v => v.at > at);
    return next && text ? [[next.verse, text, style]] : [];
  });
}

// YouVersion passage HTML marks where each verse starts with <span class="yv-v" v="N">
export const parseVerses = (html) => {
  const body = html
    .replace(SECTION, '')
    .replace(/<div class="(?:mr|r|sp|d)">[\s\S]*?<\/div>/g, '')
    .replace(/<span class="yv-vlbl">[\s\S]*?<\/span>/g, '');
  const parts = body.split(VERSE);
  const verses = {};
  for (let i = 1; i < parts.length; i += 2) {
    verses[parts[i]] = textFromHtml(parts[i + 1]);
  }
  return verses;
};

// The verse being said at `ms`, with how far into it; null during the chapter's introduction
export const verseAt = (timings, ms) => {
  const t = [...timings].reverse().find((x) => ms >= x.start_ms);
  if (!t) return null;
  return {
    verse: Number(t.passage_id.split('.').pop()),
    fraction: Math.min(1, (ms - t.start_ms) / Math.max(1, t.end_ms - t.start_ms)),
  };
};

// Which chapter, and where in it, is `time` seconds into the whole reading
export const locateTime = (durations, time) => {
  let left = Math.max(0, time);
  for (let index = 0; index < durations.length; index += 1) {
    if (left < durations[index]) return { index, offset: left };
    left -= durations[index];
  }
  return { index: durations.length - 1, offset: durations.at(-1) };
};

// The version each language starts on, chosen for having a full recording
export const PREFERRED = { pt: 129, en: 3034, es: 128, ro: 126 };

// Recordings worth trying, best first: the version being read, then the language's preferred one, then any complete one.
// Synthetic voices and music editions are left out.
export const rankRecordings = (list, versionId, language) => {
  const score = (r) => (r.bible_ids?.includes(versionId) ? 0 : r.bible_ids?.includes(PREFERRED[language]) ? 1 : 2);
  return list
    .filter((r) => !/synthetic|music/i.test(r.title || '') && (r.coverage === 'full' || score(r) === 0))
    .sort((a, b) => score(a) - score(b) || (a.coverage === 'full' ? 0 : 1) - (b.coverage === 'full' ? 0 : 1));
};

// Convert a full-chapter recording into a scheduled verse interval. Offsets in
// the returned track/timings are relative to the clip; mediaStart is absolute.
// A/B subverse boundaries are not supplied by the recording, so keep the verse.
export function clipNarrationTrack(track, chapter) {
  if (!chapter.fromVerse && !chapter.toVerse) return track;
  const number = timing => Number(timing.passage_id.split('.').pop());
  const start = chapter.fromVerse ? track.timings.find(t => number(t) === chapter.fromVerse) : null;
  const end = chapter.toVerse ? track.timings.find(t => number(t) === chapter.toVerse) : null;
  if ((chapter.fromVerse && !start) || (chapter.toVerse && !end)) throw new Error('Missing timing for scheduled verse boundary');
  const startMs = start?.start_ms ?? 0;
  const endMs = Math.min(end?.end_ms ?? track.duration * 1000, track.duration * 1000);
  if (endMs <= startMs) throw new Error('Invalid scheduled verse timing');
  return { ...track, mediaStart: startMs / 1000, mediaEnd: endMs / 1000, duration: (endMs - startMs) / 1000,
    timings: track.timings.filter(t => number(t) >= (chapter.fromVerse || 1) && number(t) <= (chapter.toVerse || Infinity))
      .map(t => ({ ...t, start_ms: Math.max(0, t.start_ms - startMs), end_ms: Math.min(endMs, t.end_ms) - startMs })),
    verses: Object.fromEntries(Object.entries(track.verses).filter(([verse]) => Number(verse) >= (chapter.fromVerse || 1) && Number(verse) <= (chapter.toVerse || Infinity))),
  };
}

export function narrationTrackForItem(tracks, id) {
  const [book, chapter, verse] = id.split('-').map(Number);
  return tracks.findIndex(t => t.book === book && t.chapter === chapter &&
    (!verse || Object.hasOwn(t.verses, verse)));
}
