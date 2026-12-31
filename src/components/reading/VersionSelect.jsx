// Native select: the phone's own list is the easiest to use
const VersionSelect = ({ value, versions, onChange, onDiscover, label }) => (
  <select
    aria-label={label}
    value={value ?? ''}
    onFocus={onDiscover}
    onPointerDown={onDiscover}
    onChange={(event) => onChange(event.target.value)}
    className="max-w-full sm:max-w-[45%] min-h-11 rounded-xl border border-[var(--edge)] bg-[var(--paper)] text-[var(--num)] text-[13px] font-bold px-2 truncate"
  >
    {versions.map((v) => (
      <option key={v.id} value={v.id}>
        {String(v.id) === String(value) ? v.abbreviation : `${v.abbreviation} · ${v.title}`}
      </option>
    ))}
  </select>
);

export default VersionSelect;
