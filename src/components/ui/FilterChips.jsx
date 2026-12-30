// Same visual vocabulary as Agenda's LocationFilter; accepts arbitrary filter options.
export default function FilterChips({ options, value, onChange, label }) {
  return <div role="group" aria-label={label} className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 lg:mx-0 lg:px-0 lg:flex-wrap">
    {options.map(({ id, name, count }) => <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}
      className={`flex-none h-11 px-4 rounded-full border flex items-center gap-2 text-sm font-semibold transition-colors ${value === id ? 'bg-ink text-white border-ink' : 'bg-white text-ink border-line hover:border-muted'}`}>
      {name}<span className={`min-w-[20px] h-5 px-1.5 rounded-full text-xs font-bold flex items-center justify-center ${value === id ? 'bg-white/20' : 'bg-soft'}`}>{count}</span>
    </button>)}
  </div>;
}
