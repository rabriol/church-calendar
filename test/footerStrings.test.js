import test from 'node:test';
import assert from 'node:assert/strict';
import { getFooterStrings } from '../src/i18n/footerStrings.js';
import { getReadingStrings } from '../src/i18n/readingStrings.js';

test('shared footer has navigation and accessible labels for all supported languages', () => {
  for (const language of ['pt','en','es','ro']) {
    const f = getFooterStrings(language);
    assert.ok(f.navigation && f.churchWebsite && f.footer);
    assert.ok(getReadingStrings(language).tabAgenda && getReadingStrings(language).tabReading);
  }
  assert.deepEqual(getFooterStrings('unsupported'),getFooterStrings('pt'));
});
