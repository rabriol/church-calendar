import { trackUsage } from '../../utils/analytics';
import { useState } from 'react';
import { bibleBooks } from '../../data/bibleBooks';
import { getDashboardStrings } from '../../i18n/readingDashboardStrings';
import { chaptersOf, isChapterDone } from '../../utils/progress';
import { formatPassages, formatPassage } from '../../utils/reading';
import { chapterKey, dayProgress, getDashboardSelection } from '../../utils/readingDashboard';
import { dayLabel } from '../agenda/format';
import { ChevronRight, ChevronDown, Clock, Play, Download } from '../agenda/Icons';
import ProgressBar from '../ui/ProgressBar';
import Calendar from './Calendar';
import { downloadReadingPlanPdf } from '../../utils/readingPlanPdf';
import { readerHref as readerLink } from '../../utils/readerNavigation';

const titleOf = (day, language) => formatPassages(day.passages, bibleBooks, language);
const reference = (id, language) => {
  if (!id) return '';
  const [book, chapter, verse] = id.split('-').map(Number);
  return `${bibleBooks[book].names[language]} ${chapter}${verse ? `:${verse}` : ''}`;
};
const percentage = (value, total) => total ? value / total * 100 : 0;
const formatPercent = (value, language) => `${new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(value)}%`;

function CurrentReading({ day, planId, progress, checked, s, r, d, language }) {
  if (!day.passages.length) return <section aria-label={d.daily} className="rounded-[20px] bg-white border border-line p-2">
    <header className="rounded-[20px] bg-accent-tint p-5 flex flex-col gap-2">
      <span className="text-[13px] font-bold tracking-wide uppercase text-muted">{dayLabel(day.date, s)}</span>
      <h2 className="font-display text-[28px] lg:text-[32px] font-bold text-ink">{d.restDay}</h2>
    </header>
  </section>;
  const percent = percentage(progress.finished, progress.chapters.length);
  return <section className="rounded-[20px] bg-white border border-line p-2 flex flex-col gap-3" aria-label={d.daily}>
    <header data-testid="current-reading-highlight" className="rounded-[20px] bg-accent-tint p-5 flex flex-col gap-2">
      <span className="flex items-center gap-2 text-[13px] font-bold tracking-wide uppercase text-[#3D3C39]"><span className="w-2.5 h-2.5 rounded-[3px] bg-accent flex-none" />{dayLabel(day.date, s)}</span>
      <h2 className="font-display text-[28px] lg:text-[32px] font-bold leading-[1.1] text-ink break-words">{titleOf(day,language)}</h2>
      <span className="flex items-center gap-2 font-semibold"><Clock size={18} className="flex-none" />{checked ? d.readDay : r.minutesLeft(progress.minutes)}</span>
    </header>
    <div className="px-3 pb-3 flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-baseline gap-2">
          <span className="text-sm font-bold min-w-0">{progress.started ? d.stopped(reference(progress.resume,language)) : checked ? d.completed : d.notStarted}</span>
          <span className="text-sm font-bold text-accent flex-none">{formatPercent(percent,language)}</span>
        </div>
        <ProgressBar label={d.daily} percent={percent} track="bg-accent/15" />
        <p className="text-sm text-muted">{r.chapterCount(progress.finished,progress.chapters.length)}</p>
      </div>
      <div className="flex flex-wrap gap-2 mt-1">
        <a href={readerLink(day.date,null,false,planId)} className="min-h-11 flex-1 basis-32 rounded-xl bg-accent hover:bg-accent-dark text-white flex items-center justify-center gap-2 px-3 py-2 font-bold text-sm text-center">{progress.started ? r.continueReading : r.modeRead}<ChevronRight size={18} className="flex-none"/></a>
        <a href={readerLink(day.date,null,true,planId)} className="min-h-11 rounded-xl border border-accent/50 hover:bg-accent-tint text-accent px-4 py-2 flex items-center justify-center gap-2 font-bold text-sm"><Play />{r.listen}</a>
      </div>
    </div>
  </section>;
}

