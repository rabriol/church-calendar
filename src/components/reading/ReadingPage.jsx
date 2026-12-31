import { useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { getAgendaStrings } from '../../i18n/agendaStrings';
import { getReadingStrings } from '../../i18n/readingStrings';
import { useNow } from '../../hooks/useCalendarEvents';
import { initializePlanProgress } from '../../utils/planMigration';
import { readingPlans } from '../../data/readingPlans';
import { loadPlanChoice, savePlanChoice, planStorageKey } from '../../utils/planStorage';
import { parseReaderHash, toggleChapter, toggleDay } from '../../utils/progress';
import { loadPositions } from '../../utils/positions';
import { adjacentReadingDays, planForHash, planDashboardHref } from '../../utils/readerNavigation';
import { parseStored, summarize, todayKey } from '../../utils/reading';
import AppHeader from '../AppHeader';
import AppFooter from '../AppFooter';
import ReadingDashboard from './ReadingDashboard';
import VersionedReader from './VersionedReader';

// The browser may block storage; the page then works without remembering
const load = (key) => {
  try {
    return parseStored(window.localStorage.getItem(key));
  } catch {
    return new Set();
  }
};

const ReadingPage = () => {
  const [hash, setHash] = useState(() => window.location.hash);
  const plan = planForHash(hash, loadPlanChoice());
  useEffect(() => {
    const onHash = () => {
      setHash(window.location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => { savePlanChoice(plan.id); }, [plan.id]);
  const choosePlan = id => {
    savePlanChoice(id);
    window.location.hash = planDashboardHref(id);
  };
  return <PlanReadingPage key={plan.id} plan={plan} opened={parseReaderHash(hash)} onPlanChange={choosePlan} />;
};

const PlanReadingPage = ({ plan, opened, onPlanChange }) => {
  const readingPlan = plan.days;
  const STORAGE_KEY = planStorageKey(plan.id, 'read');
  const CHAPTERS_KEY = planStorageKey(plan.id, 'chapters');
  const { language, switchLanguage } = useLanguage();
  const s = getAgendaStrings(language);
  const r = getReadingStrings(language);
  const today = todayKey(window.location.search, useNow(30000));
  const [read, setRead] = useState(() => {
    try { initializePlanProgress(plan, window.localStorage); } catch { /* blocked storage */ }
    return load(STORAGE_KEY);
  });
  const [done, setDone] = useState(() => load(CHAPTERS_KEY));

  useEffect(() => {
    document.documentElement.lang = language === 'pt' ? 'pt-BR' : language;
  }, [language]);

  const save = (next) => {
    setRead(next.read);
    setDone(next.done);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...next.read].sort()));
      window.localStorage.setItem(CHAPTERS_KEY, JSON.stringify([...next.done].sort()));
    } catch (error) {
      console.error('Could not save the reading progress:', error);
    }
  };

  const toggle = (date) => save(toggleDay(date, read, done));

  const summary = summarize(readingPlan, today, read);
  const reading = readingPlan.find((d) => d.date === opened?.date && d.passages.length);
  const positions = loadPositions(plan.id);
  const toggleOne = (target) => (chapter) => save(toggleChapter(target, chapter, read, done));

  return (
    <div data-reading-shell className="min-h-screen flex flex-col bg-ground text-ink font-sans text-[15px] leading-[1.45]">
      <AppHeader language={language} onLanguage={switchLanguage} tab="leitura">
        <h1 className="font-display text-[26px] font-bold leading-tight min-h-11 flex items-center">{r.heading}</h1>
      </AppHeader>

      {reading && (
        <VersionedReader
          key={`${reading.date}-${opened.chapter}-${opened.mode}-${language}`}
          day={reading}
          planId={plan.id}
          adjacent={adjacentReadingDays(readingPlan, reading.date)}
          startChapter={opened.chapter}
          startMode={opened.mode}
          done={done}
          onToggleChapter={toggleOne(reading)}
          isRead={read.has(reading.date)}
          onToggle={toggle}
          s={s}
          r={r}
          language={language}
        />
      )}

      {/* Keep the selected reading and calendar during a visit to the reader. */}
      <div hidden={Boolean(reading)}>
        <ReadingDashboard plan={readingPlan} planInfo={plan} plans={plan.legacy ? [...readingPlans, plan] : readingPlans} onPlanChange={onPlanChange} today={today}
          read={read} done={done} positions={positions} initialPicked={opened?.date} onToggle={toggle}
          onToggleChapter={(day, chapter) => toggleOne(day)(chapter)} s={s} r={r}
          language={language} summary={summary} />
      </div>
      <AppFooter language={language} tab="leitura" />
    </div>
  );
};

export default ReadingPage;
