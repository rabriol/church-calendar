import EventRow from './EventRow';
import { dayLabel } from './format';

const DayGroup = ({ dateKey, events, tag, isPast, s, language, now, selectedKey, getKey, onOpen, showSite }) => (
  <section className="flex flex-col gap-2" aria-label={dayLabel(dateKey, s)}>
    <div className="flex items-center gap-2 px-1 pt-1.5">
      <h3 className={`font-bold text-[15px] ${isPast ? 'text-[#6E6C66]' : 'text-ink'}`}>{dayLabel(dateKey, s)}</h3>
      {tag && (
        <span
          className={`text-xs font-bold px-2 py-0.5 rounded-full ${
            isPast ? 'bg-soft text-muted' : 'bg-accent text-white'
          }`}
        >
          {tag}
        </span>
      )}
    </div>
    <div className={`bg-white border border-line rounded-2xl overflow-hidden divide-y divide-[#EEECE7] ${isPast ? 'opacity-80' : ''}`}>
      {events.map((event) => (
        <EventRow
          key={event.id}
          event={event}
          s={s}
          language={language}
          now={now}
          selected={getKey(event) === selectedKey}
          onOpen={onOpen}
          showSite={showSite}
        />
      ))}
    </div>
  </section>
);

export default DayGroup;
