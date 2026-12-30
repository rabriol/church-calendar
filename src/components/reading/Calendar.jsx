import { useState } from 'react';
import { dayState, weekOf } from '../../utils/reading';
import { ChevronLeft, ChevronRight } from '../agenda/Icons';

const STYLES = {
  read: 'bg-give text-white border-give',
  late: 'bg-[#FDF1CC] text-[#6B5310] border-[#D9B95B]',
  today: 'bg-accent-tint text-accent border-accent',
  future: 'bg-white text-ink border-line',
};
const arrow = 'w-11 h-11 rounded-xl flex items-center justify-center hover:bg-soft disabled:opacity-30';
const monthOf = date => Number(date.slice(5, 7)) - 1;

// Week-first calendar; opens the whole month without replacing the reading dashboard.
const Calendar = ({ plan, today, read, selected, anchor = selected, onSelect, s, r, d }) => {
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(monthOf(anchor));
  const inPlan = new Set(plan.map(day => day.date));
  const rest = new Set(plan.filter(day => !day.passages.length).map(day => day.date));
  const week = weekOf(anchor);
  const cells = open ? plan.filter(day => monthOf(day.date) === month).map(day => day.date) : week;
  const completed = week.filter(date => inPlan.has(date) && !rest.has(date) && read.has(date)).length;
  return <section className="rounded-2xl bg-white border border-line p-4 flex flex-col gap-3 min-w-0" aria-label={r.thisWeek}>
    <div className="min-h-11 flex items-center justify-between gap-2 flex-wrap">
      <h2 className="font-display text-xl font-bold first-letter:uppercase">{open ? `${s.months[month]} ${anchor.slice(0,4)}` : week.includes(today) ? r.thisWeek : s.months[monthOf(anchor)]}</h2>
      <button type="button" aria-expanded={open} onClick={() => { setMonth(monthOf(anchor)); setOpen(v => !v); }} className="min-h-11 text-sm font-bold text-accent">{open ? r.showWeek : d.viewCalendar} <span aria-hidden="true">›</span></button>
    </div>
    {open && <div className="flex items-center justify-between"><button type="button" aria-label={r.prevMonth} disabled={month === 0} onClick={() => setMonth(m => m-1)} className={arrow}><ChevronLeft /></button><span className="font-semibold capitalize">{s.months[month]}</span><button type="button" aria-label={r.nextMonth} disabled={month === 11} onClick={() => setMonth(m => m+1)} className={arrow}><ChevronRight /></button></div>}
    <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center">
      {s.weekdaysShort.map((w,i) => <span key={i} aria-hidden="true" className="text-[11px] text-muted">{w}</span>)}
      {cells.map((date,i) => {
        if (!inPlan.has(date)) return <span key={date} />;
        const state = rest.has(date) ? 'future' : dayState(date,today,read);
        return <button key={date} type="button" aria-label={`${Number(date.slice(8))} ${s.months[monthOf(date)]}: ${rest.has(date) ? d.restDay : r.states[state]}`} aria-pressed={selected === date} aria-current={date === today ? 'date' : undefined} onClick={() => onSelect(date)} style={open && i === 0 ? {gridColumnStart:new Date(`${date}T12:00:00`).getDay()+1} : undefined} className={`min-h-11 w-full rounded-lg border text-sm font-semibold ${STYLES[state]} ${selected === date ? 'ring-2 ring-inset ring-accent' : ''}`}>{Number(date.slice(8))}</button>;
      })}
    </div>
    <div className="mt-auto flex flex-col gap-3">
      {!open && <p className="text-sm text-muted">{d.weekDone(completed)}</p>}
      <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
      {Object.keys(STYLES).map(state => <li key={state} className="flex items-center gap-1.5"><span className={`w-3.5 h-3.5 rounded border ${STYLES[state]}`} />{r.states[state]}</li>)}
      </ul>
    </div>
  </section>;
};
export default Calendar;
