import { useEffect, useRef, useState } from 'react';
import { locate, speechProgress, wordStart } from '../utils/speech';

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

// Reads a list of texts aloud with the device's voice, one at a time. Pausing cancels and
// resumes from the same text, because speechSynthesis.pause() is unreliable on Android.
export const useSpeech = (texts, voiceLang) => {
  const [index, setIndex] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const run = useRef(0);
  // Starting guess for the reading speed at 1×; corrected by each item the voice finishes
  const [pace, setPace] = useState(14);
  const [seconds, setSeconds] = useState(0);
  const startedAt = useRef(null);
  // Where the current item was entered, in characters (not 0 after a jump)
  const offset = useRef(0);
  // Character of the current item being said, for following it word by word
  const [position, setPosition] = useState(null);
  // Some voices report each word; for the others the position is estimated from the clock
  const reportsWords = useRef(false);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setInterval(() => {
      if (!startedAt.current) return;
      const inItem = (Date.now() - startedAt.current) / 1000;
      setSeconds(offset.current / (pace * rate) + inItem);
      if (!reportsWords.current) setPosition(offset.current + Math.round(inItem * pace * rate));
    }, 250);
    return () => window.clearInterval(timer);
  }, [playing, pace, rate]);

  const stop = () => {
    run.current += 1;
    if (canSpeak) window.speechSynthesis.cancel();
  };

  // Leaving the reader silences it
  useEffect(() => stop, []);

  const speakFrom = (start, speed, from = 0) => {
    stop();
    const mine = run.current;
    const next = (i, at = 0) => {
      if (i >= texts.length) {
        offset.current = 0;
        setPlaying(false);
        setIndex(null);
        setPosition(null);
        return;
      }
      const spoken = texts[i].slice(at);
      const utterance = new SpeechSynthesisUtterance(spoken);
      utterance.lang = voiceLang;
      utterance.rate = speed;
      utterance.onstart = () => {
        if (mine === run.current) startedAt.current = Date.now();
      };
      utterance.onboundary = (event) => {
        if (mine !== run.current || (event.name && event.name !== 'word')) return;
        reportsWords.current = true;
        setPosition(at + event.charIndex);
      };
      utterance.onend = () => {
        if (mine !== run.current) return;
        const took = startedAt.current ? (Date.now() - startedAt.current) / 1000 : 0;
        // Short items are mostly the pause around them, so they would skew the pace
        if (took > 1 && spoken.length > 40) setPace((p) => (p + spoken.length / took / speed) / 2);
        next(i + 1);
      };
      utterance.onerror = () => mine === run.current && setPlaying(false);
      startedAt.current = null;
      offset.current = at;
      setSeconds(at / (pace * speed));
      setIndex(i);
      setPosition(at);
      window.speechSynthesis.speak(utterance);
    };
    setPlaying(true);
    next(start, from);
  };

  const pause = () => {
    if (!playing) return;
    stop();
    if (index !== null && position !== null) offset.current = wordStart(texts[index], Math.min(position, texts[index].length));
    setSeconds(offset.current / (pace * rate));
    setPlaying(false);
  };
  const seek = time => {
    if (!texts.length) return;
    const lengths = texts.map(t => t.length);
    const cps = pace * rate;
    const target = locate(lengths, time, cps);
    const from = wordStart(texts[target.index], target.offset);
    if (playing) return speakFrom(target.index, rate, from);
    offset.current = from;
    setIndex(target.index);
    setPosition(from);
    setSeconds(from / cps);
  };
  return {
    index,
    playing,
    position,
    progress: speechProgress(texts.map((t) => t.length), index, seconds, pace * rate),
    rate,
    toggle: () => {
      if (!playing) return speakFrom(index ?? 0, rate, offset.current);
      pause();
    },
    playFrom: (i) => speakFrom(i, rate),
    // Sets where listening will start, without speaking
    moveTo: (i) => {
      offset.current = 0;
      setSeconds(0);
      setIndex(i);
      setPosition(null);
    },
    changeRate: (speed) => {
      setRate(speed);
      if (playing) speakFrom(index ?? 0, speed, offset.current);
      else setSeconds(offset.current / (pace * speed));
    },
    pause,
    seek,
    // Jumps by an estimated number of seconds, landing on the start of a word.
    skip: delta => seek(speechProgress(texts.map(t => t.length), index, seconds, pace * rate).elapsed + delta),
  };
};
