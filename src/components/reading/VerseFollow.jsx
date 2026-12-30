import { useLayoutEffect, useRef } from 'react';
import { splitWords, wordAt } from '../../utils/speech';
import { transcriptScrollTop } from '../../utils/verseFollow';

const VerseNumber = ({ value }) => <sup className="mr-1 text-sm font-bold text-accent">{value}</sup>;

// One continuous transcript, not overlapping animated copies of each verse.
// Previous and upcoming verses remain in place as the focus moves between them.
const VerseFollow = ({ verses, activeId, position }) => {
  const box = useRef(null);
  const active = useRef(null);
  const lastTarget = useRef(null);
  const activeVerse = verses.find(({ id }) => id === activeId);
  const words = splitWords(activeVerse?.text || '');
  const current = wordAt(words, position ?? null);

  useLayoutEffect(() => {
    const el = box.current;
    const paragraph = active.current;
    if (!el || !paragraph) return;

    const align = () => {
      const viewport = el.getBoundingClientRect();
      const verse = paragraph.getBoundingClientRect();
      const line = paragraph.querySelector('[data-current]')?.getBoundingClientRect();
      const target = transcriptScrollTop({
        height: el.clientHeight,
        top: verse.top - viewport.top + el.scrollTop,
        verseHeight: verse.height,
        lineTop: line ? line.top - viewport.top + el.scrollTop : undefined,
        lineHeight: line?.height,
      });
      const top = Math.min(target, el.scrollHeight - el.clientHeight);
      if (lastTarget.current !== null && Math.abs(top - lastTarget.current) < 1) return;
      const instant = lastTarget.current === null || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      lastTarget.current = top;
      el.scrollTo({ top, behavior: instant ? 'instant' : 'smooth' });
    };

    align();
    const observer = new ResizeObserver(align);
    observer.observe(el);
    observer.observe(paragraph);
    return () => observer.disconnect();
  }, [activeId, current, verses]);

  return (
    <div
      ref={box}
      data-testid="verse-transcript"
      className="relative w-full max-w-[36ch] h-[11em] sm:h-[12em] overflow-hidden text-xl sm:text-[22px] leading-[1.5] text-center [overflow-anchor:none] [mask-image:linear-gradient(to_bottom,transparent,black_14%,black_86%,transparent)]"
    >
      <div className="flex flex-col gap-3 py-[5.5em] sm:py-[6em]">
        {verses.map(({ id, text }) => {
          const selected = id === activeId;
          return (
            <p
              key={id}
              ref={selected ? active : null}
              data-verse-id={id}
              aria-current={selected ? 'true' : undefined}
              aria-hidden={selected ? undefined : true}
              className={selected ? 'text-ink' : 'text-muted opacity-60'}
            >
              <VerseNumber value={id.split('-')[2]} />
              {selected ? words.map((word, i) => (
                <span key={word.start} data-current={i === current ? '' : undefined}>
                  <span className={i === current ? 'rounded bg-accent-tint text-accent' : i < current ? 'text-ink' : 'text-muted'}>{word.text}</span>{' '}
                </span>
              )) : text}
            </p>
          );
        })}
      </div>
    </div>
  );
};

export default VerseFollow;
