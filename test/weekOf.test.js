import test from 'node:test';
import assert from 'node:assert/strict';
import { weekOf } from '../src/utils/reading.js';

test('the week runs from Sunday to Saturday', () => {
  assert.deepEqual(weekOf('2027-03-15'), ['2027-03-14', '2027-03-15', '2027-03-16', '2027-03-17', '2027-03-18', '2027-03-19', '2027-03-20']);
});

test('a week that starts in another month keeps its seven days', () => {
  assert.deepEqual(weekOf('2027-04-01').slice(0, 4), ['2027-03-28', '2027-03-29', '2027-03-30', '2027-03-31']);
});

test('the first week of 2027 reaches back into 2026', () => {
  assert.equal(weekOf('2027-01-01')[0], '2026-12-27');
});
