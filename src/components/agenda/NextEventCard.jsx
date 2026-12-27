import { translateEventContent } from '../../utils/translateEvent';
import { getEventStart, parseDateKey } from '../../utils/agenda';
import { siteName } from '../../data/sites';
import { countdownLabel, dayLabel } from './format';

const NextEventCard = ({ event, now, s, language, onOpen }) => {
  const start = getEventStart(event);
  const minutes = Math.max(0, Math.round((start - now) / 60000));
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((parseDateKey(event.date) - today) / 86400000);
  const when = days === 0 ? s.today : days === 1 ? s.tomorrow : s.inDays(days);
  const soon = minutes < 24 * 60;
  const place = event.zoomUrl ? 'Zoom' : event.location;

  return (
    <button
      type="button"
      onClick={() => onOpen(event)}
      className="w-full text-left rounded-[18px] bg-accent text-white p-4 flex items-center gap-4 hover:bg-accent-dark transition-colors"
    >
      <span className="flex-1 min-w-0 flex flex-col gap-0.5">
        <span className="text-xs font-bold tracking-wider uppercase opacity-85">
          {s.next} · {when}
          {event.church ? ` · ${siteName(event.church)}` : ''}
        </span>
        <span className="font-display text-xl font-bold leading-tight">
          {translateEventContent(event.title, language)}
        </span>
        <span className="text-sm opacity-90 truncate">
          {dayLabel(event.date, s)} · {event.time}
          {place ? ` · ${translateEventContent(place, language)}` : ''}
        </span>
      </span>
      <span className="flex-none flex flex-col items-center px-3 py-2 rounded-xl bg-white/15">
        <span className="text-[11px] opacity-85">{soon ? s.startsIn : s.at}</span>
        <span className="font-bold tabular-nums">{soon ? countdownLabel(minutes) : event.time}</span>
      </span>
    </button>
  );
};

export default NextEventCard;
