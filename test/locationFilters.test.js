import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLocations, readLocations, toggleLocation, matchesLocation, locationFilterUrl } from '../src/utils/locationFilters.js';

test('location selections are independent and All clears or replaces the selection', () => {
  assert.deepEqual(toggleLocation([], 'orangevale'), ['orangevale']);
  assert.deepEqual(toggleLocation(['orangevale'], 'ncc'), ['orangevale','ncc']);
  assert.deepEqual(toggleLocation(['orangevale','ncc'], 'orangevale'), ['ncc']);
  assert.deepEqual(toggleLocation(['ncc'], 'ncc'), []);
  assert.deepEqual(toggleLocation(['orangevale','ncc'], 'lakeside'), ['orangevale','ncc','lakeside']);
  assert.deepEqual(toggleLocation(['orangevale','ncc','lakeside'], 'ncc'), ['orangevale','lakeside']);
  assert.deepEqual(toggleLocation(['orangevale','ncc','lakeside'], 'all'), []);
  assert.deepEqual(toggleLocation(['orangevale','ncc'], 'all'), []);
  assert.equal(matchesLocation(['orangevale','ncc'], 'ncc'), true);
  assert.equal(matchesLocation(['orangevale','ncc'], 'lakeside'), false);
  assert.equal(matchesLocation([], 'lakeside'), true);
});

test('the shared URL restores valid locations and ignores unknown, repeated and invalid values', () => {
  assert.deepEqual(readLocations('?locations=ncc,orangevale,ncc,unknown'), ['orangevale','ncc']);
  assert.deepEqual(readLocations('?locations=NCC&locations=orangevale'), ['orangevale','ncc']);
  assert.deepEqual(readLocations('?locations=unknown'), []);
  assert.deepEqual(readLocations(''), []);
  assert.deepEqual(normalizeLocations(['lakeside','ncc','orangevale']), ['orangevale','ncc','lakeside']);
});

test('changing filters retains language, date query and event deep link unless explicitly closed', () => {
  const original = new URL('https://calendar.sdarmorangevale.com/?lang=es&hoje=2027-01-07#evento=E-1');
  const selected = new URL(locationFilterUrl(original,['ncc','orangevale']));
  assert.equal(selected.searchParams.get('lang'),'es');
  assert.equal(selected.searchParams.get('hoje'),'2027-01-07');
  assert.equal(selected.hash,'#evento=E-1');
  assert.deepEqual(readLocations(selected.search),['orangevale','ncc']);
  const cleared = new URL(locationFilterUrl(selected,[],'#agenda'));
  assert.equal(cleared.searchParams.has('locations'),false);
  assert.equal(cleared.hash,'#agenda');
});

test('all three explicit locations are preserved when a URL is shared or reopened', () => {
  const base = new URL('https://calendar.sdarmorangevale.com/?lang=pt');
  const selection = ['orangevale','ncc','lakeside'];
  const url = new URL(locationFilterUrl(base, selection));
  assert.equal(url.searchParams.get('locations'), selection.join(','));
  assert.deepEqual(readLocations(url.search), selection);
  assert.deepEqual(toggleLocation(readLocations(url.search),'lakeside'), ['orangevale','ncc']);
});

test('Lakeside and Plymouth Spanish are independent filters, including shared URLs',()=>{
  assert.deepEqual(readLocations('?locations=plymouth-spanish,lakeside'),['lakeside','plymouth-spanish']);
  assert.deepEqual(toggleLocation(['lakeside'],'plymouth-spanish'),['lakeside','plymouth-spanish']);
  assert.equal(matchesLocation(['plymouth-spanish'],'lakeside'),false);
  assert.equal(matchesLocation(['plymouth-spanish'],'plymouth-spanish'),true);
});
