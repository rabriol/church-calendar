import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight } from './Icons';

const yearButton = 'w-11 h-11 rounded-xl border border-line flex items-center justify-center hover:border-muted';

// The month title is the control: it opens a grid with the 12 months of a year.
const MonthPicker = ({ s, year, month, onSelect }) => {
  const [open, setOpen] = useState(false);
  const [shownYear, setShownYear] = useState(year);
  const root = useRef(null);
  const trigger = useRef(null);
  const today = new Date();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => {
      if (!root.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      trigger.current.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative self-start min-w-0 max-w-full">
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        onClick={() => {
          setShownYear(year);
          setOpen(!open);
        }}
        className="flex items-center gap-2 min-h-11 max-w-full font-display text-[22px] min-[375px]:text-[26px] font-bold leading-tight text-left"
      >
        <span className="min-w-0">
          <span className="capitalize">{s.months[month]}</span> {year}
        </span>
        <ChevronDown size={20} className={`shrink-0 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-2 w-[min(340px,calc(100vw-32px))] p-3 bg-white border border-line rounded-2xl shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <button type="button" aria-label={s.previousYear} onClick={() => setShownYear(shownYear - 1)} className={yearButton}>
              <ChevronLeft size={18} />
            </button>
            <span className="font-bold" aria-live="polite">{shownYear}</span>
            <button type="button" aria-label={s.nextYear} onClick={() => setShownYear(shownYear + 1)} className={yearButton}>
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {s.monthsShort.map((name, m) => {
              const selected = shownYear === year && m === month;
              const current = shownYear === today.getFullYear() && m === today.getMonth();
              return (
                <button
                  key={name}
                  type="button"
                  aria-label={`${s.months[m]} ${shownYear}`}
                  aria-pressed={selected}
                  aria-current={current ? 'date' : undefined}
                  onClick={() => {
                    onSelect(shownYear, m);
                    setOpen(false);
                    trigger.current.focus();
                  }}
                  className={`h-11 rounded-lg font-semibold capitalize ${selected ? 'bg-accent text-white' : 'hover:bg-soft'} ${
                    current && !selected ? 'ring-2 ring-inset ring-accent' : ''
                  }`}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default MonthPicker;
