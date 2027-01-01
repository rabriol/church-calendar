import AnalyticsPrivacy from './AnalyticsPrivacy';
import { getReadingStrings } from '../i18n/readingStrings';
import { getFooterStrings } from '../i18n/footerStrings';
import { tabHref } from '../utils/siteRoutes';

const CHURCH_WEBSITE = 'https://www.sdarmncc.org/orangevale';

export default function AppFooter({ language, tab }) {
  const r = getReadingStrings(language);
  const f = getFooterStrings(language);
  const links = [
    { id: 'agenda', name: r.tabAgenda },
    { id: 'leitura', name: r.tabReading },
  ];
  return (
    <footer aria-label={f.footer} data-testid="app-footer" className="mt-auto shrink-0 bg-accent text-white font-sans">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-7 pt-7 pb-4">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-5 sm:gap-10 pb-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 mb-3">
              <img src={`${import.meta.env.BASE_URL}logo.png`} width="44" height="44" alt="" className="w-11 h-11 rounded-lg bg-white p-1 object-contain shrink-0" />
              <span className="font-display font-bold text-[26px] leading-none">NCC</span>
            </div>
            <p lang="en" className="text-[15px] font-semibold">Northern California Conference</p>
            <p lang="en" className="text-sm text-accent-tint mt-1">Seventh Day Adventist Reform Movement</p>
          </div>
          <nav aria-label={f.navigation} className="flex flex-col items-start sm:min-w-[160px]">
            <p className="text-xs text-accent-tint font-bold uppercase tracking-wide">{f.navigation}</p>
            {links.map(link => (
              <a key={link.id} href={tabHref(link.id, window.location, language)} aria-current={tab === link.id ? 'page' : undefined}
                className="min-h-11 flex items-center text-sm font-semibold hover:underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                onClick={() => { if (tab === link.id) window.scrollTo(0, 0); }}>
                {link.name}
              </a>
            ))}
            <a href={CHURCH_WEBSITE} className="min-h-11 flex items-center text-sm font-semibold hover:underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              {f.churchWebsite}
            </a>
          </nav>
        </div>
        <p className="border-t border-white/25 pt-4 text-xs text-accent-tint">© NCC · SDARM</p>
        <AnalyticsPrivacy language={language} />
      </div>
    </footer>
  );
}
