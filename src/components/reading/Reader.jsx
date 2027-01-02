import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { bibleBooks } from '../../data/bibleBooks';
import { externalChapterUrl, bookCodes } from '../../data/translations';
import { useNarration } from '../../hooks/useNarration';
import { canSpeak, useSpeech } from '../../hooks/useSpeech';
import { loadPosition, savePosition } from '../../utils/positions';
import { chaptersOf, chapterUnits, selectChapterVerses, isChapterDone, whatsappUrl } from '../../utils/progress';
import { readerStart, planDashboardHref, requiresTimedResume } from '../../utils/readerNavigation';
import { formatPassages, formatPassage } from '../../utils/reading';
import { getDashboardStrings } from '../../i18n/readingDashboardStrings';
import { ChevronLeft, ExternalLink, Headphones } from '../agenda/Icons';
import BiblePages from './BiblePages';
import BibleScroll from './BibleScroll';
import useReaderLayout from '../../hooks/useReaderLayout';
import { AudioDock } from './Player';
import { loadSettings, saveSettings, THEMES } from '../../utils/textSettings';
import TextSettings from './TextSettings';
import VersionSelect from './VersionSelect';
import ReadingDayNavigation from './ReadingDayNavigation';
import { hasYouVersion, loadPassages } from '../../utils/youversion';
import { loadHelloAOPassages } from '../../utils/helloao';
import { publicAudioAvailable } from '../../utils/publicAudio';

