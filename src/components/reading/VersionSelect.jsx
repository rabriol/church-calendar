import { formatVersionLabel } from '../../utils/versionCatalog';

// Native select: the phone's own list is the easiest to use
const VersionSelect = ({ value, versions, onChange, onDiscover, label, compact = false }) => {
  const selected = versions.find(v => (v.value ?? String(v.id)) === String(value));
  const groups = [...new Set(versions.map(v => v.group).filter(Boolean))];
  const option = v => <option key={v.value ?? v.id} value={v.value ?? v.id}>{formatVersionLabel(v)}</option>;
  const compactLabel = selected?.abbreviation === 'Bíblia Livre' ? 'BLIVRE' : selected?.abbreviation || selected?.title || label;
  const select = (
  <select
    aria-label={label}
    value={value ?? ''}
    onFocus={onDiscover}
    onPointerDown={onDiscover}
    onChange={(event) => onChange(event.target.value)}
    title={formatVersionLabel(selected)}
    className={compact ? "absolute inset-0 w-full h-full opacity-0 cursor-pointer text-base" : "max-w-full sm:max-w-[280px] min-h-11 rounded-xl border border-[var(--edge)] bg-[var(--paper)] text-[var(--num)] text-[13px] font-bold px-2 truncate"}
  >
    {groups.length ? groups.map(group => <optgroup key={group} label={group}>
      {versions.filter(v => v.group === group).map(option)}
    </optgroup>) : versions.map(option)}
  </select>
);
  if (!compact) return select;
  return <div className="relative w-[80px] sm:w-[104px] h-11 flex items-center justify-between gap-1 px-1.5 rounded-xl border border-[var(--edge)] text-[var(--num)] text-[13px] font-bold focus-within:ring-2 focus-within:ring-accent">
    <span aria-hidden="true" className="truncate">{compactLabel}</span>
    <svg aria-hidden="true" className="flex-none" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg>
    {select}
  </div>;
};

export default VersionSelect;
