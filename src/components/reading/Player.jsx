import { trackUsage } from '../../utils/analytics';
import { formatClock } from '../../utils/speech';
import { Play } from '../agenda/Icons';
import VerseFollow from './VerseFollow';

const RATES = [0.8, 1, 1.25];

const Pause = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M7 5h4v14H7zM13 5h4v14h-4z" />
  </svg>
);

const PlayButton = ({ speech, r, className, size, disabled }) => (
  <button type="button" aria-label={speech.playing ? r.pause : r.listen} onClick={() => { if (!speech.playing) trackUsage('bible_audio_play_requested'); speech.toggle(); }} disabled={disabled} className={`rounded-full flex items-center justify-center flex-none disabled:opacity-50 ${className}`}>
    {speech.playing ? <Pause size={size} /> : <Play size={size} />}
  </button>
);

const Progress = ({ speech, r, className }) => (
  <div
    role="progressbar"
    aria-label={r.listen}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={Math.round(speech.progress.fraction * 100)}
    className={`bg-line overflow-hidden ${className}`}
  >
    <div className="h-full bg-accent transition-[width] duration-300 ease-linear" style={{ width: `${speech.progress.fraction * 100}%` }} />
  </div>
);

const side = 'min-w-11 min-h-11 w-full rounded-full font-bold text-sm text-accent hover:bg-soft disabled:opacity-50';

// The full player: cover, the verse being read, time and controls
export const ListenView = ({ speech, book, chapter, verseNumber, verses, activeVerseId, position, exact, chapterOnly, completionAction, disabled, r }) => (
  <div className="flex flex-col items-center gap-4 text-center">
    <div data-testid="audio-cover" className="w-[min(62vw,29vh,260px)] aspect-square rounded-[18px] bg-accent text-white relative overflow-hidden flex flex-col justify-end p-4 text-left [container-type:inline-size]" aria-hidden="true">
      <span className={`absolute top-0 right-2 font-display font-bold leading-none tracking-[-0.07em] opacity-25 ${Number(chapter) >= 100 ? 'text-[56cqw]' : 'text-[76cqw]'}`}>{chapter}</span>
      <span className="relative font-display text-[clamp(1.125rem,12cqw,1.75rem)] font-bold leading-tight break-words">{book}</span>
    </div>
    <h3 className="font-display text-[25px] lg:text-[28px] font-bold leading-tight">
      {book} {chapter}{verseNumber ? `:${verseNumber}` : ''}
    </h3>
    {completionAction}
    <div className="w-full max-w-[420px] flex flex-col gap-1">
      <Progress speech={speech} r={r} className="h-1.5 rounded-full" />
      <div className="flex justify-between text-xs font-semibold text-muted tabular-nums">
        <span>{formatClock(speech.progress.elapsed)}</span>
        <span>{exact ? '' : '≈'}{formatClock(speech.progress.total)}</span>
      </div>
    </div>
    <div className="grid grid-cols-[1fr_1fr_auto_1fr_1fr] items-center gap-1 sm:gap-3 w-full max-w-[360px]">
      <span aria-hidden="true" />
      <button type="button" aria-label={r.rewind} disabled={disabled} onClick={() => speech.skip(-10)} className={side}>−10s</button>
      <PlayButton speech={speech} disabled={disabled} r={r} size={28} className="w-16 h-16 bg-accent hover:bg-accent-dark text-white" />
      <button type="button" aria-label={r.forward} disabled={disabled} onClick={() => speech.skip(10)} className={side}>+10s</button>
      <button
        type="button"
        aria-label={`${r.speed}: ${speech.rate}×`}
        disabled={disabled}
        onClick={() => speech.changeRate(RATES[(RATES.indexOf(speech.rate) + 1) % RATES.length])}
        className={`${side} bg-soft text-ink`}
      >
        {speech.rate}×
      </button>
    </div>
     {chapterOnly ? <p className="text-sm text-muted max-w-[36ch] py-6" role="status">{r.chapterAudioNote}</p> :
      <VerseFollow verses={verses} activeId={activeVerseId} position={position} />}
  </div>
);