const loadChapters = async (day, text) => {
  if (text.helloAO) return loadHelloAOPassages(text, chaptersOf(day));
  if (!text.dir) {
    const data = await loadPassages(text.id, chaptersOf(day));
    return { ...data, chapters: data.chapters.map(c => ({ ...c, verses: selectChapterVerses(c, c.verses) })) };
  }
  const { dir } = text;
  const books = new Map();
  // Headings are optional metadata, never a dependency for scripture or audio.
  const headingRequest = text.sectionHeadings
    ? fetch(`${import.meta.env.BASE_URL}bible/${dir}/headings.json`)
      .then(response => response.ok ? response.json() : {}).catch(() => ({}))
    : Promise.resolve({});
  await Promise.all(
    [...new Set(day.passages.map(p => p.book))].map(async book => {
      const response = await fetch(`${import.meta.env.BASE_URL}bible/${dir}/${book}.json`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      books.set(book, await response.json());
    })
  );
  const headings = await headingRequest;
  return { chapters: chaptersOf(day).map(c => ({
    ...c, verses: selectChapterVerses(c, books.get(c.book)[c.chapter - 1]),
    headings: headings?.[c.book]?.[c.chapter] || [],
  })) };
};

const control = 'min-h-11 min-w-11 px-3 rounded-xl bg-white border border-line text-accent hover:border-muted font-bold flex items-center justify-center gap-2';

const BibleCredit = ({text, copyright, r}) => text && <>
  {text.credit || [text.title, copyright, 'YouVersion'].filter(Boolean).join('. ')}{' '}
  {text.license && <a href={text.license} target="_blank" rel="noopener noreferrer" className="underline">{text.licenseName || 'CC BY 3.0 BR'}</a>}
  {text.source && <> · <a href={text.source} target="_blank" rel="noopener noreferrer" className="underline">{r.source}</a></>}
</>;

// Text and audio of one day. Remounted when the day or the language changes.
const Reader = ({ day, planId, adjacent, isRead, done, startChapter, startMode, onAudioOpen, onToggle, onToggleChapter, s, r, language, text, versions, onVersion, onDiscoverVersions, onUnavailable, fallbackFrom }) => {
  const d = getDashboardStrings(language);
  const scriptureLanguage = text?.language || language;
  const [chapters, setChapters] = useState(null);
  const [copyright, setCopyright] = useState('');
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [settings, setSettings] = useState(loadSettings);
  const { layout, dimensions } = useReaderLayout(settings.mode);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const pages = useRef(null);
  const previousLayout = useRef(layout);
  const [shared, setShared] = useState(null);
  // Legacy /ouvir links open the dock, never an alternative text-free page.
  const [audioOpen, setAudioOpen] = useState(startMode === 'listen');
  const [wasListening, setWasListening] = useState(startMode === 'listen');
  const [audioSpace, setAudioSpace] = useState(0);
  const dock = useRef(null);
  const audioButton = useRef(null);
  const main = useRef(null);
  const pendingPlay = useRef(null);
  const swipeFrom = useRef(null);
  const [savedPosition] = useState(() => loadPosition(day.date, planId));
  const [initial] = useState(() => readerStart(day, isRead, done, savedPosition, startChapter));
  const anchor = useRef(initial.readAt);
  const [visibleAnchor, setVisibleAnchor] = useState(initial.readAt);
  const [requireTimed, setRequireTimed] = useState(() => requiresTimedResume(initial, savedPosition));
  const restored = useRef(false);
  const audioTarget = useRef(initial.audioAt);
  const followSeek = useRef(false);
  const lastRecordedItem = useRef(null);

  useEffect(() => {
    if (!text) return undefined;
    let cancelled = false;
    loadChapters(day, text)
      .then((data) => {
        if (cancelled) return;
        setCopyright(data.copyright || '');
        setChapters(data.chapters);
      })
      .catch((error) => {
        console.error('Could not load the Bible text:', error);
        if (cancelled) return;
        if (onUnavailable) onUnavailable();
        else setFailed(true);
      });
    return () => {
      cancelled = true;
    };
    // `text` is rebuilt on every render; the reader is remounted when the version changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day, attempt]);

  // What is read aloud: each chapter's title, then its verses
  const spoken = useMemo(
    () =>
      (chapters || []).flatMap((c) => [
        { id: `${c.book}-${c.chapter}`, text: `${c.bookName || bibleBooks[c.book].names[scriptureLanguage]} ${c.chapter}.` },
        ...c.verses.map(([n, verse]) => ({ id: `${c.book}-${c.chapter}-${n}`, text: verse })),
      ]),
    [chapters, scriptureLanguage]
  );
  const device = useSpeech(spoken.map((x) => x.text), text?.voice);
  // Recorded narration where YouVersion has it; the device voice covers the rest and any failure
  const audioRequested = audioOpen || wasListening;
  const publicAvailable = publicAudioAvailable(scriptureLanguage, text?.id, chaptersOf(day));
  const narration = useNarration(scriptureLanguage, text?.id, day, spoken.map((x) => x.id), audioRequested && Boolean(chapters), requireTimed);
  const recorded = narration.status === 'ready' && Boolean(chapters);
  const speech = recorded ? narration : device;
  const current = speech.index === null ? null : spoken[speech.index]?.id;
  const continuous = layout !== 'pages';
  const activeScroll = continuous && Boolean(chapters);
  const Surface = continuous ? BibleScroll : BiblePages;
  const rememberAnchor = id => {
    if (!id) return;
    anchor.current = id;
    setVisibleAnchor(id);
  };
  const goTo = id => { rememberAnchor(id); pages.current?.goTo(id); };

  // Open the planned passage immediately; audio loading must not delay the reading position.
  useLayoutEffect(() => {
    if (!chapters) return;
    if (layout === 'pages' && previousLayout.current !== 'pages') window.scrollTo(0, 0);
    previousLayout.current = layout;
    pages.current?.goTo(anchor.current);
  }, [chapters, layout]);

  // Resize the paper only while the dock is present, and reserve its measured
  // footprint at the document bottom so that it cannot obscure scripture,
  // narration credits or the institutional footer.
  useLayoutEffect(() => {
    if (!audioOpen || !dock.current) { setAudioSpace(0); return; }
    const node = dock.current;
    const shell = main.current?.closest('[data-reading-shell]');
    const fit = () => {
      const height = Math.ceil(node.getBoundingClientRect().height);
      setAudioSpace(height);
      shell?.style.setProperty('--reader-audio-space', `${height}px`);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(node);
    return () => { observer.disconnect(); shell?.style.removeProperty('--reader-audio-space'); };
  }, [audioOpen]);

  useEffect(() => {
    if (!audioOpen || !spoken.length || narration.status === 'loading') return;
    if (pendingPlay.current !== null) {
      const index = pendingPlay.current;
      pendingPlay.current = null;
      restored.current = true;
      if (recorded || canSpeak) speech.playFrom(index);
      return;
    }
    if (restored.current) return;
    restored.current = true;
    if (recorded && narration.chapterOnly && audioTarget.current === initial.audioAt &&
        !startChapter && !isRead && savedPosition.audioRecording?.source === narration.sourceId &&
        Number.isFinite(savedPosition.audioRecording?.elapsed)) {
      narration.restoreTime(savedPosition.audioRecording.elapsed);
      return;
    }
    const index = spoken.findIndex(x => x.id === audioTarget.current);
    if (index >= 0 && (recorded || canSpeak)) speech.moveTo(index);
  });

  // If the recording fails mid-day, do not silently restart the device voice
  // at Genesis (or whichever passage was first). Keep the failed chapter/verse
  // selected, paused, so the user can explicitly resume with the fallback voice.
  useEffect(() => {
    if (recorded && current) lastRecordedItem.current = current;
    else if (audioOpen && narration.status === 'failed' && lastRecordedItem.current && canSpeak) {
      const target = spoken.findIndex(item => item.id === lastRecordedItem.current);
      lastRecordedItem.current = null;
      if (target >= 0) { restored.current = true; device.moveTo(target); }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recorded, current, narration.status, audioOpen]);

  // A real timed verse or the device's current spoken verse can follow in the
  // same paper. Merely opening/restoring a paused player must not move the text.
  useEffect(() => {
    if (!audioOpen || !current || (!speech.playing && !followSeek.current)) return;
    followSeek.current = false;
    if (!(recorded && narration.chapterOnly)) savePosition(day.date, { audio: current, audioRecording: null }, planId);
    // Chapter-only audio has no verse timing: follow only a changed chapter.
    if (!recorded || !narration.chapterOnly || anchor.current?.split('-').slice(0, 2).join('-') !== current) {
      goTo(current);
      savePosition(day.date, { read: current }, planId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, speech.playing, audioOpen, day.date, planId]);

  const elapsedBucket = Math.floor(narration.progress.elapsed / 5);
  useEffect(() => {
    if (!audioOpen || !recorded || !narration.chapterOnly || !narration.started || !current) return;
    savePosition(day.date, { audio: current, audioRecording: { source: narration.sourceId, elapsed: narration.progress.elapsed } }, planId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioOpen, recorded, narration.chapterOnly, narration.sourceId, narration.started, current, elapsedBucket, narration.playing, day.date, planId]);

  const openAudio = chapter => {
    if (audioOpen) return;
    const previousChapter = (current || audioTarget.current)?.split('-').slice(0, 2).join('-');
    if (chapter && chapter !== previousChapter) {
      audioTarget.current = chapter;
      restored.current = false;
      setRequireTimed(false);
    }
    setShared(null);
    setWasListening(true);
    setAudioOpen(true);
    onAudioOpen?.(true);
  };
  const closeAudio = () => {
    pendingPlay.current = null;
    followSeek.current = false;
    if (recorded && narration.chapterOnly && narration.started && current)
      savePosition(day.date, { audio: current, audioRecording: { source: narration.sourceId, elapsed: narration.progress.elapsed } }, planId);
    narration.pause();
    device.pause();
    setAudioOpen(false);
    onAudioOpen?.(false);
    audioButton.current?.focus({ preventScroll: true });
  };

  // Seek in the full day's audio timeline (recorded or estimated device voice).
  const seekAudio = seconds => {
    if (!(recorded || canSpeak) || !speech.progress.total) return;
    followSeek.current = true;
    speech.seek(Math.max(0, Math.min(seconds, speech.progress.total)));
  };

  const halfVerse = day.passages.some(p => p.fromPart || p.toPart);
  const canListen = Boolean(chapters && (recorded || canSpeak || (!text?.helloAO && hasYouVersion) || publicAvailable));
  const audioLoading = audioRequested && Boolean((text && !chapters && !failed) || narration.status === 'loading');
  const playingItem = spoken[speech.index ?? 0];
  const firstChapter = chaptersOf(day)[0];
  const [playingBook, playingChapter] = (playingItem?.id || `${firstChapter.book}-${firstChapter.chapter}`).split('-').map(Number);
  const playingName = bibleBooks[recorded && narration.book != null ? narration.book : playingBook].names[language];
  const playingUnit = {book: recorded && narration.book != null ? narration.book : playingBook, chapter: recorded && narration.chapter != null ? narration.chapter : playingChapter};
  const audioUnits = spoken.flatMap((item,index) => item.id.split('-').length === 2 ? [{id:item.id,index}] : []);
  const audioUnitIndex = Math.max(0, audioUnits.findLastIndex(item => item.index <= (speech.index ?? 0)));
  const hasPreviousChapter = recorded ? narration.trackIndex > 0 : audioUnitIndex > 0;
  const hasNextChapter = recorded ? narration.trackIndex < narration.trackCount - 1 : audioUnitIndex < audioUnits.length - 1;
  const activeChapterDone = isChapterDone(new Set(isRead ? [day.date] : []), done, day.date, playingUnit);
  const activeVerse = audioOpen && current?.split('-').length === 3 && !(recorded && narration.chapterOnly) ? current : null;
  const passageVerses = spoken.filter(item => item.id.split('-').length === 3);
  const anchorIndex = passageVerses.findIndex(item => item.id === visibleAnchor || item.id.startsWith(`${visibleAnchor}-`));
  const positionPercent = passageVerses.length > 1 ? Math.round(Math.max(0, anchorIndex) / (passageVerses.length - 1) * 100) : 0;

  // A sideways swipe turns the page; the dock never replaces the paper.
  const swipe = {
    start: (event) => {
      swipeFrom.current = event.touches.length === 1 ? [event.touches[0].clientX, event.touches[0].clientY] : null;
    },
    cancel: () => { swipeFrom.current = null; },
    end: (event) => {
      if (!swipeFrom.current) return 0;
      if (event.touches.length || event.changedTouches.length !== 1) { swipeFrom.current = null; return 0; }
      const dx = event.changedTouches[0].clientX - swipeFrom.current[0];
      const dy = event.changedTouches[0].clientY - swipeFrom.current[1];
      swipeFrom.current = null;
      if (Math.abs(dx) < 50 || Math.abs(dx) < 2 * Math.abs(dy)) return 0;
      return dx < 0 ? 1 : -1;
    },
  };

  const change = (patch) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveSettings(next);
  };

  const selectChapter = id => {
    setShared(null);
    goTo(id);
    savePosition(day.date, { read: id }, planId);
    // With the dock open, the same chapter selector controls the text AND
    // narration. Keep playing if it was playing; a paused dock stays paused.
    if (!audioOpen) return;
    audioTarget.current = id;
    pendingPlay.current = null;
    const index = spoken.findIndex(item => item.id === id);
    if (index < 0) return;
    if (audioLoading) { restored.current = false; return; }
    if (!(recorded || canSpeak)) return;
    restored.current = true;
    followSeek.current = true;
    if (speech.playing) speech.playFrom(index);
    else speech.moveTo(index);
  };

  const stepAudioChapter = delta => {
    if (audioLoading || !(recorded || canSpeak)) return;
    setShared(null);
    followSeek.current = true;
    if (recorded) {
      narration.stepChapter(delta);
    } else {
      const next = audioUnits[audioUnitIndex + delta];
      if (!next) { followSeek.current = false; return; }
      if (speech.playing) speech.playFrom(next.index);
      else speech.moveTo(next.index);
    }
  };

  const multipleBooks = new Set(day.passages.map(p => p.book)).size > 1;
  const readerTools = chapter => <div className="flex flex-none items-center gap-1 sm:gap-2">
    <div className={`relative ${multipleBooks ? 'w-[82px]' : 'w-[59px]'} sm:w-[124px] h-11 flex items-center justify-between gap-1 px-1.5 rounded-xl border border-[var(--edge)] text-[var(--num)] text-[13px] font-bold focus-within:ring-2 focus-within:ring-accent`}>
      <span aria-hidden="true" className="min-w-0 truncate"><span className="hidden sm:inline">{bibleBooks[Number(chapter?.split('-')[0])]?.names[language]} </span>{multipleBooks && <span className="sm:hidden">{bookCodes[Number(chapter?.split('-')[0])]} </span>}{chapter?.split('-')[1]}</span>
      <svg aria-hidden="true" className="flex-none" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg>
      <select aria-label={r.chapterSelection} value={chapter} onChange={event => selectChapter(event.target.value)}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-base">
        {chapterUnits(day).map(c => <option key={`${c.book}-${c.chapter}`} value={`${c.book}-${c.chapter}`}>{bibleBooks[c.book].names[language]} {c.chapter}</option>)}
      </select>
    </div>
    <VersionSelect value={text?.selectionValue ?? text?.id} versions={versions} onChange={onVersion} onDiscover={onDiscoverVersions} label={r.version} compact />
  </div>;

  const audioAction = chapter => canListen || audioOpen ? <button
    ref={audioButton} type="button" data-testid="reader-audio-toggle"
    aria-label={audioOpen ? r.closeAudio : r.openAudio} aria-expanded={audioOpen}
    onClick={() => audioOpen ? closeAudio() : openAudio(chapter)}
    className={`w-11 h-11 flex-none rounded-xl flex items-center justify-center ${audioOpen ? 'bg-[var(--mark)] text-[var(--num)]' : 'text-[var(--text)] opacity-60 hover:opacity-100'}`}>
      <Headphones size={23} />
    </button> : null;

  const sharedVerse = shared && (() => {
    const [book, chapter, n] = shared.split('-').map(Number);
    const verse = chapters.find(c => c.book === book && c.chapter === chapter && c.verses.some(v => v[0] === n))?.verses.find(v => v[0] === n)?.[1];
    return { text: verse, reference: `${bibleBooks[book].names[language]} ${chapter}:${n}` };
  })();

  return (
    <main
      ref={main}
      style={THEMES[settings.theme]}
      data-reader-active-scroll={activeScroll}
      className="max-w-[1280px] px-2 sm:px-3 lg:px-7 pt-2 pb-6 gap-2 lg:pt-3 lg:pb-8 lg:gap-3 w-full mx-auto flex flex-col overflow-x-clip"
    >
      <div {...(activeScroll ? {'data-reader-scroll-toolbar': true} : {})}
        className={activeScroll ? 'sticky top-0 z-20 bg-ground border-b border-line pt-[env(safe-area-inset-top)] pb-1 flex flex-col gap-2' : 'contents'}>
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
          <a href={planDashboardHref(planId)} aria-label={r.back} className="justify-self-start min-w-11 h-11 pr-2 flex items-center gap-0.5 font-semibold text-muted">
            <ChevronLeft size={22} />
            <span className="inline">{r.back}</span>
          </a>
          <span className="font-display font-bold text-center">{r.readerTitle}</span>
          <div className="justify-self-end">
            {chapters && (
              <button type="button" aria-label={r.textSettings} aria-expanded={settingsOpen} onClick={() => setSettingsOpen(!settingsOpen)} className={control}>Aa</button>
            )}
          </div>
        </div>
        {activeScroll && <>
          <ReadingDayNavigation day={day} planId={planId} adjacent={adjacent} s={s} r={r} />
          <div role="progressbar" aria-label={r.readingPosition} aria-valuemin={0} aria-valuemax={100} aria-valuenow={positionPercent} className="h-1 bg-[var(--mark)]"><div className="h-full bg-accent" style={{width:`${positionPercent}%`}} /></div>
        </>}
      </div>

      {fallbackFrom && <p role="status" className="text-center text-xs text-muted">{r.versionFallback(fallbackFrom, text?.name)}</p>}
      {halfVerse && <p className="text-center text-xs text-muted">{d.halfVerseNote}</p>}
      <div className="flex flex-col gap-2 lg:gap-3">
      {!activeScroll && <ReadingDayNavigation day={day} planId={planId} adjacent={adjacent} s={s} r={r} />}

      {!chapters && versions.length > 0 && <VersionSelect value={text?.selectionValue ?? text?.id} versions={versions} onChange={onVersion} onDiscover={onDiscoverVersions} label={r.version} />}
      {!chapters && <h2 className="font-display text-[24px] font-bold">{formatPassages(day.passages, bibleBooks, language)}</h2>}

      {(!text || failed) && (
        <ul className="flex flex-col gap-2">
          {chaptersOf(day).map((c, i) => (
            <li key={`${c.book}-${c.chapter}-${i}`}>
              <a href={externalChapterUrl(c.book, c.chapter, scriptureLanguage, text?.id)} target="_blank" rel="noopener noreferrer" className={`${control} justify-between`}>
                {formatPassage({ ...c, from: c.chapter, to: c.chapter }, bibleBooks, language)} · {r.openExternal}
                <ExternalLink size={16} />
              </a>
            </li>
          ))}
        </ul>
      )}

      {text && !chapters && !failed && <p className="py-10 text-center text-muted">{r.loadingText}</p>}

      {failed && (
        <div className="p-4 rounded-2xl bg-[#FDF1CC] text-[#6B5310] flex flex-col items-start gap-2">
          {r.textError}
          <button
            type="button"
            className={control}
            onClick={() => {
              setFailed(false);
              setAttempt(attempt + 1);
            }}
          >
            {r.retry}
          </button>
        </div>
      )}

      {chapters && (
        <Surface
          ref={pages}
          layout={layout} dimensions={dimensions} settings={settings} active={true} anchorId={visibleAnchor}
          head={formatPassages(day.passages, bibleBooks, language)}
          initialChapter={initial.chapter}
          tools={readerTools} audioAction={audioAction} audioSpace={audioSpace}
          layoutKey={`${settings.size}-${settings.lines}`}
          onPage={(verse) => {
            setShared(null);
            rememberAnchor(verse);
            savePosition(day.date, { read: verse }, planId);
          }}
          onSwipe={swipe}
          r={r}
        >
          {chapters.map((c, segmentIndex) => {
            const chapterId = `${c.book}-${c.chapter}`;
            const lastSegment = chapters.findLastIndex(part => part.book === c.book && part.chapter === c.chapter) === segmentIndex;
            const firstSegment = chapters.findIndex(part => part.book === c.book && part.chapter === c.chapter) === segmentIndex;
            const headings = Array.isArray(c.headings) ? c.headings : [];
            const firstVerse = c.verses[0]?.[0];
            const firstHasHeading = headings.some(([n]) => n === firstVerse);
            const dropCap = <span aria-hidden="true" data-testid="chapter-drop-cap" className="float-left font-display font-bold text-[3.4em] leading-[0.9] text-[var(--num)] mt-1 mr-2.5">{c.chapter}</span>;
            const finished = isChapterDone(new Set(isRead ? [day.date] : []), done, day.date, c);
            return (
              <section key={`${chapterId}-${segmentIndex}`} style={{ fontSize: settings.size, lineHeight: settings.lines }} className="mb-5">
                <h3 id={firstSegment ? `v-${chapterId}` : undefined} className="sr-only">{bibleBooks[c.book].names[language]} {c.chapter}</h3>
                {!firstHasHeading && dropCap}
                {c.verses.map(([n, verse]) => {
                  const id = `${chapterId}-${n}`;
                  const select = () => {
                    if (continuous && shared !== id) {
                      rememberAnchor(id);
                      savePosition(day.date, { read: id }, planId);
                    }
                    setShared(shared === id ? null : id);
                  };
                  const verseHeadings = headings.filter(([before]) => before === n);
                  const verseNode = (
                    <span
                      key={n}
                      id={`v-${id}`}
                      data-verse={id}
                      lang={text.voice || undefined}
                      role="button"
                      tabIndex={0}
                      aria-pressed={shared === id}
                      aria-current={activeVerse === id ? 'true' : undefined}
                      onClick={select}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          select();
                        }
                      }}
                      className={`block py-0.5 rounded cursor-pointer ${activeVerse === id || shared === id ? 'bg-[var(--mark)]' : ''}`}
                    >
                      <sup className="text-[0.62em] font-bold text-[var(--num)] mr-1">{n}</sup>
                      {verse}
                    </span>
                  );
                  if (!verseHeadings.length) return verseNode;
                  return (
                    <div key={n} data-verse-block={id} data-verse-length={verse.length + verseHeadings.reduce((sum, [, title]) => sum + title.length, 0)} className="break-inside-avoid">
                      {verseHeadings.map(([, title, style], i) => (
                        <h4 key={i} lang={text.voice || undefined} data-testid="bible-section-heading" className={`font-display font-bold leading-tight text-[var(--text)] [break-after:avoid] ${style === 's2' || style === 'qa' ? 'text-[1em] pt-2 pb-1' : 'text-[1.15em] pt-3 pb-1'}`}>{title}</h4>
                      ))}
                      {n === firstVerse && dropCap}
                      {verseNode}
                    </div>
                  );
                })}
                {lastSegment && <button
                  type="button"
                  aria-pressed={finished}
                  onClick={() => onToggleChapter({ book: c.book, chapter: c.chapter })}
                  className={`mt-3 w-full h-11 break-inside-avoid rounded-xl border text-sm font-bold ${finished ? 'bg-give-tint text-give border-transparent' : 'border-[var(--edge)]'}`}
                >
                  {finished ? r.chapterDone : r.markChapter}
                </button>}
              </section>
            );
          })}
          <div className="break-inside-avoid flex flex-col gap-2 pb-1">
            <button
              type="button"
              aria-pressed={isRead}
              onClick={() => onToggle(day.date)}
              className={`h-12 rounded-xl font-bold text-base ${isRead ? 'bg-give-tint text-give' : 'bg-accent text-white'}`}
            >
              {isRead ? r.undoEntireDay : r.markEntireDay}
            </button>
            <p className="text-xs opacity-70"><BibleCredit text={text} copyright={copyright} r={r} /></p>
          </div>
        </Surface>
      )}

      {activeScroll && <ReadingDayNavigation day={day} planId={planId} adjacent={adjacent} s={s} r={r} />}

      </div>

      {audioOpen && (
        <footer data-testid="narration-credits" className="mt-auto pt-8 w-full text-center text-xs leading-relaxed text-muted break-words">
          <div className="border-t border-line pt-4 flex flex-col gap-2">
            {recorded ? <>
              <p className="font-semibold">{r.narrationNote} {narration.title}.</p>
              <p>{narration.credit}</p>
              {narration.chapterOnly && <p>{r.chapterAudioNote}</p>}
              {narration.source && <a className="underline" href={narration.source} target="_blank" rel="noopener noreferrer">{r.source}</a>}
              {narration.terms && <a className="underline" href={narration.terms} target="_blank" rel="noopener noreferrer">{r.audioTerms}</a>}
            </> : <>{!audioLoading && <p>{r.voiceNote}</p>}<p><BibleCredit text={text} copyright={copyright} r={r} /></p></>}
          </div>
        </footer>
      )}

      {audioOpen && <AudioDock panelRef={dock} speech={speech}
        book={playingName} chapter={recorded ? narration.chapter : playingChapter}
        verseNumber={activeVerse?.split('-')[2]} source={recorded ? narration.title : r.voiceNote}
        sourceUrl={recorded ? narration.source : undefined} termsUrl={recorded ? narration.terms : undefined}
        chapterOnly={recorded && narration.chapterOnly} exact={recorded} loading={audioLoading} disabled={audioLoading || !(recorded || canSpeak)}
        onSeek={seekAudio} onClose={closeAudio} r={r}
        onPreviousChapter={() => stepAudioChapter(-1)} onNextChapter={() => stepAudioChapter(1)}
        hasPreviousChapter={hasPreviousChapter} hasNextChapter={hasNextChapter}
        completionAction={<>
          <button type="button" disabled={audioLoading || !chapters} aria-pressed={activeChapterDone} onClick={() => onToggleChapter(playingUnit)} data-testid="audio-completion"
            className={`min-h-11 w-full rounded-xl px-3 font-bold text-sm ${activeChapterDone ? 'bg-give-tint text-give' : 'border border-line bg-white text-accent'}`}>
            {activeChapterDone ? r.chapterDone : r.markChapter}: {playingName} {playingUnit.chapter}
          </button>
          <button type="button" aria-pressed={isRead} onClick={() => onToggle(day.date)} data-testid="audio-day-completion"
            className={`min-h-11 w-full rounded-xl px-3 font-bold text-sm ${isRead ? 'bg-give-tint text-give' : 'border border-line bg-white text-accent'}`}>{isRead ? r.undoEntireDay : r.markEntireDay}</button>
        </>}
      />}

      {sharedVerse && (
        <div style={{bottom: audioSpace + 12}} className="fixed inset-x-3 z-[35] max-w-[460px] mx-auto rounded-2xl bg-white text-ink border border-line shadow-lg p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0"><h3 className="font-display font-bold text-lg">{sharedVerse.reference}</h3><p className="text-xs text-muted truncate">{text.name}</p></div>
            <button type="button" aria-label={r.close} className="w-11 h-11 rounded-xl text-xl font-bold text-muted hover:bg-soft" onClick={() => setShared(null)}>×</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {canListen && (canSpeak || (!text?.helloAO && hasYouVersion) || (recorded && !narration.chapterOnly)) && (
              <button type="button" className="min-h-11 flex-1 rounded-xl bg-white border border-line text-accent px-3 py-2 font-bold text-sm hover:border-muted"
                onClick={() => {
                  const index = spoken.findIndex(x => x.id === shared);
                  if (index < 0) return;
                  // A chapter-only recording cannot jump to an exact verse.
                  // Use the timed provider/device voice for this explicit action.
                  if (publicAvailable && !requireTimed) {
                    restored.current = false;
                    pendingPlay.current = index;
                    setRequireTimed(true);
                    narration.pause();
                    device.pause();
                  } else if ((!hasYouVersion || (audioRequested && narration.status !== 'loading')) && (recorded || canSpeak)) {
                    restored.current = true;
                    speech.playFrom(index);
                  }
                  else pendingPlay.current = index;
                  setWasListening(true);
                  setAudioOpen(true);
                  onAudioOpen?.(true);
                  setShared(null);
                }}>
                {r.listenHere}
              </button>
            )}
            <a href={whatsappUrl(sharedVerse.text, sharedVerse.reference, text.name)} target="_blank" rel="noopener noreferrer" aria-label={r.share} className="min-h-11 flex-1 rounded-xl bg-accent hover:bg-accent-dark text-white px-3 py-2 flex items-center justify-center font-bold text-sm">WhatsApp</a>
          </div>
        </div>
      )}

      {settingsOpen && <TextSettings settings={settings} onChange={change} onClose={() => setSettingsOpen(false)} r={r} />}
    </main>
  );
};

export default Reader;
