import { translateEventContent } from '../../utils/translateEvent';
import {
  fundraiserPercent,
  hasFundraiserProgress,
  formatUSD,
  isDonationEvent,
  isEventOngoing,
} from '../../utils/agenda';
import { siteName } from '../../data/sites';
import { ChevronRight } from './Icons';
import { eventColor, untilLabel } from './format';

const badgesFor = (event, s) => {
  const badges = [];
  if (event.program?.length) badges.push(s.badgeProgram);
  if (event.youtubeUrl) badges.push(s.badgeLive);
  if (event.zoomUrl) badges.push(s.badgeZoom);
  if (event.registrationUrl) badges.push(s.badgeRegister);
  if (isDonationEvent(event)) badges.push(s.badgeDonate);
  else if (event.description || event.htmlDescription) badges.push(s.badgeDetails);
  return badges;
};

const EventRow = ({ event, s, language, now, selected, onOpen, showSite }) => {
  const ongoing = isEventOngoing(event, now);
  const badges = badgesFor(event, s);
  const meta = event.zoomUrl ? '' : event.location;
  const donation = isDonationEvent(event);
  const hasProgress = hasFundraiserProgress(event);
  const pct = fundraiserPercent(event);
  const amount = value => Number.isFinite(value) && value >= 0 ? formatUSD(value) : "—";

  return (
    <button
      type="button"
      onClick={() => onOpen(event)}
      aria-current={selected ? 'true' : undefined}
      className={`w-full text-left px-4 py-3.5 gap-3 items-start min-h-[64px] transition-colors ${donation ? 'grid grid-cols-[68px_minmax(0,1fr)_18px]' : 'flex'} ${
        selected ? 'bg-accent-tint' : 'bg-white hover:bg-[#FBFAF8]'
      }`}
    >
      <span className="w-[68px] flex-none flex flex-col">
        <span className="text-sm font-bold tabular-nums">{event.time || s.allDay}</span>
        {untilLabel(event, s) && <span className="text-xs text-muted">{untilLabel(event, s)}</span>}
      </span>
      <span className="flex-1 min-w-0 flex flex-col gap-1">
        {showSite && event.church && (
          <span className="pl-[18px] text-[11px] font-bold tracking-wider uppercase text-muted">
            {siteName(event.church)}
          </span>
        )}
        <span className="flex items-start gap-2">
          <span className="w-2.5 h-2.5 mt-1.5 rounded-[3px] flex-none" style={{ background: eventColor(event) }} />
          <span className="font-semibold leading-snug">{translateEventContent(event.title, language)}</span>
        </span>
        {ongoing && (
          <span className="ml-[18px] self-start inline-flex items-center gap-1.5 text-xs font-bold text-white bg-ink rounded-full px-2 py-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A4E] animate-pulse" />
            {s.happeningNow}
          </span>
        )}
        {meta && <span className="pl-[18px] text-[13px] text-muted">{translateEventContent(meta, language)}</span>}
        {badges.length > 0 && (
          <span className="pl-[18px] flex flex-wrap gap-1.5">
            {badges.map((b) => (
              <span key={b} className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[#F1EFEA] text-[#3D3C39]">
                {b}
              </span>
            ))}
          </span>
        )}
      </span>
      <ChevronRight size={18} className="flex-none mt-1 text-[#9A978F]" />
      {donation && (
        <span data-testid="fundraiser-summary" className="col-span-3 rounded-xl bg-give-tint/50 p-3 flex flex-col gap-2.5 min-w-0">
          <span className="grid grid-cols-2 gap-3">
            <span className="flex flex-col min-w-0">
              <span className="text-xs text-muted">{s.fundraiserRaised}</span>
              <span data-testid="fundraiser-raised" className="font-display text-xl sm:text-2xl font-bold leading-tight text-give tabular-nums [overflow-wrap:anywhere]">{amount(event.fundraiserCurrent)}</span>
            </span>
            <span className="flex flex-col min-w-0 text-right">
              <span className="text-xs text-muted">{s.fundraiserGoal}</span>
              <span data-testid="fundraiser-goal" className="font-display text-lg sm:text-xl font-bold leading-tight tabular-nums [overflow-wrap:anywhere]">{Number.isFinite(event.fundraiserGoal) && event.fundraiserGoal > 0 ? amount(event.fundraiserGoal) : "—"}</span>
            </span>
          </span>
          {hasProgress ? (
            <>
              <span role="progressbar" aria-label={s.fundraising} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="h-2 rounded-full bg-give-tint overflow-hidden">
                <span className="block h-full rounded-full bg-give" style={{ width: `${pct}%` }} />
              </span>
              <span className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-[13px] text-muted">
                <span className="font-bold text-give">{pct}{s.ofGoal}</span>
                <span>{s.remaining}: {formatUSD(Math.max(event.fundraiserGoal - event.fundraiserCurrent, 0))}</span>
              </span>
            </>
          ) : (
            <span className="text-xs text-muted">{event.fundraiserDataLoaded ? s.fundraiserUnavailable : s.fundraiserLoading}</span>
          )}
        </span>
      )}
    </button>
  );
};

export default EventRow;
