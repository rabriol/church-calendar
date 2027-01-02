import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildVersionOptions, orderedLocalVersions, preferredHelloAOVersion, helloAOVersions, formatVersionLabel } from '../src/utils/versionCatalog.js';
import { preferredOnlineIds, externalChapterUrl } from '../src/data/translations.js';

test('prioritizes the requested online editions only from the authorized catalog', () => {
  for (const [language, ids] of Object.entries(preferredOnlineIds)) {
    const online = [
      {id: 9999, abbreviation: 'Other', books: ['GEN']},
      {id: ids[1], abbreviation: 'Second', books: [{id:'GEN'}]},
      {id: ids[0], abbreviation: 'First', books: ['GEN']},
    ];
    const options = buildVersionOptions(language, online, [0]);
    const local = orderedLocalVersions(language)[0];
    const alternate = local || preferredHelloAOVersion(language);
    const expected = alternate ? [alternate.id, ...ids] : ids;
    assert.deepEqual(options.slice(0, expected.length).map(v => v.id), expected);
    if (local) assert.equal(options.filter(v => v.id === local.id).length, 1);
    assert.equal(buildVersionOptions(language, [], [0]).some(v => ids.includes(v.id)), false);
    assert.equal(buildVersionOptions(language, online, [1]).some(v => ids.includes(v.id)), false);
  }
});

test('version labels expand acronyms even when selected and avoid duplicated names', () => {
  for (const [language, expected] of [['pt','NBV - Nova Bíblia Viva'],['en','KJV - King James Version'],['es','RVR1909 - Reina-Valera 1909']]) {
    assert.equal(formatVersionLabel(orderedLocalVersions(language)[0]), expected);
    assert.equal(formatVersionLabel(buildVersionOptions(language, [], [0])[0]), `${expected} (NCC)`);
  }
  assert.equal(formatVersionLabel({id:111,abbreviation:'NIV',title:'NIV'}),'NIV - New International Version');
  assert.equal(formatVersionLabel({id:'local',abbreviation:'Bíblia Livre',title:'Bíblia Livre (NCC)'}),'Bíblia Livre (NCC)');
  assert.equal(formatVersionLabel({id:9999,abbreviation:'XYZ',title:'XYZ'}),'XYZ');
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

 test('all five HelloAO editions are available independently of UI language', () => {
  const editions = ['helloao-ron_wp', 'helloao-cmn_cu1', 'helloao-cmn_cbs', 'helloao-pan_irv', 'helloao-pan_bib'];
  assert.deepEqual(helloAOVersions().map(v => v.id), editions);
  for (const lang of ['pt','en','es','ro']) {
    const options = buildVersionOptions(lang, [], [0, 18, 65]);
    for (const id of editions) assert.equal(options.filter(v => v.id === id).length, 1);
  }
  assert.equal(buildVersionOptions('ro', [], [0])[0].id,'helloao-ron_wp');
  assert.equal(externalChapterUrl(65, 22, 'en', 'helloao-pan_irv'), 'https://ebible.org/pan/copyright.htm');
});
