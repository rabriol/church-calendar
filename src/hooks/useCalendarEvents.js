import { useEffect, useRef, useState } from 'react';
import { sampleEvents } from '../data/sampleEvents';
import {
  fetchGoogleSheetsEvents,
  fetchProgramsForMonth,
  fetchFundraisersForMonth,
} from '../services/googleSheetsService';
import { translateBatch } from '../services/translationService';
import { translateTitle } from '../i18n/titleTranslations';

// Warm the translation cache for event content (source language is Portuguese)
const preloadTranslations = (events) => {
  const texts = new Set();
  events.forEach((event) => {
    [event.title, event.description, event.location, event.presenter].forEach((t) => t && texts.add(t));
    (event.program || []).forEach((item) => {
      [item.title, item.act, item.presenter, item.linkDescription].forEach((t) => t && texts.add(t));
    });
  });
  // Titles with a fixed translation do not spend the service's daily quota
  const online = [...texts].filter((t) => !translateTitle(t, 'en'));
  if (online.length === 0) return;
  ['en', 'es', 'ro'].forEach((lang) => {
    translateBatch(online, 'pt', lang).catch((error) =>
      console.error(`Error preloading ${lang} translations:`, error)
    );
  });
};

// Loads all events once, then programs + fundraiser data for the visible month.
export const useCalendarEvents = (year, month) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const baseRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchGoogleSheetsEvents();
        if (cancelled) return;
        baseRef.current = data;
        setEvents([...data]);
      } catch (err) {
        console.error('Failed to load Google Sheets data:', err);
        if (cancelled) return;
        setError(err.message);
        baseRef.current = sampleEvents;
        setEvents([...sampleEvents]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const data = baseRef.current;
    if (loading || !data) return;
    let cancelled = false;
    (async () => {
      await Promise.all([
        fetchProgramsForMonth(data, year, month),
        fetchFundraisersForMonth(data, year, month),
      ]);
      if (cancelled) return;
      setEvents([...data]);
      preloadTranslations(data);
    })();
    return () => {
      cancelled = true;
    };
  }, [loading, year, month]);

  return { events, loading, error };
};

// Re-render every `intervalMs` so countdowns and "happening now" stay current
export const useNow = (intervalMs = 30000) => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
};
