import test from 'node:test';
import assert from 'node:assert/strict';
import { pageCount, pageOfOffset } from '../src/utils/pages.js';

test('counts screenfuls, including a last half-filled one', () => {
  assert.equal(pageCount(300, 300, 40), 1);
  assert.equal(pageCount(640, 300, 40), 2);
  // two columns of 130: three columns of text still need a second page
  assert.equal(pageCount(470, 300, 40), 2);
});

test('finds the page of a verse from where it sits', () => {
  assert.equal(pageOfOffset(0, 300, 40, 1), 0);
  assert.equal(pageOfOffset(340, 300, 40, 1), 1);
  assert.equal(pageOfOffset(170, 300, 40, 2), 0);
  assert.equal(pageOfOffset(339.6, 300, 40, 2), 1);
});
