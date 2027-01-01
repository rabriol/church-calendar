import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { pageCount, pageOfOffset } from '../../utils/pages';
import { ChevronLeft, ChevronRight } from '../agenda/Icons';

const GAP = 44;

const arrow = 'w-14 h-11 rounded-xl border border-[var(--edge)] bg-[var(--paper)] text-[var(--num)] flex items-center justify-center disabled:opacity-30';

// An open Bible: the text flows into columns of the page's height and is turned sideways.
// `ref` offers goTo(id), with id "book-chapter" or "book-chapter-verse".
const BiblePages = ({ ref, head, initialChapter, tools, audioAction, audioSpace = 0, children, layoutKey, onPage, onSwipe, r }) => {
  const frame = useRef(null);
  const flow = useRef(null);
  const page = useRef(0);
  // The verse the page is anchored to, so a new letter size or screen keeps the person's place
  const anchor = useRef(null);
  const [view, setView] = useState({ page: 0, total: 1, chapter: initialChapter });
  const [top, setTop] = useState(null);

  const measure = () => {
    const el = flow.current;
    const columns = Number(window.getComputedStyle(el).columnCount) || 1;
    const pageOf = (node) => pageOfOffset(node.offsetLeft, el.clientWidth, GAP, columns);
    return { el, pageOf };
  };

  const show = useCallback((next) => {
    const { el } = measure();
    if (!el.clientWidth) return;
    const total = pageCount(el.scrollWidth, el.clientWidth, GAP);
    page.current = Math.max(0, Math.min(total - 1, next));
    el.style.transform = `translateX(${-page.current * (el.clientWidth + GAP)}px)`;
    setView((v) => (v.page === page.current && v.total === total ? v : { ...v, page: page.current, total }));
  }, []);

  const layout = useCallback(() => {
    const { el, pageOf } = measure();
    // Chapter headings are screen-reader-only (absolute positioned); locate
    // the first real verse instead, including partial scheduled chapters.
    const id = anchor.current;
    const node = id && (id.split('-').length === 2
      ? el.querySelector(`[data-verse^="${id}-"]`)
      : document.getElementById(`v-${id}`));
    show(node ? pageOf(node) : page.current);
  }, [show]);

  const turn = (step) => {
    show(page.current + step);
    const { el, pageOf } = measure();
    const first = [...el.querySelectorAll('[data-verse]')].find((node) => pageOf(node) === page.current);
    anchor.current = first?.dataset.verse || null;
    if (first) {
      setView(v => ({ ...v, chapter: first.dataset.verse.split('-').slice(0, 2).join('-') }));
      onPage(first.dataset.verse);
    }
  };

  useImperativeHandle(ref, () => ({
    goTo: (id) => {
      anchor.current = id;
      setView(v => ({ ...v, chapter: id.split('-').slice(0, 2).join('-') }));
      layout();
    },
    turn,
  }));

  // Use the stable large viewport, not visualViewport/innerHeight: mobile browser
  // controls expand and collapse during vertical scrolling, which must not repaginate.
  useLayoutEffect(() => {
    let active = true;
    const fit = () => {
      const el = frame.current;
      if (!el.offsetParent) return;
      // Normal document position, independent of scrolling and visual viewport offsets.
      let y = 0;
      for (let node = el; node; node = node.offsetParent) y += node.offsetTop;
      setTop(y);
    };
    fit();
    const observer = new ResizeObserver(() => {
      fit();
      layout();
    });
    observer.observe(frame.current);
    observer.observe(flow.current);
    const reader = frame.current.closest('main');
    if (reader) observer.observe(reader);
    window.addEventListener('resize', fit);
    document.fonts?.ready.then(() => {
      if (active && flow.current) { fit(); layout(); }
    });
    return () => {
      active = false;
      observer.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, [layout]);

  useLayoutEffect(layout, [layout, layoutKey, top, audioSpace]);

  useEffect(() => {
    const onKey = (event) => {
      if (!frame.current?.offsetParent || document.querySelector('dialog[open]') || ['SELECT', 'INPUT', 'TEXTAREA'].includes(event.target.tagName)) return;
      if (event.key === 'ArrowRight') turn(1);
      if (event.key === 'ArrowLeft') turn(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div
      ref={frame}
      data-testid="bible-pages"
      style={{
        height: top === null ? 520 : `max(360px, calc(${CSS.supports('height', '100lvh') ? '100lvh' : '100vh'} - ${top + 4 + audioSpace}px))`,
      }}
      onTouchStart={(event) => onSwipe.start(event)}
      onTouchCancel={onSwipe.cancel}
      onTouchEnd={(event) => {
        const step = onSwipe.end(event);
        if (step) turn(step);
      }}
      className="flex flex-col rounded-2xl border border-[var(--edge)] bg-[var(--paper)] text-[var(--text)] [touch-action:pan-y_pinch-zoom] [-webkit-text-size-adjust:100%] [text-size-adjust:100%] px-3 sm:px-5 lg:px-8"
    >
      <div className="flex items-center gap-1 sm:gap-2 border-b border-[var(--edge)] pt-2 pb-2 mb-2 lg:pt-3 lg:mb-3 flex-none">
        <h2 className="flex-1 min-w-0 font-display text-[20px] sm:text-[24px] lg:text-[28px] font-bold leading-tight break-words">{head}</h2>
        {tools(view.chapter)}
        {audioAction(view.chapter)}
      </div>
      <div className="flex-1 min-h-0 overflow-clip">
        <div
          ref={flow}
          data-testid="bible-page-flow"
          style={{ columnGap: GAP }}
          className="relative h-full columns-1 sm:columns-2 [column-fill:auto] motion-safe:transition-transform motion-safe:duration-300"
        >
          {children}
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-[var(--edge)] py-1 mt-1 lg:py-2 lg:mt-1 flex-none text-sm">
        <button type="button" aria-label={r.prevPage} disabled={view.page === 0} onClick={() => turn(-1)} className={arrow}>
          <ChevronLeft />
        </button>
        <span className="opacity-70 tabular-nums" aria-live="polite">
          {r.pageOf(view.page + 1, view.total)}
        </span>
        <button type="button" aria-label={r.nextPage} disabled={view.page >= view.total - 1} onClick={() => turn(1)} className={arrow}>
          <ChevronRight />
        </button>
      </div>
    </div>
  );
};

export default BiblePages;
