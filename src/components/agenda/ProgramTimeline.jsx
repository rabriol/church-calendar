import { translateEventContent } from '../../utils/translateEvent';
import { parseDateKey, timeToMinutes } from '../../utils/agenda';
import { ExternalLink } from './Icons';

const shortTime = (t) => (t ? t.replace(/:00(?=\s*[AP]M)/i, '').replace(/\s*[AP]M$/i, '') : '');

// Pull the key people/theme out of the program so they show up as tiles
const HIGHLIGHTS = [
  { re: /pregador|preacher|pregação/i, key: 'preacher' },
  { re: /^tema/i, key: 'theme' },
  { re: /lição/i, key: 'lesson' },
];

const findHighlights = (items) => {
  const found = [];
  HIGHLIGHTS.forEach(({ re }) => {
    const item = items.find((i) => re.test(i.title) && i.presenter);
    if (item && !found.includes(item)) found.push(item);
  });
  return found;
};

// Splits the program at "Culto Divino" when the sheet marks it in a title
const splitSections = (items) => {
  const idx = items.findIndex((i) => /culto divino/i.test(i.title));
  if (idx <= 0) return [{ name: null, items }];
  return [
    { name: 'Escola Sabatina', items: items.slice(0, idx) },
    { name: 'Culto Divino', items: items.slice(idx) },
  ];
};

const ProgramTimeline = ({ event, now, ongoing, s, language }) => {
  const items = event.program || [];
  if (!items.length) return null;

  const dayStart = parseDateKey(event.date);
  const nowMinutes = (now - dayStart) / 60000;
  const withTimes = items.map((item, i) => {
    const start = timeToMinutes(item.startTime);
    const end = timeToMinutes(item.endTime) ?? timeToMinutes(items[i + 1]?.startTime);
    return { ...item, start, end, index: i };
  });
  const currentIndex = ongoing
    ? withTimes.findIndex((i) => i.start !== null && nowMinutes >= i.start && (i.end === null || nowMinutes < i.end))
    : -1;

  const first = withTimes[0]?.startTime;
  const last = withTimes[withTimes.length - 1]?.startTime;
  const highlights = findHighlights(items);
  const sections = splitSections(withTimes);

  return (
    <section className="flex flex-col gap-3" aria-label={s.program}>
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-display text-[22px] font-bold">{s.program}</h2>
        <span className="text-[13px] text-muted">
          {s.programParts(items.length)}
          {first && last ? ` · ${shortTime(first)} – ${shortTime(last)}` : ''}
        </span>
      </div>

      {highlights.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {highlights.map((h, i) => (
            <div
              key={h.title}
              className={`bg-white border border-line rounded-2xl p-3 flex flex-col ${
                highlights.length % 2 === 1 && i === highlights.length - 1 ? 'col-span-2' : ''
              }`}
            >
              <span className="text-xs text-muted font-semibold">{translateEventContent(h.title, language)}</span>
              <span className="font-bold">{translateEventContent(h.presenter, language)}</span>
            </div>
          ))}
        </div>
      )}

      {sections.map((section) => (
        <div key={section.name || 'all'} className="flex flex-col gap-1">
          {section.name && (
            <h3 className="flex items-baseline justify-between px-1 pt-2 pb-1 border-b border-[#EEECE7]">
              <span className="font-bold">{translateEventContent(section.name, language)}</span>
              <span className="text-[13px] text-muted">
                {shortTime(section.items[0]?.startTime)} – {shortTime(section.items[section.items.length - 1]?.endTime || section.items[section.items.length - 1]?.startTime)}
              </span>
            </h3>
          )}
          {section.items.map((item) => {
            const isNow = item.index === currentIndex;
            const done = currentIndex >= 0 && item.index < currentIndex;
            const duration = item.start !== null && item.end !== null && item.end > item.start ? `${item.end - item.start} ${s.minutes}` : '';
            return (
              <div
                key={item.index}
                className={`flex gap-3 p-3 rounded-2xl ${isNow ? 'bg-accent-tint' : ''} ${done ? 'opacity-50' : ''}`}
              >
                <span className="w-12 flex-none flex flex-col">
                  <span className="font-bold text-[15px] tabular-nums">{shortTime(item.startTime)}</span>
                  {duration && <span className="text-xs text-muted">{duration}</span>}
                </span>
                <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                  {isNow && (
                    <span className="self-start text-[11px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-accent text-white">
                      {s.now}
                    </span>
                  )}
                  <span className="font-semibold leading-snug">{translateEventContent(item.title, language)}</span>
                  {item.presenter && (
                    <span className="text-sm text-[#3D3C39]">{translateEventContent(item.presenter, language)}</span>
                  )}
                  {item.link && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="self-start mt-1 inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-white border border-line text-accent-dark text-[13px] font-semibold hover:border-muted"
                    >
                      {translateEventContent(item.linkDescription || item.link, language)}
                      <ExternalLink size={12} />
                    </a>
                  )}
                </span>
              </div>
            );
          })}
        </div>
      ))}
    </section>
  );
};

export default ProgramTimeline;
