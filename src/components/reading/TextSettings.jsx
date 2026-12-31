import { useEffect, useRef } from 'react';
import { LINES, SIZES, THEMES } from '../../utils/textSettings';
import { READER_MODES } from '../../utils/readerLayout';

const option = on => `min-h-11 px-2 py-2 rounded-xl border font-bold text-sm disabled:opacity-30 ${on ? 'border-accent bg-accent-tint text-accent' : 'border-line bg-white hover:border-muted'}`;

const TextSettings = ({ settings, onChange, onClose, r }) => {
  const dialog = useRef(null);
  useEffect(() => {
    const panel = dialog.current;
    panel.showModal();
    return () => { if (panel.open) panel.close(); };
  }, []);
  const step = by => SIZES[SIZES.indexOf(settings.size) + by];
  return (
    <dialog ref={dialog} aria-label={r.textSettings} onCancel={event => { event.preventDefault(); onClose(); }} className="fixed bottom-0 top-auto inset-x-0 m-0 mx-auto w-full max-w-[480px] max-h-[90vh] overflow-y-auto p-0 bg-white text-ink border border-line rounded-t-[20px] backdrop:bg-ink/30">
      <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] flex flex-col gap-3">
        <div className="w-9 h-1 mx-auto rounded-full bg-line" aria-hidden="true" />
        <div className="flex items-center justify-between gap-2"><h2 className="font-display text-[22px] font-bold">{r.textSettings}</h2><button type="button" className="w-11 h-11 rounded-xl text-xl font-bold text-muted hover:bg-soft" aria-label={r.close} onClick={onClose}>×</button></div>
        <section className="border-t border-line pt-3 flex flex-col gap-2" aria-label={r.letter}>
          <h3 className="font-bold text-sm">{r.letter}</h3>
          <div className="grid grid-cols-3 gap-2">
            <button type="button" aria-label={r.smaller} disabled={!step(-1)} onClick={() => onChange({ size: step(-1) })} className={option(false)}>A−</button>
            <span className={`${option(true)} flex items-center justify-center tabular-nums`} aria-live="polite">{settings.size}</span>
            <button type="button" aria-label={r.larger} disabled={!step(1)} onClick={() => onChange({ size: step(1) })} className={option(false)}>A+</button>
          </div>
        </section>
        <section className="border-t border-line pt-3 flex flex-col gap-2" aria-label={r.lineSpacing}>
          <h3 className="font-bold text-sm">{r.lineSpacing}</h3>
          <div className="grid grid-cols-3 gap-2">
            {LINES.map((lines, i) => <button key={lines} type="button" aria-pressed={settings.lines === lines} onClick={() => onChange({ lines })} className={option(settings.lines === lines)}>{r.spacings[i]}</button>)}
          </div>
        </section>
        <section className="border-t border-line pt-3 flex flex-col gap-2" aria-label={r.background}>
          <h3 className="font-bold text-sm">{r.background}</h3>
          <div className="grid grid-cols-3 gap-2">
            {Object.entries(THEMES).map(([theme, palette], i) => <button key={theme} type="button" aria-pressed={settings.theme === theme} onClick={() => onChange({ theme })} className={`${option(settings.theme === theme)} flex flex-col gap-1 items-stretch`}><span aria-hidden="true" className="rounded-md border h-8 flex items-center justify-center font-display text-lg" style={{background:palette['--paper'],color:palette['--text'],borderColor:palette['--edge']}}>Aa</span><span>{r.themes[i]}</span></button>)}
          </div>
        </section>
        <section className="border-t border-line pt-3 flex flex-col gap-2" aria-label={r.readingLayout}>
          <h3 className="font-bold text-sm">{r.readingLayout}</h3>
          <div className="grid grid-cols-3 gap-2">
            {READER_MODES.map((mode, i) => <button key={mode} type="button" aria-pressed={settings.mode === mode} onClick={() => onChange({ mode })} className={option(settings.mode === mode)}>{r.readingLayouts[i]}</button>)}
          </div>
        </section>
        <button type="button" onClick={onClose} className="h-12 rounded-xl bg-accent hover:bg-accent-dark text-white font-bold">{r.close}</button>
      </div>
    </dialog>
  );
};

export default TextSettings;
