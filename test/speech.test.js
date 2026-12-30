import test from 'node:test';
import assert from 'node:assert/strict';
import { formatClock, locate, speechProgress, splitWords, wordAt, wordStart } from '../src/utils/speech.js';

const lengths = [100, 200, 100];

test('nothing started is zero of the estimated total', () => {
  assert.deepEqual(speechProgress(lengths, null, 0, 10), { elapsed: 0, total: 40, fraction: 0 });
});

test('progress adds the finished items to the time inside the current one', () => {
  assert.deepEqual(speechProgress(lengths, 1, 5, 10), { elapsed: 15, total: 40, fraction: 0.375 });
});

test('a slow voice does not run past the current item', () => {
  assert.equal(speechProgress(lengths, 1, 99, 10).elapsed, 30);
});

test('empty text does not divide by zero', () => {
  assert.equal(speechProgress([], null, 0, 10).fraction, 0);
});

test('formats minutes and seconds', () => {
  assert.equal(formatClock(0), '0:00');
  assert.equal(formatClock(65.4), '1:05');
});

test('finds the item and the character for a moment in time', () => {
  assert.deepEqual(locate(lengths, 0, 10), { index: 0, offset: 0 });
  assert.deepEqual(locate(lengths, 15, 10), { index: 1, offset: 50 });
});

test('a jump outside the text stays inside it', () => {
  assert.deepEqual(locate(lengths, -10, 10), { index: 0, offset: 0 });
  assert.deepEqual(locate(lengths, 999, 10), { index: 2, offset: 99 });
});

test('a jump lands on the start of a word', () => {
  assert.equal(wordStart('no princípio criou', 8), 3);
  assert.equal(wordStart('no princípio criou', 3), 3);
  assert.equal(wordStart('princípio', 4), 0);
});

test('splits a verse into words that know where they start', () => {
  assert.deepEqual(splitWords('no princípio  criou'), [{ text: 'no', start: 0 }, { text: 'princípio', start: 3 }, { text: 'criou', start: 14 }]);
});

test('finds the word being spoken', () => {
  const words = splitWords('no princípio criou');
  assert.equal(wordAt(words, null), -1);
  assert.equal(wordAt(words, 0), 0);
  assert.equal(wordAt(words, 8), 1);
  assert.equal(wordAt(words, 999), 2);
});
