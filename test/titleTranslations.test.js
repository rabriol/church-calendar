import test from 'node:test';
import assert from 'node:assert/strict';
import { titleTranslations, translateTitle } from '../src/i18n/titleTranslations.js';

test('a Portuguese title is translated without the translation service', () => {
  assert.equal(translateTitle('Santa Ceia', 'en'), 'Holy Communion');
  assert.equal(translateTitle('Santa Ceia', 'pt'), 'Santa Ceia');
});

test('an English title is translated to Portuguese and kept in English', () => {
  assert.equal(translateTitle("Men's Retreat", 'pt'), 'Retiro dos Homens');
  assert.equal(translateTitle("Men's Retreat", 'en'), "Men's Retreat");
});

test('the (NCC) label added by the app is preserved', () => {
  assert.equal(translateTitle("Men's Retreat (NCC)", 'es'), 'Retiro de Hombres (NCC)');
});

test('repeated spaces do not hide a title', () => {
  assert.equal(translateTitle("NCC Women's Retreat  - Just As I Am", 'en'), "NCC Women's Retreat  - Just As I Am");
  assert.match(translateTitle("NCC Women's Retreat  - Just As I Am", 'pt'), /Retiro/);
});

test('an unknown title returns null', () => {
  assert.equal(translateTitle('Evento Novo', 'en'), null);
  assert.equal(translateTitle('constructor', 'en'), null);
});

test('every entry covers three languages; the fourth is the title as typed', () => {
  for (const [title, entry] of Object.entries(titleTranslations)) {
    const languages = Object.keys(entry);
    assert.equal(languages.length, 3, title);
    assert.ok(languages.every((l) => ['pt', 'en', 'es', 'ro'].includes(l) && entry[l]), title);
  }
});


test('January newsletter events have fixed translations in all Calendar languages',()=>{
  const titles=["Young People's Meeting",'VBS 2027: Case File: CREATION','Church Officers Training Day','Lakeside Church','Plymouth Spanish Church','Time announced in the NCC Weekly Newsletter (January 1, 2027). End time not announced.'];
  for(const title of titles)for(const lang of ['pt','en','es','ro'])assert.ok(translateTitle(title,lang),`${title} / ${lang}`);
  const schedule='10:00 AM – Leaders, Treasurers, Secretaries\n12:30 PM – Lunch (provided for all attendees)\n2:00 PM – Ordained Personnel & Deaconesses, Church Department Leaders\n4:00 PM – Sabbath School Workshop\nEnd time not announced.';
  assert.equal(translateTitle(schedule,'en'),schedule);
  for(const lang of ['pt','es','ro']) {const translated=translateTitle(schedule,lang); assert.ok(translated); assert.equal(translated.split('\n').length,5);}
  assert.match(translateTitle("Young People's Meeting",'es'),/Jóvenes/);
});
