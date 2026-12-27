import test from 'node:test';
import assert from 'node:assert';
import { titleWithChurch } from '../src/services/churchLabel.js';

test('adds (NCC) when the church column says ncc', () => {
  assert.strictEqual(titleWithChurch({ title: 'Fall Conference', church: 'ncc' }), 'Fall Conference (NCC)');
  assert.strictEqual(titleWithChurch({ title: 'Fall Conference', church: ' NCC ' }), 'Fall Conference (NCC)');
});

test('does not repeat NCC when the title already says it', () => {
  assert.strictEqual(titleWithChurch({ title: 'NCC Orchestra Concert', church: 'ncc' }), 'NCC Orchestra Concert');
});

test('leaves other events as typed', () => {
  assert.strictEqual(titleWithChurch({ title: 'Santa Ceia', church: 'orangevale' }), 'Santa Ceia');
  assert.strictEqual(titleWithChurch({ title: 'Santa Ceia' }), 'Santa Ceia');
  assert.strictEqual(titleWithChurch({ church: 'ncc' }), '');
});
