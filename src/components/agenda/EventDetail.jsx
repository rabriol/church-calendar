import { trackUsage } from '../../utils/analytics';
import { translateEventContent } from '../../utils/translateEvent';
import { googleCalendarUrl, isDonationEvent, mapsUrl } from '../../utils/agenda';
import { siteName } from '../../data/sites';
import DonationCard from './DonationCard';
import ProgramTimeline from './ProgramTimeline';
import {
  CalendarIcon,
  CalendarPlus,
  ChevronLeft,
  ClipboardCheck,
  Clock,
  Pin,
  Play,
  Share,
  Video,
} from './Icons';
import { dayLabel, eventColor, eventTint, fullDateLabel, rangeLabel, timeRange } from './format';

const primaryBtn =
  'flex-none h-11 px-4 rounded-xl bg-accent hover:bg-accent-dark text-white flex items-center gap-2 font-bold text-sm transition-colors';
const secondaryBtn =
  'flex-none h-11 px-4 rounded-xl bg-white border border-line hover:border-muted text-ink flex items-center gap-2 font-semibold text-sm transition-colors';

const shareEvent = async (event, url, title) => {
  if (navigator.share) {
    try {
      await navigator.share({ title, url });
      return;
    } catch {
      // user cancelled — fall through silently
      return;
    }
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(`${title}${event.time ? ` - ${event.time}` : ''}\n${url}`)}`, '_blank', 'noopener');
};

const EventDetail = ({ event, series, now, s, language, onBack, shareUrl, variant = 'page' }) => {
  const title = translateEventContent(event.title, language);
  const directions = mapsUrl(event.location);
  const dateLine = series ? `${s.themeOfMonth} · ${rangeLabel(series.first, series.last, s)}` : dayLabel(event.date, s);

  return (
    <article className="flex flex-col h-full">
      {variant === 'page' && (
        <div className="flex-none flex items-center justify-between px-2 pt-2 pb-1 bg-ground">
          <button
            type="button"
            onClick={onBack}
            className="h-11 pl-1.5 pr-3 rounded-xl flex items-center gap-0.5 font-semibold hover:bg-soft"
          >
            <ChevronLeft size={22} />
            {s.back}
          </button>
          <button
            type="button"
            aria-label={s.share}
            onClick={() => { trackUsage('agenda_share_click', language); shareEvent(event, shareUrl, title); }}
            className="w-11 h-11 rounded-xl flex items-center justify-center hover:bg-soft"
          >
            <Share />
          </button>
        </div>
      )}

      <div className={`flex flex-col gap-4 [&>*]:flex-none ${variant === 'page' ? 'flex-1 min-h-0 overflow-y-auto px-4 pb-10' : ''}`}>
        <header className="rounded-[20px] p-5 flex flex-col gap-2" style={{ background: eventTint(event) }}>
          <span className="flex items-center gap-2 text-[13px] font-bold tracking-wide uppercase text-[#3D3C39]">
            <span className="w-2.5 h-2.5 rounded-[3px]" style={{ background: eventColor(event) }} />
            {dateLine}
            {event.church && (
              <span className="ml-auto text-xs tracking-wider px-2.5 py-0.5 rounded-full bg-white/70 text-ink">
                {siteName(event.church)}
              </span>
            )}
          </span>
          <h1 className="font-display text-[28px] lg:text-[32px] font-bold leading-[1.1]">{title}</h1>
          <span className="flex items-center gap-2 font-semibold">
            <Clock size={18} />
            {series ? s.allDay : timeRange(event, s)}
          </span>
        </header>

        <div className={`flex gap-2 ${variant === 'page' ? 'overflow-x-auto no-scrollbar -mx-4 px-4' : 'flex-wrap'}`}>
          {event.youtubeUrl && (
            <a href={event.youtubeUrl} onClick={() => trackUsage('agenda_youtube_click', language)} target="_blank" rel="noopener noreferrer" className={primaryBtn}>
              <Play />
              {s.watchLive}
            </a>
          )}
          {event.zoomUrl && (
            <a href={event.zoomUrl} onClick={() => trackUsage('agenda_zoom_click', language)} target="_blank" rel="noopener noreferrer" className={primaryBtn}>
              <Video size={18} />
              {s.joinZoom}
            </a>
          )}
          {event.registrationUrl && (
            <a href={event.registrationUrl} onClick={() => trackUsage('agenda_registration_click', language)} target="_blank" rel="noopener noreferrer" className={primaryBtn}>
              <ClipboardCheck size={18} />
              {event.registrationButtonText ? translateEventContent(event.registrationButtonText, language) : s.register}
            </a>
          )}
          {directions && (
            <a href={directions} onClick={() => trackUsage('agenda_directions_click', language)} target="_blank" rel="noopener noreferrer" className={secondaryBtn}>
              <Pin size={18} />
              {s.directions}
            </a>
          )}
          {!series && (
            <a href={googleCalendarUrl(event, shareUrl)} onClick={() => trackUsage('agenda_calendar_add_click', language)} target="_blank" rel="noopener noreferrer" className={secondaryBtn}>
              <CalendarPlus size={18} />
              {s.addToCalendar}
            </a>
          )}
          {variant === 'panel' && (
            <button
              type="button"
              aria-label={s.share}
              onClick={() => { trackUsage('agenda_share_click', language); shareEvent(event, shareUrl, title); }}
              className="flex-none w-11 h-11 rounded-xl bg-white border border-line hover:border-muted text-ink flex items-center justify-center transition-colors"
            >
              <Share size={18} />
            </button>
          )}
        </div>

        {isDonationEvent(event) && <DonationCard event={event} now={now} s={s} language={language} />}

        <div className="bg-white border border-line rounded-2xl px-4 py-1 divide-y divide-[#EEECE7]">
          <div className="flex gap-3.5 py-3">
            <CalendarIcon className="flex-none mt-0.5 text-muted" />
            <div className="flex flex-col">
              <span className="font-semibold">
                {series ? rangeLabel(series.first, series.last, s) : fullDateLabel(event.date, s)}
              </span>
              <span className="text-sm text-muted">{series ? s.allDay : timeRange(event, s)}</span>
            </div>
          </div>
          {event.location && (
            <div className="flex gap-3.5 py-3">
              <Pin className="flex-none mt-0.5 text-muted" />
              <span className="font-semibold">{translateEventContent(event.location, language)}</span>
            </div>
          )}
          {event.registrationDeadline && (
            <div className="flex gap-3.5 py-3">
              <ClipboardCheck className="flex-none mt-0.5 text-muted" />
              <div className="flex flex-col">
                <span className="text-[13px] text-muted">{s.deadline}</span>
                <span className="font-semibold">{event.registrationDeadline}</span>
              </div>
            </div>
          )}
        </div>

        {(event.htmlDescription || event.description) && (
          <section className="flex flex-col gap-1.5">
            <h2 className="font-display text-xl font-bold">{s.about}</h2>
            {event.htmlDescription ? (
              <div
                className="text-[#3D3C39] leading-relaxed html-description"
                dangerouslySetInnerHTML={{ __html: event.htmlDescription }}
              />
            ) : (
              <p className="text-[#3D3C39] leading-relaxed whitespace-pre-line">
                {translateEventContent(event.description, language)}
              </p>
            )}
          </section>
        )}

        <ProgramTimeline event={event} s={s} language={language} />
      </div>
    </article>
  );
};

export default EventDetail;
