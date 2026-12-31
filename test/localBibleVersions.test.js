import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { localTexts, localText, additionalBibleTexts } from '../src/data/translations.js';
import { bibleBooks } from '../src/data/bibleBooks.js';

test('local catalog preserves legacy IDs and adds independent authorized versions', () => {
  for (const [language,id] of [['pt','local-nbv'],['en','local-kjv'],['es','local-vbl']]) {
    assert.equal(localTexts(language)[0].id,'local');
    assert.equal(localTexts(language).length,language === 'en' ? 3 : 2);
    assert.ok(localText(language,id)?.source);
  }
  assert.equal(localTexts('ro').length,0); // BTF remains unavailable locally until licensed
});

for (const [language, versions] of Object.entries(additionalBibleTexts)) {
  for (const version of versions) test(`${language} ${version.id} has all 66 books and expected chapters`, () => {
    let count = 0;
    for (let book = 0; book < bibleBooks.length; book++) {
      const chapters = JSON.parse(readFileSync(new URL(`../public/bible/${version.dir}/${book}.json`,import.meta.url),'utf8'));
      assert.equal(chapters.length,bibleBooks[book].chapters);
      for(const verses of chapters) {
        assert.ok(verses.length);
        let previous = 0;
        for (const [n, text] of verses) {
          assert.ok(Number.isInteger(n) && n > previous);
          assert.ok(typeof text === 'string' && text.trim());
          previous = n;
          count++;
        }
      }
    }
    assert.ok(count > 30000);
  });
}
