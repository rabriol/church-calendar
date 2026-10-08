import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { getAgendaStrings } from '../../i18n/agendaStrings';
import { useCalendarEvents, useNow } from '../../hooks/useCalendarEvents';
import {
  getEventKey,
  getEventStart,
  isAllDay,
  isEventOngoing,
  isEventPast,
  parseDateKey,
  sortByStart,
  splitSeries,
} from '../../utils/agenda';
import { SITES, siteName } from '../../data/sites';
import AgendaHeader from './AgendaHeader';
import LocationFilter from './LocationFilter';
import NextEventCard from './NextEventCard';
import SeriesBanner from './SeriesBanner';
import DayGroup from './DayGroup';
import EventDetail from './EventDetail';

const HASH_PREFIX = '#evento=';

const readHashKey = () =>
  window.location.hash.startsWith(HASH_PREFIX) ? decodeURIComponent(window.location.hash.slice(HASH_PREFIX.length)) : null;

const useIsDesktop = () => {
  const query = '(min-width: 1024px)';
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);
  return matches;
};

const AgendaPage = () => {
  const { language, switchLanguage } = useLanguage();
  const s = getAgendaStrings(language);
  const now = useNow(30000);
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [site, setSite] = useState('all');
  const [showPast, setShowPast] = useState(false);
  const [selectedKey, setSelectedKey] = useState(readHashKey);
  const openedFromList = useRef(false);
  const [syncedKey, setSyncedKey] = useState(null);
  const isDesktop = useIsDesktop();
  const { events, loading, error } = useCalendarEvents(year, month);

  useEffect(() => {
    document.documentElement.lang = language === 'pt' ? 'pt-BR' : language;
  }, [language]);

  useEffect(() => {
    const onHash = () => setSelectedKey(readHashKey());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth();
  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;

  const monthEvents = useMemo(
    () => events.filter((e) => e.date.startsWith(monthPrefix)).sort((a, b) => a.date.localeCompare(b.date) || sortByStart(a, b)),
    [events, monthPrefix]
  );

  const counts = useMemo(() => {
    const c = { all: monthEvents.length };
    SITES.forEach((x) => (c[x.id] = 0));
    monthEvents.forEach((e) => {
      if (e.church) c[e.church] = (c[e.church] || 0) + 1;
    });
    return c;
  }, [monthEvents]);

  const matchesSite = useCallback((e) => site === 'all' || e.church === site, [site]);
  const filtered = useMemo(() => monthEvents.filter(matchesSite), [monthEvents, matchesSite]);
  const { series, rest } = useMemo(() => splitSeries(filtered), [filtered]);

  // Group by day; days whose events have all ended are "past"
  const days = useMemo(() => {
    const map = new Map();
    rest.forEach((e) => {
      if (!map.has(e.date)) map.set(e.date, []);
      map.get(e.date).push(e);
    });
    return [...map.entries()].map(([date, list]) => ({
      date,
      events: list,
      isPast: list.every((e) => isEventPast(e, now)),
    }));
  }, [rest, now]);

  const pastDays = isCurrentMonth ? days.filter((d) => d.isPast) : [];
  const pastCount = pastDays.reduce((n, d) => n + d.events.length, 0);
  const visibleDays = isCurrentMonth && !showPast ? days.filter((d) => !d.isPast) : days;

  const nextEvent = useMemo(
    () =>
      events
        .filter((e) => matchesSite(e) && !isAllDay(e) && getEventStart(e) > now)
        .sort((a, b) => getEventStart(a) - getEventStart(b))[0] || null,
    [events, matchesSite, now]
  );

  const eventsByKey = useMemo(() => {
    const map = new Map();
    events.forEach((e) => map.set(getEventKey(e), e));
    return map;
  }, [events]);

  const linkedEvent = selectedKey ? eventsByKey.get(selectedKey) || null : null;

  // A link to an event in another month moves the agenda to that month
  if (linkedEvent && syncedKey !== selectedKey) {
    setSyncedKey(selectedKey);
    const d = parseDateKey(linkedEvent.date);
    if (d.getFullYear() !== year || d.getMonth() !== month) {
      setYear(d.getFullYear());
      setMonth(d.getMonth());
      setShowPast(true);
    }
  }

  // Desktop always shows something in the panel: the linked event, or what's on now / next
  const panelEvent =
    linkedEvent ||
    (isDesktop
      ? rest.find((e) => isEventOngoing(e, now)) ||
        (nextEvent && nextEvent.date.startsWith(monthPrefix) ? nextEvent : null) ||
        visibleDays[0]?.events[0] ||
        null
      : null);
  const panelSeries = panelEvent ? series.find((x) => x.event.title === panelEvent.title && isAllDay(panelEvent)) : null;

  const openEvent = (event) => {
    openedFromList.current = true;
    window.location.hash = `${HASH_PREFIX.slice(1)}${encodeURIComponent(getEventKey(event))}`;
  };

  const closeEvent = () => {
    if (openedFromList.current) {
      openedFromList.current = false;
      window.history.back();
    } else {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      setSelectedKey(null);
    }
  };

  // Lock page scroll while the full-screen detail is open on phones
  const mobileDetailOpen = !isDesktop && Boolean(linkedEvent);
  useEffect(() => {
    document.body.style.overflow = mobileDetailOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileDetailOpen]);

  const shareUrl = panelEvent
    ? `${window.location.origin}${window.location.pathname}${HASH_PREFIX}${encodeURIComponent(getEventKey(panelEvent))}`
    : window.location.href;

  const goMonth = (delta) => {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
    setShowPast(false);
  };

  const tomorrowKey = (() => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  })();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const selectedPanelKey = panelEvent ? getEventKey(panelEvent) : null;

  return (
    <div className="min-h-screen bg-ground text-ink font-sans text-[15px] leading-[1.45]">
      <AgendaHeader
        s={s}
        language={language}
        onLanguage={switchLanguage}
        year={year}
        month={month}
        onPrev={() => goMonth(-1)}
        onNext={() => goMonth(1)}
        onToday={() => {
          setYear(today.getFullYear());
          setMonth(today.getMonth());
          setShowPast(false);
        }}
        isCurrentMonth={isCurrentMonth}
      />

      <main className="max-w-[1280px] mx-auto px-4 lg:px-7 pt-4 pb-12 flex flex-col gap-4">
        <LocationFilter value={site} onChange={setSite} counts={counts} s={s} />

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)] lg:gap-6 lg:items-start">
          <div className="flex flex-col gap-3.5 min-w-0">
            {loading && (
              <div className="py-16 flex flex-col items-center gap-3 text-muted">
                <span className="w-10 h-10 rounded-full border-4 border-line border-t-accent animate-spin" />
                {s.loading}
              </div>
            )}

            {error && !loading && (
              <div className="p-4 rounded-2xl bg-[#FDF1CC] text-[#6B5310] text-sm">{s.loadError}</div>
            )}

            {!loading && (
              <>
                {isCurrentMonth && nextEvent && (
                  <NextEventCard event={nextEvent} now={now} s={s} language={language} onOpen={openEvent} />
                )}

                {series.map((x) => (
                  <SeriesBanner
                    key={x.event.title}
                    series={x}
                    s={s}
                    language={language}
                    onOpen={openEvent}
                    selected={isDesktop && panelEvent && getEventKey(x.event) === selectedPanelKey}
                  />
                ))}

                {pastCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowPast(!showPast)}
                    className="h-11 rounded-xl border border-dashed border-[#D3CFC6] text-muted font-semibold text-sm hover:border-muted"
                  >
                    {showPast ? s.hidePast : s.showPast(pastCount)}
                  </button>
                )}

                {visibleDays.map((d) => (
                  <DayGroup
                    key={d.date}
                    dateKey={d.date}
                    events={d.events}
                    isPast={d.isPast}
                    tag={d.date === todayKey ? s.today : d.date === tomorrowKey ? s.tomorrow : d.isPast ? s.past : ''}
                    s={s}
                    language={language}
                    now={now}
                    selectedKey={isDesktop ? selectedPanelKey : null}
                    getKey={getEventKey}
                    onOpen={openEvent}
                    showSite={site === 'all'}
                  />
                ))}

                {visibleDays.length === 0 && series.length === 0 && (
                  <div className="px-5 py-8 rounded-2xl border border-dashed border-[#D3CFC6] flex flex-col items-center gap-1.5 text-center">
                    <span className="font-bold">{site === 'all' ? s.noEvents : s.noEventsFor(siteName(site))}</span>
                    <span className="text-sm text-muted">{s.noEventsHint}</span>
                    {site !== 'all' && (
                      <button
                        type="button"
                        onClick={() => setSite('all')}
                        className="h-11 px-4 font-bold text-accent-dark"
                      >
                        {s.seeAllLocations}
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          {isDesktop && (
            <aside className="sticky top-[96px] max-h-[calc(100vh-112px)] overflow-y-auto bg-white border border-line rounded-[20px] p-5">
              {panelEvent ? (
                <EventDetail
                  event={panelEvent}
                  series={panelSeries}
                  now={now}
                  s={s}
                  language={language}
                  shareUrl={shareUrl}
                  variant="panel"
                />
              ) : (
                <p className="py-16 text-center text-muted">{s.selectEvent}</p>
              )}
            </aside>
          )}
        </div>
      </main>

      {mobileDetailOpen && (
        <div className="fixed inset-0 z-30 bg-ground" role="dialog" aria-modal="true">
          <EventDetail
            event={linkedEvent}
            series={panelSeries}
            now={now}
            s={s}
            language={language}
            onBack={closeEvent}
            shareUrl={shareUrl}
            variant="page"
          />
        </div>
      )}
    </div>
  );
};

export default AgendaPage;