function AnnualStats({ summary, d, r, language, onPending }) {
  const percent = percentage(summary.read, summary.total);
  return <section className="grid grid-cols-3 gap-2 sm:gap-3" aria-label={d.annual}>
    <div className="rounded-2xl bg-white border border-line p-3 sm:p-4 min-w-0 flex flex-col gap-1.5">
      <h3 className="text-[11px] sm:text-xs font-bold tracking-wide uppercase text-muted break-words">{d.annual}</h3>
      <span className="font-display text-[23px] sm:text-[28px] font-bold leading-tight text-accent tabular-nums">{formatPercent(percent,language)}</span>
      <ProgressBar label={d.annual} percent={percent} />
      <span className="text-xs text-muted break-words">{r.readCount(summary.read,summary.total)}</span>
    </div>
    <div className="rounded-2xl bg-white border border-line p-3 sm:p-4 min-w-0 flex flex-col gap-1.5">
      <h3 className="text-[11px] sm:text-xs font-bold tracking-wide uppercase text-muted break-words">{d.daysRead}</h3>
      <span className="font-display text-[23px] sm:text-[28px] font-bold leading-tight text-give tabular-nums">{summary.read}</span>
      <span className="text-xs text-muted break-words">{d.daysLeft(summary.total-summary.read)}</span>
    </div>
    <button type="button" onClick={onPending} aria-controls="reading-pending" className="rounded-2xl bg-white border border-line p-3 sm:p-4 min-w-0 flex flex-col items-start gap-1.5 text-left enabled:hover:border-muted">
      <span className="text-[11px] sm:text-xs font-bold tracking-wide uppercase text-muted break-words">{d.pending}</span>
      <span className={`font-display text-[23px] sm:text-[28px] font-bold leading-tight tabular-nums ${summary.late.length ? 'text-[#6B5310]' : 'text-give'}`}>{summary.late.length}</span>
      <span className="text-xs text-muted break-words">{summary.late.length ? d.dayOpen(summary.late.length) : summary.daysToStart ? r.startsIn(summary.daysToStart) : r.onTrack}</span>
    </button>
  </section>;
}

function Chapters({ day, planId, progress, checked, read, done, onToggle, onToggleChapter, r, d, language }) {
  if (!day.passages.length) return <section aria-label={d.chapters} className="bg-white border border-line rounded-2xl p-4 flex flex-col gap-3"><h2 className="font-display text-xl font-bold">{d.chapters}</h2><p className="text-sm text-muted">{d.restDay}</p></section>;
  return <section aria-label={d.chapters} className="bg-white border border-line rounded-2xl p-4 flex flex-col gap-3 min-w-0">
    <div className="min-h-11 flex flex-wrap justify-between items-center gap-2"><h2 className="font-display text-xl font-bold">{d.chapters}</h2><span className="text-sm text-muted">{r.chapterCount(progress.finished,progress.chapters.length)}</span></div>
    <div className="divide-y divide-[#EEECE7]">
      {progress.chapters.map(c => {
        const finished = isChapterDone(read,done,day.date,c);
        const label = chaptersOf(day).filter(part => chapterKey(part) === chapterKey(c)).map(part =>
          formatPassage({ ...part, from: part.chapter, to: part.chapter }, bibleBooks, language)).join('; ');
        const active = progress.started && progress.resume?.split('-').slice(0,2).join('-') === chapterKey(c);
        return <div key={chapterKey(c)} className="flex gap-2 items-center py-1">
          <button type="button" aria-label={`${r.markChapter}: ${label}`} aria-pressed={finished} onClick={() => onToggleChapter(day,c)} className="w-11 h-11 flex items-center justify-center flex-none"><span className={`w-6 h-6 rounded-md flex items-center justify-center font-bold ${finished ? 'bg-give text-white' : active ? 'bg-accent-tint border border-accent text-accent' : 'border-2 border-muted'}`}>{finished ? '✓' : active ? '◐' : ''}</span></button>
          <a href={readerLink(day.date,chapterKey(c),false,planId)} className="min-w-0 flex-1 flex items-center gap-2 min-h-11"><span className="flex-1 min-w-0 flex flex-col"><span className="font-semibold">{label}</span><span className="text-sm text-muted">{finished ? d.completed : active ? d.inProgress : d.notStarted}</span></span><ChevronRight size={18} className="text-muted flex-none" /></a>
        </div>;
      })}
    </div>
    <button type="button" aria-pressed={checked} onClick={() => onToggle(day.date)} className={`mt-auto min-h-11 rounded-xl px-3 font-bold text-sm ${checked ? 'bg-give-tint text-give' : 'bg-white border border-line hover:border-muted'}`}>{checked ? r.unmark : r.markRead}</button>
  </section>;
}

