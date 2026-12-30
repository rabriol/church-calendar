// The pill at the top of the reader; the blue thumb slides to the chosen side
const ModeSwitch = ({ mode, onChange, r }) => (
  <div className="relative grid grid-cols-2 p-1 rounded-full bg-soft" role="group">
    <span
      aria-hidden="true"
      className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-accent motion-safe:transition-transform motion-safe:duration-300 ${
        mode === 'listen' ? 'translate-x-full' : ''
      }`}
    />
    {[
      ['read', r.modeRead],
      ['listen', r.modeListen],
    ].map(([id, label]) => (
      <button
        key={id}
        type="button"
        aria-pressed={mode === id}
        onClick={() => onChange(id)}
        className={`relative min-h-11 px-3 sm:px-6 rounded-full font-bold text-sm ${mode === id ? 'text-white' : 'text-muted'}`}
      >
        {label}
      </button>
    ))}
  </div>
);

export default ModeSwitch;
