import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildVersionOptions, orderedLocalVersions } from '../src/utils/versionCatalog.js';
import { preferredOnlineIds, externalChapterUrl } from '../src/data/translations.js';

test('prioritizes the requested online editions only from the authorized catalog', () => {
  for (const [language, ids] of Object.entries(preferredOnlineIds)) {
    const online = [
      {id: 9999, abbreviation: 'Other', books: ['GEN']},
      {id: ids[1], abbreviation: 'Second', books: [{id:'GEN'}]},
      {id: ids[0], abbreviation: 'First', books: ['GEN']},
    ];
    const options = buildVersionOptions(language, online, [0]);
    assert.deepEqual(options.slice(0, language === 'en' ? 3 : 2).map(v => v.id), language === 'en' ? ['local-kjv', ...ids] : ids);
    if (language === 'en') assert.equal(options.filter(v => v.id === 'local-kjv').length, 1);
    assert.equal(buildVersionOptions(language, [], [0]).some(v => ids.includes(v.id)), false);
    assert.equal(buildVersionOptions(language, online, [1]).some(v => ids.includes(v.id)), false);
  }
});

test('local alternatives preserve requested priority and legacy IDs without provider access', () => {
  assert.deepEqual(orderedLocalVersions('pt').map(v => v.id), ['local-nbv', 'local']);
  assert.deepEqual(orderedLocalVersions('en').map(v => v.id), ['local-kjv', 'local-bsb', 'local']);
  assert.equal(buildVersionOptions('en', [], [0], {id:'local-bsb'}).at(0).id, 'local-kjv');
  assert.deepEqual(orderedLocalVersions('es').map(v => v.id), ['local', 'local-vbl']);
  assert.deepEqual(orderedLocalVersions('ro'), []);
});

test('keeps saved selections without duplicates and links to the correct online language and edition', () => {
  const saved = {id: '1608', abbreviation: 'ARA'};
  const online = [{id: 1608, abbreviation: 'ARA', books: ['GEN']}];
  assert.equal(buildVersionOptions('pt', online, [0], saved).filter(v => String(v.id) === saved.id).length,1);
  assert.ok(buildVersionOptions('pt', [], [0], saved).some(v => v.id === saved.id));
  for (const [language, ids] of Object.entries(preferredOnlineIds)) {
    assert.equal(externalChapterUrl(0, 1, language), `https://www.bible.com/bible/${ids[0]}/GEN.1`);
  }
  assert.equal(externalChapterUrl(0, 1, 'pt', 1608), 'https://www.bible.com/bible/1608/GEN.1');
});
