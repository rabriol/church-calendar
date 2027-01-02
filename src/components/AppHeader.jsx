import { LANGUAGES, BIBLE_LANGUAGES, getAgendaStrings } from '../i18n/agendaStrings';
import { getReadingStrings } from '../i18n/readingStrings';
import { tabHref } from '../utils/siteRoutes';

// Header shared by the two areas: church title, the area's own heading, languages and tabs
const AppHeader = ({ language, onLanguage, tab, children }) => {
  const r = getReadingStrings(language);
  const tabs = [
    { id: 'agenda', label: r.tabAgenda },
    { id: 'leitura', label: r.tabReading },
  ];
  return (
    <header className="bg-white border-b border-line sticky top-0 z-20">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-7 pt-3 flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <img src={`${import.meta.env.BASE_URL}logo.png`} alt="" width="28" height="28" className="w-7 h-7 rounded-md object-contain" />
          <span className="font-display text-lg font-bold leading-none text-ink">{getAgendaStrings(language).title}</span>
        </div>

        {/* The language selector aligns with the month or reading title. */}
        <div className="flex items-center justify-between gap-2">
          <div data-testid="header-heading" className="flex flex-col flex-1 min-w-0">
            {children}
          </div>
          <div className={`flex shrink-0 gap-0.5 ${tab === 'leitura' ? 'max-[430px]:grid max-[430px]:grid-cols-3' : ''}`} role="group" aria-label="Idioma / Language">
            {(tab === 'leitura' ? BIBLE_LANGUAGES : LANGUAGES).map((lang) => (
              <button
                key={lang.id}
                type="button"
                lang={lang.id}
                aria-label={lang.name}
                aria-pressed={language === lang.id}
                onClick={() => onLanguage(lang.id)}
                className={`h-11 ${tab === 'leitura' ? 'min-w-11' : 'min-w-[34px] sm:min-w-[44px]'} px-1 sm:px-2 rounded-lg text-[13px] font-bold transition-colors ${
                  language === lang.id ? 'bg-accent text-white' : 'text-muted hover:bg-soft'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        <nav className="flex gap-4 sm:gap-6">
          {tabs.map((t) => (
            <a
              key={t.id}
              href={tabHref(t.id, window.location, language)}
              aria-current={tab === t.id ? 'page' : undefined}
              className={`h-11 flex items-center border-b-[3px] font-bold ${
                tab === t.id ? 'border-accent text-accent' : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {t.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
};

export default AppHeader;
