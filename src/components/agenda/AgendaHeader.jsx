import { LANGUAGES } from '../../i18n/agendaStrings';
import { ChevronLeft, ChevronRight } from './Icons';

const AgendaHeader = ({ s, language, onLanguage, year, month, onPrev, onNext, onToday, isCurrentMonth }) => (
  <header className="bg-white border-b border-line sticky top-0 z-20">
    <div className="max-w-[1280px] mx-auto px-4 lg:px-7 py-3 flex flex-wrap items-center gap-x-3 sm:gap-x-6 gap-y-2">
      <div className="flex-1 min-w-[180px] flex flex-col">
        <span className="text-xs font-semibold tracking-wider uppercase text-muted">{s.title}</span>
        <span className="font-display text-[26px] font-bold leading-tight">
          <span className="capitalize">{s.months[month]}</span> {year}
        </span>
      </div>

      <div className="flex items-center gap-1 order-3 w-full sm:order-none sm:w-auto">
        <button
          type="button"
          onClick={onPrev}
          aria-label={s.previousMonth}
          className="w-11 h-11 rounded-xl border border-line bg-white flex items-center justify-center hover:border-muted"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          onClick={onNext}
          aria-label={s.nextMonth}
          className="w-11 h-11 rounded-xl border border-line bg-white flex items-center justify-center hover:border-muted"
        >
          <ChevronRight size={18} />
        </button>
        {!isCurrentMonth && (
          <button
            type="button"
            onClick={onToday}
            className="h-11 px-4 rounded-xl border border-line bg-white font-semibold hover:border-muted"
          >
            {s.today}
          </button>
        )}
      </div>

      <div className="flex gap-0.5" role="group" aria-label="Idioma / Language">
        {LANGUAGES.map((lang) => (
          <button
            key={lang.id}
            type="button"
            lang={lang.id}
            aria-label={lang.name}
            aria-pressed={language === lang.id}
            onClick={() => onLanguage(lang.id)}
            className={`h-10 min-w-[38px] sm:min-w-[42px] px-1.5 sm:px-2 rounded-lg text-[13px] font-bold transition-colors ${
              language === lang.id ? 'bg-accent text-white' : 'text-muted hover:bg-soft'
            }`}
          >
            {lang.label}
          </button>
        ))}
      </div>
    </div>
  </header>
);

export default AgendaHeader;
