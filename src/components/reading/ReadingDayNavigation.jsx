import { ChevronLeft, ChevronRight } from '../agenda/Icons';
import { dayLabel } from '../agenda/format';
import { readerHref } from '../../utils/readerNavigation';

const action = 'min-h-11 min-w-11 rounded-xl border border-line bg-white text-accent font-bold text-xs sm:text-sm flex items-center justify-center gap-1 px-2 sm:px-3';

function DayLink({ day, planId, label, direction }) {
  const Icon = direction === 'previous' ? ChevronLeft : ChevronRight;
  const content = <>{direction === 'previous' && <Icon size={18} className="flex-none" />}<span className="hidden sm:inline">{label}</span>{direction === 'next' && <Icon size={18} className="flex-none" />}</>;
  return day
    ? <a href={readerHref(day.date,null,false,planId)} aria-label={label} title={label} className={`${action} hover:border-muted`}>{content}</a>
    : <button type="button" disabled aria-label={label} className={`${action} opacity-40`}>{content}</button>;
}

export default function ReadingDayNavigation({ day, planId, adjacent, s, r }) {
  return <nav aria-label={r.dayNavigation} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
    <DayLink day={adjacent.previous} planId={planId} label={r.previousDay} direction="previous" />
    <div className="text-center text-sm font-bold text-muted" data-testid="reader-day">{dayLabel(day.date, s)}</div>
    <DayLink day={adjacent.next} planId={planId} label={r.nextDay} direction="next" />
  </nav>;
}
