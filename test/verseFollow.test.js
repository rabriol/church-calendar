import test from 'node:test';
import assert from 'node:assert/strict';
import { recordedVerses, spokenVerses, transcriptScrollTop } from '../src/utils/verseFollow.js';

test('omits spoken chapter introductions but preserves verse order across chapters', () => {
  const items = [
    { id: '0-14', text: 'Chapter 14' },
    { id: '0-14-1', text: 'First' },
    { id: '0-14-2', text: 'Second' },
    { id: '0-15', text: 'Chapter 15' },
    { id: '0-15-1', text: 'Third' },
  ];
  assert.deepEqual(spokenVerses(items), [items[1], items[2], items[4]]);
});

test('uses the recording translation for all verses and preserves IDs across tracks', () => {
  assert.deepEqual(recordedVerses([
    { book: 0, chapter: 14, verses: { 1: 'Recorded first', 2: 'Recorded second' } },
    { book: 0, chapter: 15, verses: { 1: 'Recorded third' } },
  ]), [
    { id: '0-14-1', text: 'Recorded first' },
    { id: '0-14-2', text: 'Recorded second' },
    { id: '0-15-1', text: 'Recorded third' },
  ]);
  assert.deepEqual(recordedVerses(), []);
});

test('centers short verses without shifting when the highlighted word changes', () => {
  const geometry = { height: 220, top: 300, verseHeight: 60 };
  assert.equal(transcriptScrollTop(geometry), 220);
  assert.equal(transcriptScrollTop({ ...geometry, lineTop: 330 }), 220);
});

test('follows the narrated line in long verses and starts on the first line', () => {
  const geometry = { height: 220, top: 300, verseHeight: 300 };
  assert.equal(transcriptScrollTop(geometry), 190);
  assert.equal(transcriptScrollTop({ ...geometry, lineTop: 450, lineHeight: 30 }), 355);
  assert.equal(transcriptScrollTop({ height: 220, top: 0, verseHeight: 60 }), 0);
});
