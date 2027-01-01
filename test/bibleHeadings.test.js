import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { localTexts } from '../src/data/translations.js';
import { parseVerses, parseSectionHeadings } from '../src/utils/recorded.js';

const load = path => JSON.parse(readFileSync(new URL(`../public/bible/${path}`, import.meta.url)));
const expected = {'en-bsb': 3123, 'pt-nbv': 23, 'en-kjv': 22, en: 5};
test('original metadata has valid ordered local verse anchors in each edition', () => {
  const editions = ['pt','en','es','ro'].flatMap(localTexts);
  assert.deepEqual(editions.filter(v => v.sectionHeadings).map(v => v.dir).sort(), Object.keys(expected).sort());
  for (const [dir, count] of Object.entries(expected)) {
    let found = 0;
    for (const [book, chapters] of Object.entries(load(`${dir}/headings.json`))) {
      const text = load(`${dir}/${book}.json`);
      for (const [chapter, rows] of Object.entries(chapters)) {
        const verses = new Set(text[Number(chapter)-1].map(([n]) => n));
        let previous = 0;
        for (const [n, title, style] of rows) {
          assert.ok(verses.has(n), `${dir} ${book} ${chapter}:${n}`);
          assert.ok(n >= previous && title.trim());
          assert.match(style, /^(?:s[1-4]?|ms[1-3]?|qa)$/);
          previous = n;
          found++;
        }
      }
    }
    assert.equal(found, count, dir);
  }
});
test('headings are edition-specific, including mid-chapter subheadings', () => {
  const bsb = load('en-bsb/headings.json');
  assert.deepEqual(bsb[0][1].slice(0,2), [[1,'The Creation','s1'],[3,'The First Day','s2']]);
  assert.equal(load('pt-nbv/headings.json')[0], undefined); // NBV source does not title Genesis
  assert.deepEqual(load('pt-nbv/headings.json')[19][10], [[1,'Provérbios de Salomão','s1']]);
  assert.equal(load('en-kjv/headings.json')[0], undefined);
});
test('online section titles remain separate from the verses and notes', () => {
  const html = '<div class="s1">A &amp; B</div><div class="p"><span class="yv-v" v="1"></span><span class="yv-vlbl">1</span>One.</div>' +
    '<div class="r">Parallel reference</div><div class="s2">A <span class="it">second</span>\nheading</div>' +
    '<div class="p"><span class="yv-v" v="2"></span>Two.</div><div class="s1">Unattached title</div>';
  assert.deepEqual(parseSectionHeadings(html), [[1,'A & B','s1'],[2,'A second heading','s2']]);
  assert.deepEqual(parseVerses(html), {1:'One.',2:'Two.'});
});
