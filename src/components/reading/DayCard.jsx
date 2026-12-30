import { bibleBooks } from '../../data/bibleBooks';
import { chaptersOf, isChapterDone } from '../../utils/progress';
import { formatPassages } from '../../utils/reading';
import { dayLabel } from '../agenda/format';

// Average time for one chapter; only an estimate to plan the day
const MINUTES_PER_CHAPTER = 4;

const DayCard = ({ day, isToday, isRead, done, started, onToggle, onBackToToday, s, r, language }) => {
  const chapters = chaptersOf(day);
  const finished = chapters.filter((c) => isChapterDone(new Set(isRead ? [day.date] : []), done, day.date, c)).length;
  const left = chapters.length - finished;

  return (
    <section className="rounded-2xl bg-white border border-line p-4 flex flex-col gap-3" aria-live="polite">
      <div>
        <span className="text-xs font-bold tracking-wider uppercase text-muted">
          {isToday ? `${r.today} · ` : ''}
          {dayLabel(day.date, s)}
        </span>
        <h2 className="font-display text-[26px] font-bold leading-tight">{formatPassages(day.passages, bibleBooks, language)}</h2>
        <p className="text-sm text-muted">
          {r.chapterCount(finished, chapters.length)}
          {left > 0 ? ` · ${r.minutesLeft(left * MINUTES_PER_CHAPTER)}` : ''}
        </p>
      </div>
      <a href={`#leitura/ler/${day.date}`} className="h-12 rounded-xl bg-accent text-white font-bold text-base flex items-center justify-center">
        {!isRead && (started || finished > 0) ? r.continueReading : r.readOrListen}
      </a>
      <button type="button" onClick={() => onToggle(day.date)} aria-pressed={isRead} className="min-h-12 flex items-center gap-3 font-bold text-left">
        <span
          className={`w-7 h-7 rounded-lg flex items-center justify-center flex-none ${isRead ? 'bg-give text-white' : 'border-2 border-muted'}`}
          aria-hidden="true"
        >
          {isRead ? '✓' : ''}
        </span>
        {r.didRead}
      </button>
      {onBackToToday && (
        <button type="button" onClick={onBackToToday} className="self-start text-sm font-semibold underline">
          {r.backToToday}
        </button>
      )}
    </section>
  );
};

export default DayCard;
