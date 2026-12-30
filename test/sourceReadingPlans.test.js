import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { bibleBooks } from '../src/data/bibleBooks.js';
import { traditionalSourcePlan } from '../src/data/traditionalSourcePlan2027.js';
import { chronologicalSourcePlan } from '../src/data/chronologicalSourcePlan2027.js';
import { chaptersOf, chapterUnits, selectChapterVerses, toggleChapter } from '../src/utils/progress.js';
import { formatPassages, summarize } from '../src/utils/reading.js';
import { getResumeDay, dayProgress } from '../src/utils/readingDashboard.js';
import { readerStart, adjacentReadingDays, planForHash } from '../src/utils/readerNavigation.js';
import { migratePlanProgress, initializePlanProgress } from '../src/utils/planMigration.js';
import { getReadingPlan, DEFAULT_PLAN_ID } from '../src/data/readingPlans.js';
import { clipNarrationTrack, narrationTrackForItem, verseAt } from '../src/utils/recorded.js';

test('Into Thy Word source preserves the original day schedule and excludes December 31 rest day from overdue', () => {
  assert.equal(formatPassages(traditionalSourcePlan[1].passages,bibleBooks,'pt'),'Gênesis 4–7');
  assert.equal(formatPassages(traditionalSourcePlan[4].passages,bibleBooks,'pt'),'Gênesis 17–19');
  const rest = traditionalSourcePlan.at(-1);
  assert.equal(rest.date,'2027-12-31');
  assert.deepEqual(rest.passages,[]);
  assert.equal(summarize(traditionalSourcePlan,'2028-01-01',new Set()).total,364);
  const read = new Set(traditionalSourcePlan.slice(0,-1).map(d=>d.date));
  assert.equal(summarize(traditionalSourcePlan,'2028-01-01',read).late.length,0);
  assert.equal(getResumeDay(traditionalSourcePlan,'2027-12-31',read,new Set(),{}),null);
  assert.equal(adjacentReadingDays(traditionalSourcePlan,'2027-12-30').next,null);
  assert.equal(readerStart(rest,false,new Set(),{},null).chapter,null);
});

test('chronological source covers all local English verses; only intentional a/b verse is shared', () => {
  const books = bibleBooks.map((_,i)=>JSON.parse(fs.readFileSync(new URL(`../public/bible/en/${i}.json`,import.meta.url))));
  const expected = new Set(books.flatMap((b,i)=>b.flatMap((verses,j)=>verses.map(([v])=>`${i}-${j+1}-${v}`))));
  const actual = new Map();
  for(const day of chronologicalSourcePlan) for(const c of chaptersOf(day)) {
    const verses=selectChapterVerses(c,books[c.book][c.chapter-1]);
    assert.ok(verses.length);
    for (const [v] of verses) {
      const key=`${c.book}-${c.chapter}-${v}`;
      actual.set(key,(actual.get(key)||0)+1);
    }
  }
  assert.deepEqual([...actual.keys()].sort(),[...expected].sort());
  assert.deepEqual([...actual].filter(([,n])=>n!==1),[['43-20-3',2]]);
  assert.equal(formatPassages(chronologicalSourcePlan[16].passages,bibleBooks,'pt'),'Gênesis 25–27:29');
  assert.equal(formatPassages(chronologicalSourcePlan[17].passages,bibleBooks,'pt'),'Gênesis 27:30–29:35');
  assert.ok(chronologicalSourcePlan.some(day=>formatPassages(day.passages,bibleBooks,'en').includes('Acts 20:2–3a')));
});

test('daily progress and positions respect scheduled verse limits and repeated chapter sections', () => {
  const day=chronologicalSourcePlan[16];
  const empty=new Set();
  assert.equal(dayProgress(day,empty,empty,{read:'0-27-30'}).readPosition,null);
  assert.equal(dayProgress(day,empty,empty,{read:'0-27-29'}).readPosition,'0-27-29');
  const repeated=chronologicalSourcePlan.find(d=>d.date==='2027-09-04');
  assert.equal(chaptersOf(repeated).length, chapterUnits(repeated).length+1);
  const first=chapterUnits(repeated)[0];
  const progress=toggleChapter(repeated,first,empty,empty);
  assert.equal(dayProgress(repeated,progress.read,progress.done).finished,1);
});

test('migrates completions by chapter without overwriting old keys or reimporting new progress', () => {
  const legacy=getReadingPlan('traditional'), next=getReadingPlan(DEFAULT_PLAN_ID);
  const oldRead=new Set(['2027-01-01','2027-01-02']);
  const migrated=migratePlanProgress(legacy.days,next.days,oldRead,new Set(),{'2027-01-07':{read:'0-21-12',updatedAt:3}});
  assert.ok(migrated.read.has('2027-01-01'));
  assert.ok(!migrated.read.has('2027-01-02')); // old 4-6, new 4-7
  assert.ok(migrated.done.has('2027-01-02:0-4'));
  assert.equal(migrated.positions['2027-01-06'].read,'0-21-12');
  const store = new Map([['leitura2027.read',JSON.stringify([...oldRead])]]);
  const local = {getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
  initializePlanProgress(next,local);
  assert.equal(store.get('leitura2027.read'),JSON.stringify([...oldRead]));
  store.set('leitura2027.traditional-price.read','[]');
  initializePlanProgress(next,local);
  assert.equal(store.get('leitura2027.traditional-price.read'),'[]');
  assert.equal(planForHash('#leitura','traditional').id,DEFAULT_PLAN_ID);
  assert.equal(planForHash('#leitura/ler/2027-01-07',DEFAULT_PLAN_ID).id,'traditional');
});

test('recorded clips map absolute media boundaries and relative timing and support repeated chapter segments', () => {
  const raw={book:0,chapter:1,duration:10,verses:{1:'one',2:'two',3:'three'},timings:[
    {passage_id:'GEN.1.1',start_ms:1000,end_ms:3000},
    {passage_id:'GEN.1.2',start_ms:3000,end_ms:6000},
    {passage_id:'GEN.1.3',start_ms:6000,end_ms:9000}
  ]};
  const first=clipNarrationTrack(raw,{toVerse:1});
  const second=clipNarrationTrack(raw,{fromVerse:2,toVerse:2});
  assert.deepEqual([second.mediaStart,second.mediaEnd,second.duration],[3,6,3]);
  assert.deepEqual(second.verses,{2:'two'});
  assert.equal(verseAt(second.timings,0).verse,2);
  assert.equal(narrationTrackForItem([first,second],'0-1-2'),1);
  assert.equal(narrationTrackForItem([first,second],'0-1'),0);
  assert.throws(()=>clipNarrationTrack(raw,{fromVerse:9}));
});

test('Portuguese and Spanish local text also cover every verse of the chronological schedule', () => {
  for (const language of ['pt','es']) {
    const books=bibleBooks.map((_,i)=>JSON.parse(fs.readFileSync(new URL(`../public/bible/${language}/${i}.json`,import.meta.url))));
    const expected=new Set(books.flatMap((b,i)=>b.flatMap((verses,j)=>verses.map(([v])=>`${i}-${j+1}-${v}`))));
    const actual=new Set();
    for(const day of chronologicalSourcePlan) for (const c of chaptersOf(day)) {
      const verses=selectChapterVerses(c,books[c.book][c.chapter-1]);
      assert.ok(verses.length);
      for (const [v] of verses) actual.add(`${c.book}-${c.chapter}-${v}`);
    }
    assert.deepEqual([...actual].sort(),[...expected].sort());
  }
});
