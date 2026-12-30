const MyProgress = ({ readCount, total, r }) => {
  const percent = Math.round((readCount / total) * 100);

  return (
    <section className="rounded-2xl bg-white border border-line p-4 flex flex-col gap-1.5" aria-label={r.myProgress}>
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-bold">{r.myProgress}</h3>
        <span className="font-display text-2xl font-bold text-accent">{percent}%</span>
      </div>
      <div role="progressbar" aria-label={r.myProgress} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="h-2.5 rounded-full bg-line overflow-hidden">
        <div className="h-full bg-give transition-[width] duration-500" style={{ width: `${percent}%` }} />
      </div>
      <p className="text-sm text-muted">{r.readCount(readCount, total)}</p>
    </section>
  );
};

export default MyProgress;