function CatchUpPanel({ days, onSelect, s, r, d, language, today, read, done, positions }) {
  const [expanded, setExpanded] = useState(false);
  return <section id="reading-pending" className="rounded-2xl bg-white border border-line p-4 scroll-mt-40" aria-label={d.pendingDays}>
    <div className="flex flex-wrap justify-between items-center gap-2"><h2 className="font-display text-xl font-bold">{d.pendingDays}</h2><span className={`text-xs font-bold px-2.5 py-1 rounded-full ${days.length ? 'bg-[#FDF1CC] text-[#6B5310]' : 'bg-give-tint text-give'}`}>{d.dayOpen(days.length)}</span></div>
    {days.length === 0 ? <p className="mt-3 rounded-xl border border-dashed border-line p-3 text-sm text-muted">{d.noPending}</p> : <ul className="divide-y divide-[#EEECE7] mt-2">
      {(expanded ? days : days.slice(0,3)).map(day => { const progress = dayProgress(day,read,done,positions[day.date]); return <li key={day.date}>
        <button type="button" onClick={() => onSelect(day.date)} className="w-full min-h-12 py-2 flex gap-3 items-center text-left hover:bg-soft rounded-lg"><span className="w-2.5 h-2.5 rounded-[3px] bg-[#D9B95B] flex-none"/><span className="flex-1 min-w-0 flex flex-col"><span className="font-semibold">{titleOf(day,language)}</span><span className="text-sm text-muted">{day.date === today ? s.today : dayLabel(day.date,s)} · {r.minutesLeft(progress.minutes)}</span></span><span className="text-sm font-bold text-accent flex items-center gap-1">{r.modeRead}<ChevronRight size={17}/></span></button>
      </li>; })}
    </ul>}
    {days.length > 3 && <button type="button" aria-expanded={expanded} onClick={() => setExpanded(v=>!v)} className="min-h-11 text-sm text-accent font-bold">{expanded ? r.close : `${d.viewAll} (${days.length})`}</button>}
  </section>;
}

