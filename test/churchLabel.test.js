import test from 'node:test';
import assert from 'node:assert/strict';
import { titleWithChurch } from '../src/services/churchLabel.js';

test('the dedicated church field replaces redundant event-title suffixes', () => {
  for (const [church, label] of [['ncc','NCC'],['orangevale','Orangevale'],['lakeside','Lakeside'],['plymouth-spanish','Plymouth Spanish']]) {
    assert.equal(titleWithChurch({title:'Young People’s Meeting',church}),'Young People’s Meeting');
    assert.equal(titleWithChurch({title:`Young People’s Meeting (${label})`,church}),'Young People’s Meeting');
  }
  assert.equal(titleWithChurch({title:'Fall Conference (NCC)',church:' NCC '}),'Fall Conference');
});

test('preserves official names and non-redundant qualifiers', () => {
  assert.equal(titleWithChurch({ title: 'NCC Orchestra Concert', church: 'ncc' }), 'NCC Orchestra Concert');
  assert.equal(titleWithChurch({ title: 'Adore Him (NCC Orchestra)', church: 'ncc' }), 'Adore Him (NCC Orchestra)');
  assert.equal(titleWithChurch({ title: 'Service (Lakeside)', church: 'orangevale' }), 'Service (Lakeside)');
  assert.equal(titleWithChurch({ title: 'Santa Ceia', church: 'orangevale' }), 'Santa Ceia');
  assert.equal(titleWithChurch({ title: 'Santa Ceia' }), 'Santa Ceia');
  assert.equal(titleWithChurch({ church: 'ncc' }), '');
});
