// Mirrors Agenda NextEventCard (color, type, spacing and radius).
export default function HighlightCard({ href, label, title, description, meta, value }) {
  return <a href={href} className="w-full text-left rounded-[18px] bg-accent text-white p-4 flex items-center gap-4 hover:bg-accent-dark transition-colors">
    <span className="flex-1 min-w-0 flex flex-col gap-0.5"><span className="text-xs font-bold tracking-wider uppercase opacity-85">{label}</span><span className="font-display text-xl font-bold leading-tight">{title}</span><span className="text-sm opacity-90">{description}</span></span>
    <span className="flex-none flex flex-col items-center px-3 py-2 rounded-xl bg-white/15"><span className="text-[11px] opacity-85">{meta}</span><span className="font-bold tabular-nums">{value}</span></span>
  </a>;
}
