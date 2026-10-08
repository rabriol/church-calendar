import AgendaPage from './components/agenda/AgendaPage';
import { LanguageProvider } from './contexts/LanguageContext';

function App() {
  return (
    <LanguageProvider>
      <AgendaPage />
    </LanguageProvider>
  );
}

export default App;
