import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildVersionOptions, orderedLocalVersions, preferredHelloAOVersion, helloAOVersions, formatVersionLabel, buildGroupedVersionOptions, resolveStoredVersion, versionValue, versionIdentity } from '../src/utils/versionCatalog.js';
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

test('HelloAO editions are limited to their own language, including stale saved selections', () => {
  const grouped = {pt:[],en:[],es:[],ro:['helloao-ron_wp'],zh:['helloao-cmn_cu1','helloao-cmn_cbs'],pa:['helloao-pan_irv','helloao-pan_bib']};
  for(const [language,ids] of Object.entries(grouped)) {
    const options = buildVersionOptions(language, [], [0,18,65], {id:'helloao-pan_bib'});
    assert.deepEqual(options.filter(v => v.id.startsWith('helloao-')).map(v=>v.id),ids);
    if(ids.length) assert.equal(options[0].id,ids[0]);
    if(['zh','pa'].includes(language)) assert.deepEqual(buildVersionOptions(language,[{id:1,title:'English'}],[0],{id:1}).map(v=>v.id),ids);
  }
  assert.equal(helloAOVersions().length,5);
  assert.equal(externalChapterUrl(65,22,'pa','helloao-pan_irv'),'https://ebible.org/pan/copyright.htm');
});


test('groups every installed scripture edition, puts UI language first and disambiguates legacy local IDs',()=>{
  const options=buildGroupedVersionOptions('pt',{},[0,18,65]);
  const expected=['Português','English','Español','Română','Mandarin / 中文','Punjabi / ਪੰਜਾਬੀ'];
  assert.deepEqual([...new Set(options.map(v=>v.group))],expected);
  assert.equal(options[0].value,'local-nbv');
  assert.equal(options.find(v=>v.language==='pt'&&v.id==='local').value,'local');
  assert.equal(options.find(v=>v.language==='en'&&v.id==='local').value,'local-en');
  assert.equal(options.find(v=>v.language==='es'&&v.id==='local').value,'local-es');
  assert.equal(new Set(options.map(v=>v.value)).size,options.length);
  assert.equal(options.filter(v=>v.language==='zh').length,2);
  assert.equal(options.filter(v=>v.language==='pa').length,2);
  const online=buildGroupedVersionOptions('en',{es:[{id:149,abbreviation:'RVR',books:['GEN']}],pt:[{id:129,abbreviation:'NVI',books:['GEN']}]},[0]);
  assert.equal(online.find(v=>v.id===149).language,'es');
  assert.equal(online.find(v=>v.id===129).language,'pt');
});

test('restores a different-language version without ambiguity and preserves old preferences',()=>{
  const es=resolveStoredVersion('en',{id:'local',language:'es'});
  assert.equal(es.language,'es'); assert.equal(versionIdentity(es),'es:local'); assert.equal(versionValue(es,'en'),'local-es');
  assert.equal(resolveStoredVersion('pt',{id:'local'}).language,'pt');
  assert.equal(resolveStoredVersion('pt',{id:'helloao-cmn_cu1'}).language,'zh');
  assert.equal(resolveStoredVersion('en',{id:'local-nbv'}).language,'pt');
  assert.equal(resolveStoredVersion('en',{id:149,language:'es'},true).language,'es');
  assert.equal(resolveStoredVersion('en',{id:149,language:'es'},false),null);
});
