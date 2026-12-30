import test from 'node:test';
import assert from 'node:assert/strict';
import { bibleBooks } from '../src/data/bibleBooks.js';
import { DEFAULT_PLAN_ID, readingPlans, getReadingPlan } from '../src/data/readingPlans.js';
import { thematicPlan, thematicCredit } from '../src/data/thematicPlan2027.js';
import { chaptersOf, parseReaderHash } from '../src/utils/progress.js';
import { readerHref, planDashboardHref, planForHash } from '../src/utils/readerNavigation.js';
import { planStorageKey } from '../src/utils/planStorage.js';
import { loadPosition, savePosition } from '../src/utils/positions.js';
import { getDashboardStrings } from '../src/i18n/readingDashboardStrings.js';

test('all annual plans contain 365 consecutive dates and all Bible chapters in the original schedule', () => {
  const expected = bibleBooks.flatMap((b, book) => Array.from({length:b.chapters}, (_,i) => `${book}-${i+1}`)).sort();
  for (const plan of readingPlans) {
    assert.equal(plan.days.length,365);
    assert.deepEqual(plan.days.map(d => d.date), Array.from({length:365},(_,i)=>new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10)));
    const actual = plan.days.flatMap(chaptersOf).map(c=>`${c.book}-${c.chapter}`);
    assert.deepEqual([...new Set(actual)].sort(), expected);
    if (plan.kind !== 'chronological') assert.equal(actual.length, expected.length);
  }
  assert.equal(thematicPlan[0].passages.length,3);
  assert.deepEqual(thematicPlan[0].passages, [
    {book:0,from:1,to:2}, {book:18,from:8,to:8}, {book:57,from:1,to:1},
  ]);
  assert.deepEqual(thematicPlan.at(-1).passages, [
    {book:26,from:12,to:12},{book:39,from:28,to:28},{book:18,from:145,to:145},
  ]);
  assert.match(thematicCredit,/2009 Craig J\. DesJardins/);
});
test('exactly three plans and historical itinerary preserve all chapters', () => {
  assert.deepEqual(readingPlans.map(plan => plan.id), ['traditional-price', 'thematic', 'chronological-price']);
  assert.equal(getReadingPlan('traditional').sample, undefined);
  const sequence = getReadingPlan('chronological-price').days.flatMap(chaptersOf);
  const index = (book, chapter = 1) => sequence.findIndex(c => c.book === book && c.chapter === chapter);
  assert.ok(index(17) < index(1)); // Job before the Exodus in this itinerary
  assert.ok(index(25) < index(14)); // exile before return
  assert.ok(index(39) < index(43)); // Matthew before Acts; Battle places John near his later writings
  assert.equal(sequence.at(-1).book, 65);
  const hash = readerHref('2027-01-01', '0-1', true, 'chronological');
  assert.equal(planForHash(hash, 'traditional').id, 'chronological');
  assert.equal(planStorageKey('chronological', 'read'), 'leitura2027.chronological.read');
});

test('plan-aware routes select the correct schedule, with backwards compatible traditional links', () => {
  const theme = readerHref('2027-01-01','57-1',true,'thematic');
  assert.equal(theme,'#leitura/plano/thematic/ler/2027-01-01/57-1/ouvir');
  assert.deepEqual(parseReaderHash(theme),{date:'2027-01-01',chapter:'57-1',mode:'listen',planId:'thematic'});
  assert.equal(planForHash(theme,'traditional').id,'thematic');
  assert.equal(planForHash('#leitura/ler/2027-01-01','thematic').id,'traditional');
  assert.equal(planForHash('#leitura','thematic').id,'thematic');
  assert.equal(planForHash(planDashboardHref('traditional'),'thematic').id,'traditional');
  assert.equal(getReadingPlan('unknown').id,DEFAULT_PLAN_ID);
});
test('progress storage isolates plan IDs and preserves the legacy keys', () => {
  for (const field of ['read','chapters','position']) {
    assert.equal(planStorageKey('traditional',field),`leitura2027.${field}`);
    assert.equal(planStorageKey('chronological',field),`leitura2027.chronological.${field}`);
    assert.equal(planStorageKey('thematic',field),`leitura2027.thematic.${field}`);
  }
  const store = new Map();
  globalThis.window = {localStorage:{ getItem:key=>store.get(key)??null, setItem:(key,value)=>store.set(key,value) }};
  try {
    savePosition('2027-01-01',{read:'0-2-3'},'traditional');
    savePosition('2027-01-01',{read:'57-1-4'},'thematic');
    savePosition('2027-01-01',{read:'0-3-2'},'chronological');
    assert.equal(loadPosition('2027-01-01','traditional').read,'0-2-3');
    assert.equal(loadPosition('2027-01-01','thematic').read,'57-1-4');
    assert.equal(loadPosition('2027-01-01','chronological').read,'0-3-2');
  } finally {
    delete globalThis.window;
  }
});
test('all plan names and descriptions are available in every supported language', () => {
  for (const language of ['pt','en','es','ro']) {
    const strings=getDashboardStrings(language);
    for (const plan of readingPlans) {
      assert.ok(strings.planNames[plan.kind]);
      assert.ok(strings.planDescriptions[plan.kind]);
    }
  }
});
