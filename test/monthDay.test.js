import test from 'node:test';
import assert from 'node:assert/strict';
import { dayKeyInMonth } from '../src/utils/agenda.js';

const event = (date, start, end, extra = {}) => ({ date, _original: { start_date: start, end_date: end }, ...extra });
const roadTrip = event('2027-06-28', '6/28/2027', '7/16/2027');

test('an event sits on its start day in its own month', () => {
  assert.equal(dayKeyInMonth(roadTrip, 2027, 5), '2027-06-28');
});

test('a multi-day event continues on day 1 of the next month', () => {
  assert.equal(dayKeyInMonth(roadTrip, 2027, 6), '2027-07-01');
});

test('it is absent before it starts and after it ends', () => {
  assert.equal(dayKeyInMonth(roadTrip, 2027, 4), null);
  assert.equal(dayKeyInMonth(roadTrip, 2027, 7), null);
});

test('months in the middle of a long event, across years, include it', () => {
  const long = event('2026-12-20', '12/20/2026', '2/3/2027');
  assert.equal(dayKeyInMonth(long, 2027, 0), '2027-01-01');
  assert.equal(dayKeyInMonth(long, 2027, 1), '2027-02-01');
});

test('a single day or recurring occurrence never carries over', () => {
  assert.equal(dayKeyInMonth(event('2027-04-30', '4/30/2027', ''), 2027, 4), null);
  const weekly = event('2027-01-30', '1/2/2027', '1/2/2027', { recurrence_rule: 'FREQ=WEEKLY' });
  assert.equal(dayKeyInMonth(weekly, 2027, 1), null);
});
