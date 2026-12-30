import test from 'node:test';
import assert from 'node:assert/strict';
import { locateTime, parseVerses, rankRecordings, verseAt } from '../src/utils/recorded.js';

test('splits passage HTML into verses, across poetry lines, without headings or labels', () => {
  const html =
    '<div><div class="s1">Hannah’s Prayer</div><div class="p"><span class="yv-v" v="1"></span><span class="yv-vlbl">1</span> Hannah prayed:</div>' +
    '<div class="q1">“In the <span class="nd">Lord</span>;</div><div class="q1"><span class="yv-v" v="2"></span><span class="yv-vlbl">2</span> No one &amp; none.</div></div>';
  assert.deepEqual(parseVerses(html), { 1: 'Hannah prayed: “In the Lord;', 2: 'No one & none.' });
});

const timings = [
  { passage_id: '1SA.2.1', start_ms: 3000, end_ms: 13000 },
  { passage_id: '1SA.2.2', start_ms: 13000, end_ms: 23000 },
];

test('finds the verse being said and how far into it', () => {
  assert.equal(verseAt(timings, 1000), null);
  assert.deepEqual(verseAt(timings, 8000), { verse: 1, fraction: 0.5 });
  assert.deepEqual(verseAt(timings, 13000), { verse: 2, fraction: 0 });
  assert.equal(verseAt(timings, 99000).fraction, 1);
});

test('finds the chapter for a moment in the whole reading', () => {
  assert.deepEqual(locateTime([100, 200], 0), { index: 0, offset: 0 });
  assert.deepEqual(locateTime([100, 200], 150), { index: 1, offset: 50 });
  assert.deepEqual(locateTime([100, 200], -10), { index: 0, offset: 0 });
  assert.deepEqual(locateTime([100, 200], 999), { index: 1, offset: 200 });
});

test('decodes numbered characters', () => {
  assert.deepEqual(parseVerses('<span class="yv-v" v="1"></span>&#34;My heart&#x2019;s&#34;'), { 1: '"My heart\u2019s"' });
});

test('prefers the recording of the version being read, then the language default', () => {
  const list = [
    { title: 'Synthetic Voice', bible_ids: [111], coverage: 'full' },
    { title: 'NT only', bible_ids: [89], coverage: 'new_testament' },
    { title: 'NBLA', bible_ids: [103], coverage: 'full' },
    { title: 'NVI', bible_ids: [128], coverage: 'full' },
  ];
  const titles = (id) => rankRecordings(list, id, 'es').map((r) => r.title);
  assert.deepEqual(titles(103), ['NBLA', 'NVI']);
  assert.deepEqual(titles(147), ['NVI', 'NBLA']);
  assert.deepEqual(titles(89), ['NT only', 'NVI', 'NBLA']);
  assert.deepEqual(titles(111), ['NVI', 'NBLA']);
});
