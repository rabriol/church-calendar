import { useEffect, useState } from 'react';
import AnalyticsPage from './components/AnalyticsPage';
import AgendaPage from './components/agenda/AgendaPage';
import ReadingPage from './components/reading/ReadingPage';
import { LanguageProvider } from './contexts/LanguageContext';
import { siteForHost, siteForLocation, redirectForLocation } from './utils/siteRoutes';

const isReading = () => siteForLocation(window.location) === 'leitura';

function App() {
  const [reading, setReading] = useState(isReading);
  const hostSite = siteForHost(window.location.hostname);
  const redirect = redirectForLocation(window.location);

  useEffect(() => {
    const onHash = () => {
      const target = redirectForLocation(window.location);
      if (target) window.location.replace(target);
      else setReading(isReading());
    };
    onHash();
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  if (redirect) return null;

  return (
    <LanguageProvider reading={reading}>
      <AnalyticsPage />
      {/* The agenda stays mounted, keeping its month and loaded events */}
      {hostSite !== 'leitura' && <div hidden={reading}>
        <AgendaPage />
      </div>}
      {reading && <ReadingPage />}
    </LanguageProvider>
  );
}

export default App;
