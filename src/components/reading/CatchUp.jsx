import { bibleBooks } from '../../data/bibleBooks';
import { formatPassages } from '../../utils/reading';
import { dayLabel } from '../agenda/format';
import { ChevronRight } from '../agenda/Icons';

const SHOWN = 3;

// The open days as a queue, oldest first. The wording never blames.
const CatchUp = ({ days, onSelect, s, r, language }) => (
  <section className="bg-white border border-line rounded-2xl px-3 py-1.5" aria-label={r.catchUp}>
    <details>
    <summary className="min-h-11 px-1 flex items-center font-bold text-[#6B5310] cursor-pointer">{r.lateCount(days.length)}</summary>
    <p className="text-sm text-muted px-1">{r.catchUpHint}</p>
    <ul className="divide-y divide-line">
      {days.slice(0, SHOWN).map((day) => (
        <li key={day.date}>
          <button type="button" onClick={() => onSelect(day.date)} className="w-full min-h-12 px-1 py-2 flex items-center justify-between gap-2 text-left">
            <span className="flex flex-col">
              <span className="text-xs font-bold tracking-wider uppercase text-muted">{dayLabel(day.date, s)}</span>
              <span className="font-semibold">{formatPassages(day.passages, bibleBooks, language)}</span>
            </span>
            <ChevronRight size={18} />
          </button>
        </li>
      ))}
    </ul>
    {days.length > SHOWN && <p className="text-xs text-muted px-1">{r.andMore(days.length - SHOWN)}</p>}
    </details>
  </section>
);

export default CatchUp;
