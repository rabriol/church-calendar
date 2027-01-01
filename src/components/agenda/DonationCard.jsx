import { translateEventContent } from '../../utils/translateEvent';
import { formatUSD, fundraiserPercent, hasFundraiserProgress } from '../../utils/agenda';
import { Heart } from './Icons';

const DonationCard = ({ event, now, s, language }) => {
  const hasProgress = hasFundraiserProgress(event);

  const pct = fundraiserPercent(event);
  const remaining = hasProgress ? Math.max(event.fundraiserGoal - event.fundraiserCurrent, 0) : 0;
  let daysLeft = null;
  if (event.fundraiserDeadline) {
    const deadline = new Date(event.fundraiserDeadline);
    if (!Number.isNaN(deadline.getTime())) daysLeft = Math.ceil((deadline - now) / 86400000);
  }

  return (
    <section
      aria-label={s.fundraising}
      className="rounded-[18px] p-[18px] bg-white border border-line flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-end lg:gap-x-6"
    >
      {hasProgress && (
        <div className="flex flex-col gap-2.5 lg:flex-[1_1_260px] min-w-0">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-bold tracking-wider uppercase text-muted">{s.fundraising}</span>
            {daysLeft !== null && daysLeft > 0 && <span className="text-[13px] text-muted">{s.daysLeft(daysLeft)}</span>}
          </div>
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <span className="font-display text-[28px] font-bold leading-tight">{formatUSD(event.fundraiserCurrent)}</span>
            <span className="text-sm text-muted">{s.raisedOf(formatUSD(event.fundraiserGoal))}</span>
          </div>
          <div
            role="progressbar"
            aria-label={s.fundraising}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            className="h-3 rounded-full bg-give-tint overflow-hidden"
          >
            <div className="h-full rounded-full bg-give transition-[width] duration-500" style={{ width: `${pct}%` }} />
          </div>
          <div className="flex justify-between text-[13px] text-muted">
            <span className="font-bold text-give">
              {pct}
              {s.ofGoal}
            </span>
            {remaining > 0 && (
              <span>
                {s.remaining}: {formatUSD(remaining)}
              </span>
            )}
          </div>
        </div>
      )}
      {!hasProgress && (
        <p className="text-sm text-muted">{event.fundraiserDataLoaded ? s.fundraiserUnavailable : s.fundraiserLoading}</p>
      )}
      {event.donateUrl && (
        <a
          href={event.donateUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="h-[52px] rounded-[14px] bg-give hover:bg-[#17633D] text-white flex items-center justify-center gap-2 font-bold text-base lg:flex-[1_1_220px] transition-colors"
        >
          <Heart size={18} />
          {event.donateButtonText ? translateEventContent(event.donateButtonText, language) : s.donate}
        </a>
      )}
    </section>
  );
};

export default DonationCard;
