import { bibleBooks } from './bibleBooks.js';

const names = new Map(bibleBooks.map((book, index) => [book.names.en, index]));
names.set('Song of Solomon', names.get('Song of Songs'));

// ReadingPlan uses chapter ranges, verse ranges, whole one-chapter books and a rest day.
export function parseReadingPlan(readings, year = 2027) {
  return readings.map((reading, index) => ({
    date: new Date(Date.UTC(year, 0, index + 1)).toISOString().slice(0, 10),
    passages: reading === '(No reading today)' ? [] : reading.split(/,\s*/).map(reference => {
      const match = /^((?:[1-3] )?[A-Za-z ]+?)(?: (\d+)(?::(\d+)([ab])?)?(?:-(\d+)(?::(\d+)([ab])?)?([ab])?)?)?$/.exec(reference);
      if (!match || !names.has(match[1])) throw new Error(`Invalid reading reference: ${reference}`);
      const [, name, first, startVerse, startPart, last, endVerse, endPart, shorthandPart] = match;
      const book = names.get(name);
      const from = Number(first || 1);
      const to = Number(startVerse && last && !endVerse ? from : last || first || bibleBooks[book].chapters);
      const fromVerse = startVerse ? Number(startVerse) : undefined;
      const toVerse = endVerse ? Number(endVerse) : startVerse ? Number(last || startVerse) : undefined;
      if (from < 1 || to < from || to > bibleBooks[book].chapters ||
          (from === to && fromVerse && toVerse < fromVerse)) throw new Error(`Invalid reading range: ${reference}`);
      return { book, from, to,
        ...(fromVerse ? { fromVerse, ...(startPart && { fromPart: startPart }) } : {}),
        ...(toVerse ? { toVerse, ...((endPart || shorthandPart || (!last && startPart)) && { toPart: endPart || shorthandPart || startPart }) } : {}),
      };
    }),
  }));
}
