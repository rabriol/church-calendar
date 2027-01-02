import test from 'node:test';
import assert from 'node:assert/strict';
import { siteForLocation, redirectForLocation, tabHref, initialSiteLanguage, languageSelectionUrl } from '../src/utils/siteRoutes.js';
const loc=url=>new URL(url);
test('production host selects its own area at the root without mounting another area',()=>{
  assert.equal(siteForLocation(loc('https://calendar.sdarmorangevale.com/')),'agenda');
  assert.equal(siteForLocation(loc('https://bible.sdarmorangevale.com/')),'leitura');
  assert.equal(redirectForLocation(loc('https://bible.sdarmorangevale.com/')),null);
  assert.equal(redirectForLocation(loc('https://calendar.sdarmorangevale.com/')),null);
});
test('cross-host links retain deep links and query values',()=>{
  const link=loc('https://calendar.sdarmorangevale.com/?lang=es#leitura/plano/thematic/ler/2027-01-01/0-1/ouvir');
  assert.equal(redirectForLocation(link),'https://bible.sdarmorangevale.com/?lang=es#leitura/plano/thematic/ler/2027-01-01/0-1/ouvir');
  assert.equal(redirectForLocation(loc('https://bible.sdarmorangevale.com/#agenda')),'https://calendar.sdarmorangevale.com/#agenda');
  assert.equal(redirectForLocation(loc('https://bible.sdarmorangevale.com/#evento=abc%201')),'https://calendar.sdarmorangevale.com/#evento=abc%201');
  assert.equal(tabHref('leitura',loc('https://calendar.sdarmorangevale.com/'),'ro'),'https://bible.sdarmorangevale.com/?lang=ro#leitura');
  assert.equal(tabHref('agenda',loc('https://bible.sdarmorangevale.com/'),'pt'),'https://calendar.sdarmorangevale.com/?lang=pt#agenda');
  assert.equal(initialSiteLanguage('?lang=ro'),'ro');
  assert.equal(initialSiteLanguage('?lang=invalid'),'en');
});
test('localhost and GitHub Pages preserve the original hash navigation',()=>{
  for(const base of ['http://localhost:5173/church-calendar/','https://rabriol.github.io/church-calendar/']){
    assert.equal(siteForLocation(loc(base)),'agenda');
    assert.equal(siteForLocation(loc(base+'#leitura')),'leitura');
    assert.equal(redirectForLocation(loc(base+'#leitura')),null);
    assert.equal(tabHref('leitura',loc(base),'en'),'#leitura');
  }
});

test('saved language is restored from bare URLs; explicit cross-host language takes precedence',()=>{
  for(const lang of ['pt','en','es','ro']) {
    assert.equal(initialSiteLanguage('',lang),lang);
    assert.equal(initialSiteLanguage('?lang=invalid',lang),lang);
    assert.equal(initialSiteLanguage(`?lang=${lang}`,'es'),lang);
  }
  assert.equal(initialSiteLanguage('', 'invalid'),'en');
  assert.equal(initialSiteLanguage('', null),'en');
  assert.equal(initialSiteLanguage(''),'en');
  assert.equal(languageSelectionUrl(loc('https://bible.sdarmorangevale.com/?lang=en&hoje=2027-01-01#leitura/plano/thematic'),'pt'),'https://bible.sdarmorangevale.com/?lang=pt&hoje=2027-01-01#leitura/plano/thematic');
  assert.equal(languageSelectionUrl(loc('https://bible.sdarmorangevale.com/#leitura'),'es'),null);
});

test('scripture-only languages are not allowed as interface locales',()=>{
  assert.equal(tabHref('agenda',loc('https://bible.sdarmorangevale.com/'),'pa'),'https://calendar.sdarmorangevale.com/#agenda');
  assert.equal(initialSiteLanguage('?lang=zh','pt'),'pt');
  assert.equal(initialSiteLanguage('?lang=pa','pa'),'en');
  assert.equal(tabHref('leitura',loc('https://calendar.sdarmorangevale.com/'),'ro'),'https://bible.sdarmorangevale.com/?lang=ro#leitura');
});
