import ProgressBar from './ProgressBar';

// Visual pattern from the Agenda DonationCard, independent of domain data.
export default function ProgressCard({ label, value, total, description, footer, language = 'pt' }) {
  const percent = total ? value / total * 100 : 0;
  const formatted = new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(percent);
  return <section className="rounded-[18px] p-4 bg-white border border-line flex flex-col gap-2" aria-label={label}>
    <div className="flex justify-between items-baseline gap-2"><h3 className="text-xs font-bold tracking-wider uppercase text-muted">{label}</h3><span className="text-sm font-bold text-give">{formatted}%</span></div>
    <div className="flex items-baseline flex-wrap gap-2"><span className="font-display text-[28px] font-bold leading-tight">{value}</span><span className="text-sm text-muted">{description}</span></div>
    <ProgressBar label={label} percent={percent} />
    {footer && <div className="text-[13px] text-muted">{footer}</div>}
  </section>;
}
