import test from 'node:test';
import assert from 'node:assert/strict';
import { LANGUAGE_KEY, loadLanguageChoice, saveLanguageChoice } from '../src/utils/languageStorage.js';
import { loadPlanChoice, savePlanChoice } from '../src/utils/planStorage.js';
import { initialSiteLanguage } from '../src/utils/siteRoutes.js';
import { planForHash } from '../src/utils/readerNavigation.js';

test('language and plan choices survive a new page and do not overwrite reading progress', () => {
  const data = new Map([['leitura2027.read', '["2027-01-01"]']]);
  globalThis.window = {localStorage:{getItem:key=>data.get(key) ?? null,setItem:(key,val)=>data.set(key,val)}};
  try {
    assert.equal(initialSiteLanguage('',loadLanguageChoice()),'en');
    for (const [language, plan] of [['en','traditional-price'],['es','thematic'],['ro','chronological-price'],['pt','traditional-price']]) {
      saveLanguageChoice(language);
      savePlanChoice(plan);
      assert.equal(initialSiteLanguage('',loadLanguageChoice()),language);
      assert.equal(planForHash('',loadPlanChoice()).id,plan);
      assert.equal(planForHash('#leitura',loadPlanChoice()).id,plan);
    }
    saveLanguageChoice('invalid');
    assert.equal(data.get(LANGUAGE_KEY),'pt');
    assert.equal(data.get('leitura2027.read'),'["2027-01-01"]');
    data.set(LANGUAGE_KEY,'invalid');
    assert.equal(loadLanguageChoice(),null);
  } finally { delete globalThis.window; }
});

test('blocked storage does not prevent choosing a language or a plan', () => {
  globalThis.window = {get localStorage() { throw new Error('blocked'); }};
  try {
    assert.equal(loadLanguageChoice(),null);
    assert.equal(loadPlanChoice(),null);
    assert.equal(initialSiteLanguage('',loadLanguageChoice()),'en');
    assert.doesNotThrow(()=>saveLanguageChoice('ro'));
    assert.doesNotThrow(()=>savePlanChoice('thematic'));
    assert.equal(initialSiteLanguage('?lang=ro',loadLanguageChoice()),'ro');
    assert.equal(planForHash('#leitura/plano/thematic',loadPlanChoice()).id,'thematic');
  } finally { delete globalThis.window; }
});
