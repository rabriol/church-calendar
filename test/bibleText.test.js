import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bibleBooks } from '../src/data/bibleBooks.js';

const load = (lang, book) => JSON.parse(readFileSync(new URL(`../public/bible/${lang}/${book}.json`, import.meta.url)));

test('every language has all books with the expected chapters and no empty chapter', () => {
  for (const lang of ['pt', 'en', 'es']) {
    bibleBooks.forEach((book, index) => {
      const chapters = load(lang, index);
      assert.equal(chapters.length, book.chapters, `${lang} ${book.names.en}`);
      assert.ok(chapters.every((verses) => verses.length && verses.every(([n, text]) => n > 0 && text)), `${lang} ${book.names.en}`);
    });
  }
});

test('books are in the canonical order', () => {
  assert.match(load('pt', 0)[0][0][1], /princípio/);
  assert.match(load('en', 42)[2].find(([n]) => n === 16)[1], /God so loved/);
  assert.match(load('es', 65)[0][0][1], /revelaci[oó]n/i);
});
