import { formatVersionLabel } from '../../utils/versionCatalog';

// Native select: the phone's own list is the easiest to use
const VersionSelect = ({ value, versions, onChange, onDiscover, label }) => (
  <select
    aria-label={label}
    value={value ?? ''}
    onFocus={onDiscover}
    onPointerDown={onDiscover}
    onChange={(event) => onChange(event.target.value)}
    title={formatVersionLabel(versions.find(v => String(v.id) === String(value)))}
    className="max-w-full sm:max-w-[280px] min-h-11 rounded-xl border border-[var(--edge)] bg-[var(--paper)] text-[var(--num)] text-[13px] font-bold px-2 truncate"
  >
    {versions.map((v) => (
      <option key={v.id} value={v.id}>
        {formatVersionLabel(v)}
      </option>
    ))}
  </select>
);

export default VersionSelect;
