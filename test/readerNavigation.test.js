import test from 'node:test';
import assert from 'node:assert/strict';
import { readingPlan } from '../src/data/readingPlan2027.js';
import { adjacentReadingDays, readerHref, readerStart, requiresTimedResume } from '../src/utils/readerNavigation.js';

const day = readingPlan[6];
const empty = new Set();

test('daily navigation moves to adjacent plan entries and stops at yearly boundaries', () => {
  const { previous, next } = adjacentReadingDays(readingPlan, day.date);
  assert.equal(previous.date, '2027-01-06');
  assert.equal(next.date, '2027-01-08');
  assert.equal(adjacentReadingDays(readingPlan, readingPlan[0].date).previous, null);
  assert.equal(adjacentReadingDays(readingPlan, readingPlan.at(-1).date).next, null);
  assert.deepEqual(adjacentReadingDays(readingPlan, '2030-01-01'), {previous:null,next:null});
  assert.equal(adjacentReadingDays(readingPlan, '2027-01-31').next.date, '2027-02-01');
});

test('reader opens the planned chapter, saved verse, or explicit valid chapter', () => {
  assert.deepEqual(readerStart(day, false, empty, {}, null), {readAt:'0-20',audioAt:'0-20',chapter:'0-20'});
  const done = new Set(['2027-01-07:0-20']);
  const saved = {read:'0-21-12',audio:'0-22-4'};
  assert.deepEqual(readerStart(day,false,done,saved,null), {readAt:'0-21-12',audioAt:'0-22-4',chapter:'0-21'});
  assert.equal(readerStart(day,false,done,saved,'0-22').readAt,'0-22');
  assert.equal(readerStart(day,false,done,saved,'0-99').readAt,'0-21-12');
  assert.equal(readerStart(day,true,done,saved,null).chapter,'0-20');
  assert.equal(readerStart(day,true,done,saved,'0-22').chapter,'0-22');
});

test('reader navigation preserves existing deep-link format', () => {
  assert.equal(readerHref(day.date), '#leitura/ler/2027-01-07');
  assert.equal(readerHref(day.date,'0-21'), '#leitura/ler/2027-01-07/0-21');
  assert.equal(readerHref(day.date,null,true), '#leitura/ler/2027-01-07/ouvir');
});

test('ordinary reading progress does not force device voice for chapter recordings', () => {
  const readingOnly = {read:'0-21-12'};
  const initial = readerStart(day,false,empty,readingOnly,null);
  assert.equal(initial.audioAt,'0-21-12');
  assert.equal(requiresTimedResume(initial,readingOnly),false);
  const listened = {read:'0-21-12',audio:'0-22-4'};
  assert.equal(requiresTimedResume(readerStart(day,false,empty,listened,null),listened),true);
  assert.equal(requiresTimedResume(readerStart(day,false,empty,listened,'0-21'),listened),false);
  assert.equal(requiresTimedResume(readerStart(day,true,empty,listened,null),listened),false);
  const alreadyRecorded = {read:'0-21-12',audio:'0-21',audioRecording:{source:'kjv',elapsed:120}};
  assert.equal(requiresTimedResume(readerStart(day,false,empty,alreadyRecorded,null),alreadyRecorded),false);
});
