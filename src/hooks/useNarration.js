import { useEffect, useMemo, useRef, useState } from 'react';
import { locateTime, verseAt, narrationTrackForItem } from '../utils/recorded';
import { chaptersOf } from '../utils/progress';
import { hasYouVersion, loadNarration, providerVersionId, hasMatchingNarration } from '../utils/youversion';
import { recordedVerses } from '../utils/verseFollow';
import { loadPublicNarration, publicAudioAvailable } from '../utils/publicAudio';

// Recorded narration and chapter controls. `ids` are the reader's items:
// "book-chapter" for a chapter's introduction, "book-chapter-verse" for each verse.
export const useNarration = (language, versionId, day, ids, requested) => {
  const canUsePublic = publicAudioAvailable(language, versionId, chaptersOf(day));
  const providerId = providerVersionId(language, versionId);
  const canUseYouVersion = hasYouVersion && providerId != null;
  const requestKey = `${language}:${versionId}:${day.date}`;
  const [catalog, setCatalog] = useState(null);
  const providerAvailable = catalog?.key === requestKey && catalog.available;
  const available = canUsePublic || Boolean(providerAvailable);
  const availabilityPending = !canUsePublic && canUseYouVersion && catalog?.key !== requestKey;
  const enabled = requested && available;
  useEffect(() => {
    if (canUsePublic || !canUseYouVersion) return undefined;
    let cancelled = false;
    hasMatchingNarration(language, providerId)
      .then(available => !cancelled && setCatalog({key: requestKey, available}))
      .catch(() => !cancelled && setCatalog({key: requestKey, available: false}));
    return () => { cancelled = true; };
  }, [canUsePublic, canUseYouVersion, language, providerId, requestKey]);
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
  const activeTrack = useRef(0);
  const playIntent = useRef(false);
  const pendingMediaPlay = useRef(false);
  const playEpoch = useRef(0);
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
    activeTrack.current = 0;
    playIntent.current = false;
    pendingMediaPlay.current = false;
    playEpoch.current++;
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
      if (!canUseYouVersion) throw new Error('No available recorded narration');
      return loadNarration(language, providerId, chapters);
    };
    load()
      .then(data => !cancelled && setResult({ key: requestKey, data }))
      .catch(error => {
        console.error('Narration unavailable:', error);
        if (!cancelled) setFailureKey(requestKey);
      });
    return () => {
      cancelled = true;
      activeClip.current = null;
      playIntent.current = false;
      pendingMediaPlay.current = false;
      playEpoch.current++;
      audio.current?.pause();
    };
  }, [enabled, language, versionId, day, canUsePublic, canUseYouVersion, requestKey]);

  // Leaving the reader silences it
  useEffect(
    () => () => {
      activeClip.current = null;
      playIntent.current = false;
      pendingMediaPlay.current = false;
      playEpoch.current++;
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
      if (!clip || el.seeking || el.readyState < 1 || pendingMediaPlay.current) return;
      const relative = Math.max(0, Math.min(clip.duration, el.currentTime - (clip.mediaStart || 0)));
      setTime(relative);
      if (playIntent.current && !el.paused && clip.mediaEnd != null && el.currentTime >= clip.mediaEnd && !el.ended) {
        activeClip.current = null;
        live.current.next();
      }
    });
    el.addEventListener('loadedmetadata', () => {
      if (activeClip.current) el.currentTime = startAt.current;
    });
    // Browsers (notably mobile Safari) may emit pause/abort while replacing
    // a source. That is not a request to pause the next chapter.
    el.addEventListener('pause', () => {
      if (el.ended || pendingMediaPlay.current || !el.paused) return;
      playIntent.current = false;
      setPlaying(false);
    });
    el.addEventListener('playing', () => {
      if (!playIntent.current) { el.pause(); return; }
      if (!el.paused) { pendingMediaPlay.current = false; setPlaying(true); }
    });
    el.addEventListener('error', () => {
      activeClip.current = null;
      playIntent.current = false;
      pendingMediaPlay.current = false;
      playEpoch.current++;
      setPlaying(false);
      live.current.fail?.();
    });
    el.addEventListener('ended', () => {
      if (activeClip.current && playIntent.current && el.ended) {
        activeClip.current = null;
        live.current.next();
      }
    });
    audio.current = el;
    return el;
  };

  // Puts the player at `offset` seconds of track `index`, playing if asked
  const go = (index, offset, play, speed = rate) => {
    if (!tracks?.[index]) return;
    const el = player();
    const mine = ++playEpoch.current;
    activeTrack.current = index;
    activeClip.current = tracks[index];
    playIntent.current = play;
    pendingMediaPlay.current = play;
    if (!play) el.pause();
    startAt.current = (tracks[index].mediaStart || 0) + offset;
    if (el.dataset.url !== tracks[index].url) {
      el.dataset.url = tracks[index].url;
      el.src = tracks[index].url;
    } else if (el.readyState >= 1 || el.readyState == null) {
      el.currentTime = startAt.current;
    }
    el.playbackRate = speed;
    el.defaultPlaybackRate = speed;
    setTrack(index);
    setTime(offset);
    setStarted(true);
    setPlaying(play);
    if (play) {
      el.play().then(() => {
        if (mine === playEpoch.current) pendingMediaPlay.current = false;
      }).catch((error) => {
        if (mine !== playEpoch.current) return; // stale play from an old source
        console.error('Could not play the narration:', error);
        playIntent.current = false;
        pendingMediaPlay.current = false;
        setPlaying(false);
      });
    }
  };

  const pause = () => {
    playIntent.current = false;
    pendingMediaPlay.current = false;
    playEpoch.current++;
    activeClip.current = null;
    audio.current?.pause();
    setPlaying(false);
  };

  useEffect(() => {
    live.current.fail = () => setFailureKey(requestKey);
    live.current.next = () => {
      const index = activeTrack.current;
      if (!playIntent.current) return;
      if (index + 1 < (tracks?.length || 0)) go(index + 1, 0, true);
      else {
        playIntent.current = false;
        pendingMediaPlay.current = false;
        audio.current?.pause();
        setPlaying(false);
        setStarted(true);
        setTime(tracks?.[index]?.duration || 0);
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
    go(target.index, target.offset, playIntent.current);
  };

  return {
    available, availabilityPending,
    status: !enabled ? 'off' : failed ? 'failed' : tracks ? 'ready' : 'loading',
    index: started && found >= 0 ? found : null,
    playing,
    trackIndex: track,
    trackCount: tracks?.length || 0,
    stepChapter: delta => {
      const next = activeTrack.current + delta;
      if (tracks?.[next]) go(next, 0, playIntent.current);
    },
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
    pause,
    seek: seconds => { if (durations.length) seek(Math.max(0, Math.min(seconds, total))); },
    toggle: () => {
      if (playIntent.current) pause();
      else if (tracks?.[track] && time >= tracks[track].duration) {
        // Replay the day's sequence after its final chapter, or the selected
        // chapter after an explicit seek to its end.
        go(track === tracks.length - 1 ? 0 : track, 0, true);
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