export default function ReadingDashboard({ plan, planInfo, plans, onPlanChange, initialPicked, today, read, done, positions, onToggle, onToggleChapter, s, r, language, summary }) {
  const d = getDashboardStrings(language);
  const [picked, setPicked] = useState(initialPicked || null);
  const [pdfStatus, setPdfStatus] = useState('idle');
  const downloadPdf = async () => {
    setPdfStatus('working');
    try {
      await downloadReadingPlanPdf(planInfo, language, `${import.meta.env.BASE_URL}logo.png`);
      trackUsage('bible_pdf_downloaded', language);
      setPdfStatus('idle');
    } catch (error) {
      console.error('Could not generate reading plan PDF:', error);
      setPdfStatus('error');
    }
  };
  const { selected, resume, calendarAnchor, todayDay } = getDashboardSelection(plan,today,read,done,positions,picked);
  if (!selected) return null;
  const progress = dayProgress(selected,read,done,positions[selected.date]);
  const checked = read.has(selected.date);
  const defaultDay = resume || todayDay || (today < plan[0]?.date ? plan[0] : plan.at(-1));
  const lateDays = plan.filter(day => summary.late.includes(day.date));
  const select = (date) => { setPicked(date); window.scrollTo({top:0,behavior:'smooth'}); };
  const title = selected.date === today ? d.todayReading : progress.started ? r.continueReading : d.myReading;
  return <main className="max-w-[1000px] mx-auto px-4 lg:px-7 pt-4 pb-12 flex flex-col gap-4">
    <div data-testid="reading-plan-card" className="rounded-2xl bg-white border border-line p-4 flex flex-col lg:flex-row lg:flex-wrap lg:items-center lg:justify-between gap-3">
      <div className="min-w-0 lg:flex-1">
        <label htmlFor="reading-plan" className="font-display font-bold text-lg">{d.plan}</label>
        <p className="text-sm text-muted mt-1">{d.planDescriptions[planInfo.kind || planInfo.id]}</p>
      </div>
      <div className="grid grid-cols-1 min-[375px]:grid-cols-2 lg:flex lg:items-center gap-2">
        <div className="relative min-w-0">
          <select id="reading-plan" value={planInfo.id} onChange={event => onPlanChange(event.target.value)} className="min-h-11 h-full w-full lg:w-auto appearance-none rounded-xl border border-line bg-white text-accent font-bold text-sm pl-3 pr-8">
            {plans.map(p => <option key={p.id} value={p.id}>{d.planNames[p.kind || p.id]}{p.legacy ? ` · ${d.legacyPlan}` : ''}</option>)}
          </select>
          <ChevronDown size={17} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-accent"/>
        </div>
        <button type="button" onClick={downloadPdf} disabled={pdfStatus === 'working'} className="min-h-11 min-w-0 rounded-xl border border-accent/50 text-accent hover:bg-accent-tint px-2 lg:px-3 py-2 flex items-center justify-center gap-2 font-bold text-sm text-center disabled:opacity-50">
          <Download size={17} className="flex-none"/><span>{pdfStatus === 'working' ? d.pdfGenerating : d.downloadPdf}</span>
        </button>
      </div>
      {pdfStatus === 'error' && <p role="alert" className="w-full text-sm text-muted">{d.pdfError}</p>}
    </div>
    {planInfo.sample && <p className="rounded-xl bg-[#FDF1CC] text-[#6B5310] text-sm px-4 py-2.5">{r.sample}</p>}
    {summary.daysToStart > 0 && <p className="font-semibold text-muted">{r.startsIn(summary.daysToStart)}</p>}
    {!resume && <div className="rounded-2xl bg-give-tint text-give p-4"><h2 className="font-display text-xl font-bold">{d.complete}</h2><p>{d.allDone}</p></div>}
    <div className="flex flex-wrap justify-between items-center gap-2">
      <h2 className="font-display text-xl font-bold">{title}</h2>
      {summary.daysToStart === 0 && <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${summary.late.length ? 'bg-[#FDF1CC] text-[#6B5310]' : 'bg-give-tint text-give'}`}>{summary.late.length ? d.dayOpen(summary.late.length) : r.onTrack}</span>}
    </div>
    <CurrentReading day={selected} planId={planInfo.id} progress={progress} checked={checked} s={s} r={r} d={d} language={language}/>
    {((picked && selected.date !== defaultDay?.date) || (todayDay && selected.date !== todayDay.date)) && <div className="flex gap-x-4 flex-wrap">
      {picked && selected.date !== defaultDay?.date && <button type="button" className="min-h-11 text-sm text-accent font-bold" onClick={()=>setPicked(null)}>{d.backToCurrent}</button>}
      {todayDay && selected.date !== todayDay.date && <button type="button" className="min-h-11 text-sm text-accent font-bold" onClick={()=>select(todayDay.date)}>{r.backToToday}</button>}
    </div>}
    <AnnualStats summary={summary} d={d} r={r} language={language} onPending={()=>document.getElementById('reading-pending')?.scrollIntoView({behavior:'smooth'})}/>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
      <Calendar key={calendarAnchor.date.slice(0,7)} plan={plan} today={today} read={read} selected={selected.date} anchor={calendarAnchor.date} onSelect={select} s={s} r={r} d={d}/>
      <Chapters day={selected} planId={planInfo.id} progress={progress} checked={checked} read={read} done={done} onToggle={onToggle} onToggleChapter={onToggleChapter} r={r} d={d} language={language}/>
    </div>
    <CatchUpPanel days={lateDays} onSelect={select} s={s} r={r} d={d} language={language} today={today} read={read} done={done} positions={positions}/>
    {selected.passages.some(p => p.fromPart || p.toPart) && <p className="text-sm text-muted">{d.halfVerseNote}</p>}
    {planInfo.credit && <footer className="text-xs text-muted text-center border-t border-line pt-4 mt-4">{planInfo.credit}</footer>}
  </main>;
}
