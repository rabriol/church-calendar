// Progress by chapter. `read` holds finished dates; `done` holds "date:book-chapter" of unfinished days.
export const chaptersOf = (day) =>
  day.passages.flatMap(p => Array.from({ length: p.to - p.from + 1 }, (_, i) => {
    const chapter = p.from + i;
    return { book: p.book, chapter,
      ...(chapter === p.from && p.fromVerse ? { fromVerse: p.fromVerse, ...(p.fromPart && { fromPart: p.fromPart }) } : {}),
      ...(chapter === p.to && p.toVerse ? { toVerse: p.toVerse, ...(p.toPart && { toPart: p.toPart }) } : {}),
    };
  }));

// Progress remains one checkbox per chapter on a date, even if the schedule
// returns to that chapter after an intervening passage.
export const chapterUnits = day => [...new Map(chaptersOf(day).map(c => [`${c.book}-${c.chapter}`, c])).values()];
export const isPartialChapter = c => Boolean(c.fromVerse || c.toVerse);
export const verseInRange = (c, verse) => (!c.fromVerse || verse >= c.fromVerse) && (!c.toVerse || verse <= c.toVerse);
export const selectChapterVerses = (chapter, verses) => verses.filter(([verse]) => verseInRange(chapter, Number(verse)));


const keyOf = (date, c) => `${date}:${c.book}-${c.chapter}`;

export const isChapterDone = (read, done, date, c) => read.has(date) || done.has(keyOf(date, c));

export const toggleChapter = (day, chapter, read, done) => {
  const nextRead = new Set(read);
  const nextDone = new Set(done);
  const all = chapterUnits(day);
  // A read day has all its chapters done, even the ones never ticked one by one
  if (nextRead.delete(day.date)) all.forEach((c) => nextDone.add(keyOf(day.date, c)));
  const key = keyOf(day.date, chapter);
  if (!nextDone.delete(key)) nextDone.add(key);
  if (all.every((c) => nextDone.has(keyOf(day.date, c)))) nextRead.add(day.date);
  return { read: nextRead, done: nextDone };
};

export const toggleDay = (date, read, done) => {
  const nextRead = new Set(read);
  if (!nextRead.delete(date)) nextRead.add(date);
  return { read: nextRead, done: new Set([...done].filter((key) => !key.startsWith(`${date}:`))) };
};

// "#leitura/ler/2027-03-15" opens a day; "/8-3" after it opens at that chapter
export const parseReaderHash = (hash) => {
  const match = /^#leitura\/(?:plano\/([a-z0-9-]+)\/)?ler\/(\d{4}-\d{2}-\d{2})(?:\/(\d+-\d+))?(?:\/(ouvir))?$/.exec(hash);
  return match ? { date: match[2], chapter: match[3] || null, ...(match[4] ? { mode: 'listen' } : {}), ...(match[1] ? { planId: match[1] } : {}) } : null;
};

export const whatsappUrl = (verse, reference, translation) =>
  `https://wa.me/?text=${encodeURIComponent(`${verse}\n\n${reference} (${translation})`)}`;
