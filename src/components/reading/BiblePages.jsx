import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { pageCount, pageOfOffset } from '../../utils/pages';
import { ChevronLeft, ChevronRight } from '../agenda/Icons';

const GAP = 44;

const arrow = 'w-14 h-11 rounded-xl border border-[var(--edge)] bg-[var(--paper)] text-[var(--num)] flex items-center justify-center disabled:opacity-30';

// An open Bible: the text flows into columns of the page's height and is turned sideways.
// `ref` offers goTo(id), with id "book-chapter" or "book-chapter-verse".
const BiblePages = ({ ref, head, initialChapter, tools, children, layoutKey, onPage, onSwipe, r }) => {
  const frame = useRef(null);
  const flow = useRef(null);
  const page = useRef(0);
  // The verse the page is anchored to, so a new letter size or screen keeps the person's place
  const anchor = useRef(null);
  const [view, setView] = useState({ page: 0, total: 1, chapter: initialChapter });
  const [height, setHeight] = useState(520);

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
    const { pageOf } = measure();
    const node = anchor.current && document.getElementById(`v-${anchor.current}`);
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

  // The book takes the rest of the screen under the header and toolbar
  useLayoutEffect(() => {
    const fit = () => {
      const el = frame.current;
      if (!el.offsetParent) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      // The browser chrome can change the visible height on phones and tablets.
      // Ignore zoom-induced changes so pinching does not repaginate the book.
      const viewport = window.visualViewport;
      const available = viewport && viewport.scale === 1 ? viewport.height : window.innerHeight;
      setHeight(Math.max(360, Math.floor(available - top - 4)));
    };
    fit();
    const observer = new ResizeObserver(() => {
      fit();
      layout();
    });
    observer.observe(frame.current);
    window.addEventListener('resize', fit);
    window.visualViewport?.addEventListener('resize', fit);
    document.fonts?.ready.then(() => { if (flow.current) { fit(); layout(); } });
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', fit);
      window.visualViewport?.removeEventListener('resize', fit);
    };
  }, [layout]);

  useLayoutEffect(layout, [layout, layoutKey, height]);

  useEffect(() => {
    const onKey = (event) => {
      if (!frame.current?.offsetParent || document.querySelector('dialog[open]') || event.target.tagName === 'SELECT') return;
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
      style={{ height }}
      onTouchStart={(event) => onSwipe.start(event)}
      onTouchEnd={(event) => {
        const step = onSwipe.end(event);
        if (step) turn(step);
      }}
      className="flex flex-col rounded-2xl border border-[var(--edge)] bg-[var(--paper)] text-[var(--text)] px-3 sm:px-5 lg:px-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[var(--edge)] pt-2 pb-2 mb-2 lg:pt-3 lg:pb-2 lg:mb-3 flex-none">
        <div className="flex-1 min-w-[140px]">
          <h2 className="font-display text-[24px] lg:text-[28px] font-bold leading-tight break-words">{head}</h2>
        </div>
        {tools(view.chapter)}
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
