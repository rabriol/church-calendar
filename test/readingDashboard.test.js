import test from 'node:test';
import assert from 'node:assert/strict';
import { readingPlan } from '../src/data/readingPlan2027.js';
import { dayProgress, getResumeDay, monthReadings, getDashboardSelection } from '../src/utils/readingDashboard.js';
import { getDashboardStrings } from '../src/i18n/readingDashboardStrings.js';
import { parseReaderHash } from '../src/utils/progress.js';
const day = readingPlan[6];
const empty = new Set();
test('dashboard counts each January date once and today is not overdue', () => {
  const read = new Set(['2027-01-01','2027-01-02','2027-01-03','2027-01-04','2027-01-06']);
  assert.deepEqual(monthReadings(readingPlan,2027,0,'2027-01-07',read).counts,{all:31,read:5,late:1,today:1,future:24});
});
test('progress resumes a valid unfinished chapter or first unread chapter', () => {
  const done = new Set(['2027-01-07:0-20']);
  const progress = dayProgress(day,empty,done,{read:'0-21-12'});
  assert.deepEqual([progress.finished,progress.remaining,progress.minutes,progress.resume,progress.started],[1,2,8,'0-21-12',true]);
  assert.equal(dayProgress(day,empty,done,{read:'0-20-4'}).resume,'0-21');
  assert.equal(dayProgress(day,empty,done,{read:'999-99-4'}).resume,'0-21');
  assert.equal(dayProgress(day,empty,done,null).resume,'0-21');
});
test('resume prioritizes the most recently started unfinished day across months', () => {
  const positions = {'2027-01-01':{read:'0-1-4',updatedAt:20},'2027-01-02':{read:'0-4-2',updatedAt:10}};
  assert.equal(getResumeDay(readingPlan,'2027-02-01',empty,empty,positions).date,'2027-01-01');
  assert.equal(getResumeDay(readingPlan,'2027-02-01',new Set(['2027-01-01']),empty,positions).date,'2027-01-02');
  assert.equal(getResumeDay(readingPlan,'2027-01-07',empty,empty,{}).date,'2027-01-07');
  assert.equal(getResumeDay(readingPlan,'2026-12-29',empty,empty,{}).date,'2027-01-01');
  assert.equal(getResumeDay(readingPlan,'2027-01-07',new Set(readingPlan.map(d=>d.date)),empty,{}),null);
});
test('direct audio deep links preserve old reader links', () => {
  assert.deepEqual(parseReaderHash('#leitura/ler/2027-01-07/ouvir'),{date:'2027-01-07',chapter:null,mode:'listen'});
  assert.deepEqual(parseReaderHash('#leitura/ler/2027-01-07/0-21/ouvir'),{date:'2027-01-07',chapter:'0-21',mode:'listen'});
  assert.deepEqual(parseReaderHash('#leitura/ler/2027-01-07'),{date:'2027-01-07',chapter:null});
});

test('personal dashboard keeps the calendar on today while resuming another day', () => {
  const positions = {'2027-01-01':{read:'0-1-4',updatedAt:20}};
  const initial = getDashboardSelection(readingPlan,'2027-02-01',empty,empty,positions,null);
  assert.equal(initial.selected.date,'2027-01-01');
  assert.equal(initial.calendarAnchor.date,'2027-02-01');
  assert.equal(initial.todayDay.date,'2027-02-01');
  const picked = getDashboardSelection(readingPlan,'2027-02-01',empty,empty,positions,'2027-03-02');
  assert.equal(picked.selected.date,'2027-03-02');
  assert.equal(picked.calendarAnchor.date,'2027-03-02');
  assert.equal(picked.resume.date,'2027-01-01');
});
test('dashboard calendar stays inside the plan before or after its year and after completion', () => {
  const all = new Set(readingPlan.map(d => d.date));
  const before = getDashboardSelection(readingPlan,'2026-12-29',empty,empty,{},null);
  assert.equal(before.selected.date,'2027-01-01');
  assert.equal(before.calendarAnchor.date,'2027-01-01');
  const after = getDashboardSelection(readingPlan,'2028-01-01',all,empty,{},null);
  assert.equal(after.resume,null);
  assert.equal(after.selected.date,'2027-12-31');
  assert.equal(after.calendarAnchor.date,'2027-12-31');
});

test('weekly progress uses singular or plural in each supported language', () => {
  assert.equal(getDashboardStrings('pt').weekDone(1), '1 dia concluído nesta semana');
  assert.equal(getDashboardStrings('pt').weekDone(2), '2 dias concluídos nesta semana');
  assert.equal(getDashboardStrings('en').weekDone(1), '1 day completed this week');
  assert.equal(getDashboardStrings('es').weekDone(1), '1 día completado esta semana');
  assert.equal(getDashboardStrings('ro').weekDone(1), '1 zi finalizată în această săptămână');
});
