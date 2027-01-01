import test from 'node:test';
import assert from 'node:assert/strict';
import { formatUSD, hasFundraiserProgress, fundraiserPercent } from '../src/utils/agenda.js';

test('fundraiser totals keep cents, reject missing/nonfinite figures and preserve real zero', () => {
  assert.equal(formatUSD(1902.4), '$1,902.40');
  assert.equal(formatUSD(2500), '$2,500');
  for (const current of [null, undefined, NaN, Infinity, -1]) {
    assert.equal(hasFundraiserProgress({fundraiserGoal:2500,fundraiserCurrent:current}), false);
  }
  assert.equal(hasFundraiserProgress({fundraiserGoal:Infinity,fundraiserCurrent:0}), false);
  assert.equal(hasFundraiserProgress({fundraiserGoal:2500,fundraiserCurrent:0}), true);
  assert.equal(fundraiserPercent({fundraiserGoal:2500,fundraiserCurrent:0}), 0);
  assert.equal(fundraiserPercent({fundraiserGoal:2500,fundraiserCurrent:3000}), 100);
});
