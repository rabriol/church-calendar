import { trackUsage } from '../../utils/analytics';
import { useEffect, useRef, useState } from 'react';
import { localText, helloAOText } from '../../data/translations';
import { chaptersOf } from '../../utils/progress';
import { loadVersion, localVersion, localVersions, saveVersion } from '../../utils/versions';
import { hasYouVersion, listVersions } from '../../utils/youversion';
import Reader from './Reader';
import { buildVersionOptions, preferredHelloAOVersion } from '../../utils/versionCatalog';

const VOICES = { pt: 'pt-BR', en: 'en-US', es: 'es-ES', ro: 'ro-RO', zh: 'zh-CN', pa: 'pa-IN' };

const VersionedReader = ({ language, day, r, ...props }) => {
  const [audioOpen, setAudioOpen] = useState(props.startMode === 'listen');
  const [version, setVersion] = useState(() => loadVersion(language));
  const [online, setOnline] = useState([]);
  const [fallbackFrom, setFallbackFrom] = useState(null);
  const discovering = useRef(false);
  const loaded = useRef(false);
  const mounted = useRef(true);
  const local = localVersion(language);
  const fallback = local || preferredHelloAOVersion(language);
  const discover = async () => {
    if (['zh','pa'].includes(language) || !hasYouVersion || loaded.current || discovering.current) return;
    discovering.current = true;
    try {
      const list = await listVersions(language);
      if (mounted.current) { setOnline(list); loaded.current = true; }
    } catch (error) {
      console.warn('Could not list online Bible versions:', error);
    } finally {
      discovering.current = false;
    }
  };
  useEffect(() => {
    mounted.current = true;
    // A local reader makes no YouVersion calls until online options are requested.
    if (!fallback) discover();
    return () => { mounted.current = false; };
    // Remounted by language/day.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const books = chaptersOf(day).map(c => c.book);
  const localOptions = localVersions(language);
  const options = buildVersionOptions(language, online, books, version);
  const choose = id => {
    const next = localOptions.find(v => v.id === id) || options.find(v => String(v.id) === String(id));
    if (!next) return;
    if (String(next.id) !== String(version?.id)) trackUsage('bible_version_changed', language);
    setFallbackFrom(null);
    setVersion(next);
    saveVersion(language, next);
  };
  const text = version && (localText(language, version.id) || helloAOText(version.id) ||
    { id: version.id, name: version.abbreviation, title: version.title, voice: VOICES[language] });
  return (
    <Reader key={version?.id} {...props} day={day} r={r} language={language}
      startMode={audioOpen ? 'listen' : 'read'} onAudioOpen={setAudioOpen}
      text={text} versions={options} onVersion={choose} onDiscoverVersions={discover}
      fallbackFrom={fallbackFrom}
      onUnavailable={fallback && version && /^\d+$/.test(String(version.id)) ? () => {
        setFallbackFrom(version.abbreviation || version.title);
        setVersion(fallback);
      } : null} />
  );
};

export default VersionedReader;
