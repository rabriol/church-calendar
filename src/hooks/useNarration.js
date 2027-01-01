import { useEffect, useMemo, useRef, useState } from 'react';
import { locateTime, verseAt, narrationTrackForItem } from '../utils/recorded';
import { chaptersOf } from '../utils/progress';
import { hasYouVersion, loadNarration } from '../utils/youversion';
import { recordedVerses } from '../utils/verseFollow';
import { loadPublicNarration, publicAudioAvailable } from '../utils/publicAudio';

// Recorded narration with the same controls as useSpeech. `ids` are the reader's items:
// "book-chapter" for a chapter's introduction, "book-chapter-verse" for each verse.
export const useNarration = (language, versionId, day, ids, requested, requireTimed = false) => {
  const canUsePublic = !requireTimed && publicAudioAvailable(language, versionId, chaptersOf(day));
  const enabled = requested && (canUsePublic || hasYouVersion);
  const requestKey = `${language}:${versionId}:${day.date}:${requireTimed}`;
  const [result, setResult] = useState(null);
  const recording = result?.key === requestKey ? result.data : null;
  const tracks = recording?.tracks || null;
  const verses = useMemo(() => recordedVerses(tracks || []), [tracks]);
  const [failureKey, setFailureKey] = useState(null);
  const failed = failureKey === requestKey;
  const [track, setTrack] = useState(0);
  const [time, setTime] = useState(0);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const audio = useRef(null);
  // Where the current track must start once its file is ready
  const startAt = useRef(0);
  const activeClip = useRef(null);
  const live = useRef({});

  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;
    setResult(null);
    setFailureKey(null);
    setTrack(0);
    setTime(0);
    setStarted(false);
    setPlaying(false);
    activeClip.current = null;
    audio.current?.pause();
    const load = async () => {
      const chapters = chaptersOf(day);
      if (canUsePublic) {
        try {
          return await loadPublicNarration(language, versionId, chapters, undefined, import.meta.env?.VITE_PUBLIC_BIBLE_AUDIO_BASE || '');
        } catch (error) {
          console.warn('Public chapter audio unavailable:', error);
        }
      }
      if (!hasYouVersion) throw new Error('No available recorded narration');
      // Local IDs are not provider Bible IDs. Match known English editions.
      const providerId = versionId === 'local-bsb' ? 3034 :
        versionId === 'local-kjv' ? 1 :
        versionId === 'local-vbl' ? 3291 :
        language === 'es' && versionId === 'local' ? 1718 :
        /^\d+$/.test(String(versionId)) ? Number(versionId) : null;
      return loadNarration(language, providerId, chapters);
    };
    load()
      .then(data => !cancelled && setResult({ key: requestKey, data }))
      .catch(error => {
        console.error('Narration unavailable, using the device voice:', error);
        if (!cancelled) setFailureKey(requestKey);
      });
    return () => {
      cancelled = true;
      activeClip.current = null;
      audio.current?.pause();
    };
  }, [enabled, language, versionId, day, canUsePublic, requestKey]);

  // Leaving the reader silences it
  useEffect(
    () => () => {
      audio.current?.pause();
      audio.current = null;
    },
    []
  );

  const player = () => {
    if (audio.current) return audio.current;
    const el = new Audio();
    el.addEventListener('timeupdate', () => {
      const clip = activeClip.current;
      if (!clip || el.seeking || el.readyState < 1) return;
      const relative = Math.max(0, Math.min(clip.duration, el.currentTime - (clip.mediaStart || 0)));
      setTime(relative);
      if (!el.paused && clip.mediaEnd != null && el.currentTime >= clip.mediaEnd && !el.ended) {
        activeClip.current = null;
        el.pause();
        live.current.next();
      }
    });
    el.addEventListener('loadedmetadata', () => {
      el.currentTime = startAt.current;
    });
    el.addEventListener('pause', () => !el.ended && setPlaying(false));
    el.addEventListener('playing', () => { if (!el.paused) setPlaying(true); });
    el.addEventListener('error', () => { activeClip.current = null; setPlaying(false); live.current.fail?.(); });
    el.addEventListener('ended', () => { if (activeClip.current) { activeClip.current = null; live.current.next(); } });
    audio.current = el;
    return el;
  };

  // Puts the player at `offset` seconds of track `index`, playing if asked
  const go = (index, offset, play, speed = rate) => {
    const el = player();
    activeClip.current = tracks[index];
    startAt.current = (tracks[index].mediaStart || 0) + offset;
    if (el.dataset.url !== tracks[index].url) {
      el.dataset.url = tracks[index].url;
      el.src = tracks[index].url;
    } else {
      el.currentTime = startAt.current;
    }
    el.playbackRate = speed;
    el.defaultPlaybackRate = speed;
    setTrack(index);
    setTime(offset);
    setStarted(true);
    if (play) {
      setPlaying(true);
      el.play().catch((error) => {
        console.error('Could not play the narration:', error);
        setPlaying(false);
      });
    }
  };

  useEffect(() => {
    live.current.fail = () => setFailureKey(requestKey);
    live.current.next = () => {
      if (track + 1 < (tracks?.length || 0)) go(track + 1, 0, true);
      else {
        setPlaying(false);
        setStarted(false);
        setTrack(0);
        setTime(0);
      }
    };
  });

  // The start of an item, in its track
  const placeOf = (i) => {
    const verse = Number(ids[i].split('-')[2]);
    const exact = narrationTrackForItem(tracks, ids[i]);
    const index = exact >= 0 ? exact : narrationTrackForItem(tracks, ids[i].split('-').slice(0, 2).join('-'));
    if (index < 0) return { index: 0, offset: 0 };
    const timing = verse && tracks[index].timings.find((t) => Number(t.passage_id.split('.').pop()) === verse);
    return { index, offset: timing ? timing.start_ms / 1000 : 0 };
  };

  const current = tracks?.[track];
  const said = current && verseAt(current.timings, time * 1000);
  const chapterId = current && `${current.book}-${current.chapter}`;
  const found = said ? ids.indexOf(`${chapterId}-${said.verse}`) : ids.indexOf(chapterId);
  const verseNumber = recording?.chapterOnly ? null : said?.verse ?? Number(current?.timings[0]?.passage_id.split('.').pop() || 1);
  const verse = current?.verses[verseNumber] || '';

  const durations = tracks?.map((t) => t.duration) || [];
  const total = durations.reduce((sum, n) => sum + n, 0);
  const elapsed = durations.slice(0, track).reduce((sum, n) => sum + n, 0) + time;

  const seek = (seconds) => {
    const target = locateTime(durations, seconds);
    go(target.index, target.offset, playing);
  };

  return {
    status: !enabled ? 'off' : failed ? 'failed' : tracks ? 'ready' : 'loading',
    index: started && found >= 0 ? found : null,
    playing,
    rate,
    progress: { elapsed, total, fraction: total ? elapsed / total : 0 },
    title: recording?.title,
    chapterOnly: Boolean(recording?.chapterOnly),
    source: recording?.source,
    terms: recording?.terms,
    sourceId: recording?.sourceId,
    started,
    restoreTime: (seconds) => { const target = locateTime(durations, Math.max(0, Math.min(seconds, total))); go(target.index, target.offset, false); },
    credit: recording?.credit,
    book: current?.book,
    chapter: current?.chapter,
    verseNumber,
    verse,
    verses,
    // Only the verse's start and end are known, so the word is estimated inside it
    position: said && started ? Math.round(said.fraction * verse.length) : null,
    pause: () => { activeClip.current = null; audio.current?.pause(); setPlaying(false); },
    seek: seconds => { if (durations.length) seek(Math.max(0, Math.min(seconds, total))); },
    toggle: () => {
      if (playing) {
        audio.current.pause();
        setPlaying(false);
      } else go(track, time, true);
    },
    playFrom: (i) => {
      const place = placeOf(i);
      go(place.index, place.offset, true);
    },
    moveTo: (i) => {
      const place = placeOf(i);
      go(place.index, place.offset, false);
    },
    changeRate: (speed) => {
      setRate(speed);
      if (audio.current) {
        audio.current.playbackRate = speed;
        audio.current.defaultPlaybackRate = speed;
      }
    },
    skip: (delta) => seek(elapsed + delta),
  };
};
