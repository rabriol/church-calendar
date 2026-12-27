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
