import test from 'node:test';
import assert from 'node:assert/strict';
import { bibleBooks } from '../src/data/bibleBooks.js';
import { readingPlan } from '../src/data/readingPlan2027.js';
import { dayState, summarize, todayKey, parseStored, toggleDate, formatPassages } from '../src/utils/reading.js';

test('the plan covers every chapter once, in order, over 365 days', () => {
  assert.equal(bibleBooks.length, 66);
  assert.equal(readingPlan.length, 365);
  assert.equal(readingPlan[0].date, '2027-01-01');
  assert.equal(readingPlan.at(-1).date, '2027-12-31');
  const seen = readingPlan.flatMap((d) => d.passages.flatMap((p) => Array.from({ length: p.to - p.from + 1 }, (_, i) => `${p.book}:${p.from + i}`)));
  const all = bibleBooks.flatMap((b, book) => Array.from({ length: b.chapters }, (_, i) => `${book}:${i + 1}`));
  assert.equal(all.length, 1189);
  assert.deepEqual(seen, all);
  assert.ok(readingPlan.every((d) => d.passages.length > 0));
});

test('day states; today is never late', () => {
  const read = new Set(['2027-03-01', '2027-04-01']);
  assert.equal(dayState('2027-03-01', '2027-03-15', read), 'read');
  assert.equal(dayState('2027-04-01', '2027-03-15', read), 'read');
  assert.equal(dayState('2027-03-14', '2027-03-15', read), 'late');
  assert.equal(dayState('2027-03-15', '2027-03-15', read), 'today');
  assert.equal(dayState('2027-03-16', '2027-03-15', read), 'future');
});

test('summary before, during and after 2027', () => {
  const before = summarize(readingPlan, '2026-12-26', new Set());
  assert.deepEqual([before.daysToStart, before.late.length, before.total], [6, 0, 365]);
  const during = summarize(readingPlan, '2027-01-05', new Set(['2027-01-02', '2030-01-01']));
  assert.deepEqual(during.late, ['2027-01-01', '2027-01-03', '2027-01-04']);
  assert.equal(during.read, 1);
  assert.equal(summarize(readingPlan, '2028-02-01', new Set()).late.length, 365);
});

test('simulated today is used only when it is a real date', () => {
  const now = new Date(2026, 11, 26, 22, 0);
  assert.equal(todayKey('?hoje=2027-03-15', now), '2027-03-15');
  for (const bad of ['', '?hoje=abc', '?hoje=2027-02-30', '?hoje=2027-3-1']) assert.equal(todayKey(bad, now), '2026-12-26');
});

test('damaged stored progress reads as empty', () => {
  for (const raw of [null, '', 'x{', '{"a":1}', '5']) assert.equal(parseStored(raw).size, 0);
  assert.deepEqual([...parseStored('["2027-01-01",3]')], ['2027-01-01']);
});

test('toggle does not change the original set', () => {
  const a = new Set();
  const b = toggleDate(a, '2027-01-01');
  assert.deepEqual([a.size, b.size, toggleDate(b, '2027-01-01').size], [0, 1, 0]);
});

test('passages are written with book names', () => {
  assert.equal(formatPassages([{ book: 0, from: 49, to: 50 }, { book: 1, from: 1, to: 1 }], bibleBooks, 'pt'), 'Gênesis 49–50; Êxodo 1');
});
