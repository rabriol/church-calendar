import test from 'node:test';
import assert from 'node:assert/strict';
import { parseEventTabGids, fetchRowsFromTabs } from '../src/services/eventTabs.js';

test('reads the gid of every configured tab', () => {
  assert.deepEqual(parseEventTabGids('2026:0,2027:55'), [0, 55]);
});

test('falls back to the first tab when nothing is usable', () => {
  assert.deepEqual(parseEventTabGids(''), [0]);
  assert.deepEqual(parseEventTabGids(undefined), [0]);
  assert.deepEqual(parseEventTabGids('lixo'), [0]);
});

test('a mistyped item is skipped, keeping the good ones', () => {
  assert.deepEqual(parseEventTabGids('2026:0,2027;55'), [0]);
});

test('shows the tabs that loaded when one fails', async () => {
  const rows = await fetchRowsFromTabs([0, 55], async (gid) => {
    if (gid === 55) throw new Error('boom');
    return [{ row_id: 'A' }];
  });
  assert.deepEqual(rows, [{ row_id: 'A' }]);
});

test('joins every tab in order', async () => {
  const rows = await fetchRowsFromTabs([0, 55], async (gid) => [{ gid }]);
  assert.deepEqual(rows, [{ gid: 0 }, { gid: 55 }]);
});

test('rejects when every tab fails', async () => {
  await assert.rejects(fetchRowsFromTabs([0, 55], async () => { throw new Error('boom'); }), /boom/);
});
