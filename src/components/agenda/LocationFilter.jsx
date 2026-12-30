import { SITES } from '../../data/sites';

// Independent location chips; an empty selection represents all locations.
const LocationFilter = ({ value, onChange, counts, s }) => {
  const options = [{ id: 'all', name: s.allLocations }, ...SITES];
  return (
    <div
      role="group"
      aria-label={s.filterByLocation}
      className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 lg:mx-0 lg:px-0 lg:flex-wrap"
    >
      {options.map((opt) => {
        const on = opt.id === 'all' ? value.length === 0 : value.includes(opt.id);
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(opt.id)}
            className={`flex-none h-11 px-4 rounded-full border flex items-center gap-2 text-sm font-semibold transition-colors ${
              on ? 'bg-ink text-white border-ink' : 'bg-white text-ink border-line hover:border-muted'
            }`}
          >
            {opt.name}
            <span
              className={`min-w-[20px] h-5 px-1.5 rounded-full text-xs font-bold flex items-center justify-center ${
                on ? 'bg-white/20' : 'bg-soft'
              }`}
            >
              {counts[opt.id] ?? 0}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default LocationFilter;
