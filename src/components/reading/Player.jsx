import { useEffect, useState } from 'react';
import { trackUsage } from '../../utils/analytics';
import { formatClock } from '../../utils/speech';
import { Play } from '../agenda/Icons';

const RATES = [0.8, 1, 1.25];
const side = 'min-w-11 min-h-11 rounded-xl font-bold text-sm text-accent hover:bg-soft disabled:opacity-50';

const ChapterSkip = ({ previous = false }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    {previous ? <path d="M5 5h2v14H5zM19 5v14L9 12z" /> : <path d="M17 5h2v14h-2zM5 5v14l10-7z" />}
  </svg>
);

const Pause = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M7 5h4v14H7zM13 5h4v14h-4z" />
  </svg>
);

// One responsive, on-demand dock for all reader layouts. The reader measures
// its height so the dock never consumes a verse or the pagination controls.
export function AudioDock({ panelRef, speech, book, chapter, verseNumber, source, sourceUrl, termsUrl, chapterOnly, exact, disabled, loading, onSeek, onClose, onPreviousChapter, onNextChapter, hasPreviousChapter, hasNextChapter, completionAction, r }) {
  const [more, setMore] = useState(false);
  useEffect(() => {
    if (!more) return;
    const close = e => { if (e.key === 'Escape') setMore(false); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [more]);
  const total = Math.max(0, speech.progress.total || 0);
  const elapsed = Math.max(0, Math.min(total, speech.progress.elapsed || 0));
  const status = loading ? r.loadingAudio : source;
  return (
    <aside ref={panelRef} data-testid="audio-dock" aria-label={r.audioPlayer}
      className="fixed bottom-0 inset-x-2 sm:inset-x-3 z-30 mx-auto max-w-[840px] pb-[max(8px,env(safe-area-inset-bottom))] before:absolute before:inset-y-0 before:left-1/2 before:w-screen before:-translate-x-1/2 before:bg-ground before:-z-10 before:pointer-events-none">
      <div className="relative bg-white border border-line rounded-2xl text-ink px-3 py-2 sm:px-4 grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
        <div className="min-w-0 col-start-1 row-start-1">
          <h3 className="font-display font-bold text-lg leading-tight truncate" title={`${book} ${chapter}`}>{book} {chapter}{verseNumber ? `:${verseNumber}` : ''}</h3>
          <p className="text-xs text-muted truncate" role={loading ? 'status' : undefined} title={status}>{status}</p>
        </div>
        <div className="col-start-2 row-start-1 sm:col-start-3 justify-self-end flex items-center gap-1">
          <button type="button" aria-label={r.audioOptions} aria-expanded={more} onClick={() => setMore(v => !v)} className={`${side} ${more ? 'bg-accent-tint' : ''}`}>···</button>
          <button type="button" aria-label={r.closeAudio} onClick={onClose} className={side + ' text-xl'}>×</button>
        </div>
        <div className="col-span-2 row-start-3 sm:col-span-1 sm:col-start-2 sm:row-start-1 flex items-center justify-center gap-0 sm:gap-1">
          <button type="button" aria-label={`${r.speed}: ${speech.rate}×`} disabled={disabled} onClick={() => speech.changeRate(RATES[(RATES.indexOf(speech.rate) + 1) % RATES.length])} className={side}>{speech.rate}×</button>
          <button type="button" title={r.previousAudioChapter} aria-label={r.previousAudioChapter} disabled={disabled || !hasPreviousChapter} onClick={onPreviousChapter} className={side + ' flex items-center justify-center'}><ChapterSkip previous /></button>
          <button type="button" aria-label={r.rewind} disabled={disabled} onClick={() => onSeek(elapsed - 10)} className={side}>−10s</button>
          <button type="button" aria-label={speech.playing ? r.pause : r.listen} disabled={disabled} onClick={() => { if (!speech.playing) trackUsage('bible_audio_play_requested'); speech.toggle(); }} className="rounded-full flex items-center justify-center w-12 h-12 bg-accent hover:bg-accent-dark text-white disabled:opacity-50">
            {speech.playing ? <Pause size={24} /> : <Play size={24} />}
          </button>
          <button type="button" aria-label={r.forward} disabled={disabled} onClick={() => onSeek(elapsed + 10)} className={side}>+10s</button>
          <button type="button" title={r.nextAudioChapter} aria-label={r.nextAudioChapter} disabled={disabled || !hasNextChapter} onClick={onNextChapter} className={side + ' flex items-center justify-center'}><ChapterSkip /></button>
        </div>
        <div className="col-span-2 sm:col-span-3 row-start-2 sm:row-start-2 flex items-center gap-2 text-xs font-semibold text-muted tabular-nums min-w-0">
          <span>{formatClock(elapsed)}</span>
          <input type="range" aria-label={r.audioPosition} min="0" max={total || 1} step="any" value={elapsed} disabled={disabled || !total}
            onChange={e => onSeek(Number(e.target.value))} className="min-w-0 w-full h-11 accent-accent cursor-pointer disabled:opacity-50" />
          <span>{exact ? '' : '≈'}{formatClock(total)}</span>
        </div>
        {more && <div className="absolute bottom-full mb-2 right-0 left-0 sm:left-auto sm:w-72 bg-white border border-line rounded-xl p-3 flex flex-col gap-2" data-testid="audio-options">
          {completionAction}
          {chapterOnly && <p className="text-xs text-muted">{r.chapterAudioNote}</p>}
          {(sourceUrl || termsUrl) && <div className="flex flex-wrap gap-3 text-xs text-accent">
            {sourceUrl && <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="underline min-h-11 flex items-center">{r.source}</a>}
            {termsUrl && <a href={termsUrl} target="_blank" rel="noopener noreferrer" className="underline min-h-11 flex items-center">{r.audioTerms}</a>}
          </div>}
        </div>}
      </div>
    </aside>
  );
}
