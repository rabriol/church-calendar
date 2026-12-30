import test from 'node:test';
import assert from 'node:assert/strict';
import { chaptersOf, isChapterDone, parseReaderHash, toggleChapter, toggleDay, whatsappUrl } from '../src/utils/progress.js';

const day = { date: '2027-03-15', passages: [{ book: 8, from: 2, to: 3 }] };
const [two, three] = chaptersOf(day);
const none = new Set();

test('lists each chapter of the day', () => {
  assert.deepEqual([two, three], [{ book: 8, chapter: 2 }, { book: 8, chapter: 3 }]);
});

test('marking the last open chapter marks the day', () => {
  const first = toggleChapter(day, two, none, none);
  assert.equal(first.read.has(day.date), false);
  assert.equal(isChapterDone(first.read, first.done, day.date, two), true);
  const second = toggleChapter(day, three, first.read, first.done);
  assert.equal(second.read.has(day.date), true);
});

test('unmarking a chapter of a read day keeps the other chapters done', () => {
  const next = toggleChapter(day, two, new Set([day.date]), none);
  assert.equal(next.read.has(day.date), false);
  assert.equal(isChapterDone(next.read, next.done, day.date, two), false);
  assert.equal(isChapterDone(next.read, next.done, day.date, three), true);
});

test('unmarking the day clears its chapters and no other day', () => {
  const done = new Set(['2027-03-15:8-2', '2027-03-16:8-6']);
  const next = toggleDay(day.date, new Set([day.date]), done);
  assert.equal(next.read.size, 0);
  assert.deepEqual([...next.done], ['2027-03-16:8-6']);
});

test('reads the date and the chapter from the address', () => {
  assert.deepEqual(parseReaderHash('#leitura/ler/2027-03-15'), { date: '2027-03-15', chapter: null });
  assert.deepEqual(parseReaderHash('#leitura/ler/2027-03-15/8-3'), { date: '2027-03-15', chapter: '8-3' });
  assert.equal(parseReaderHash('#leitura'), null);
});

test('the WhatsApp link carries the verse and its reference, encoded', () => {
  const url = new URL(whatsappUrl('Deus é amor & luz.', '1 João 4:8', 'Bíblia Livre'));
  assert.equal(url.origin, 'https://wa.me');
  assert.equal(url.searchParams.get('text'), 'Deus é amor & luz.\n\n1 João 4:8 (Bíblia Livre)');
});
