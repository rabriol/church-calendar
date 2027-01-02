import { trackUsage } from '../../utils/analytics';
import { useEffect, useRef, useState } from 'react';
import { localText, helloAOText } from '../../data/translations';
import { chaptersOf } from '../../utils/progress';
import { loadVersion, defaultVersion, saveVersion } from '../../utils/versions';
import { hasYouVersion, listVersions } from '../../utils/youversion';
import Reader from './Reader';
import { buildGroupedVersionOptions, versionIdentity, versionValue, PROVIDER_LANGUAGES } from '../../utils/versionCatalog';

const VOICES = { pt: 'pt-BR', en: 'en-US', es: 'es-ES', ro: 'ro-RO', zh: 'zh-CN', pa: 'pa-IN' };

const VersionedReader = ({ language, day, r, ...props }) => {
  const [audioOpen, setAudioOpen] = useState(props.startMode === 'listen');
  const [version, setVersion] = useState(() => loadVersion(language));
  const [online, setOnline] = useState({});
  const [fallbackFrom, setFallbackFrom] = useState(null);
  const discovering = useRef(false);
  const loaded = useRef(new Set());
  const mounted = useRef(true);
  const selectedLanguage = version?.language || language;
  const fallback = defaultVersion(selectedLanguage);
  const discover = async () => {
    if (!hasYouVersion || discovering.current) return;
    const pending = PROVIDER_LANGUAGES.filter(lang => !loaded.current.has(lang));
    if (!pending.length) return;
    discovering.current = true;
    try {
      const results = await Promise.allSettled(pending.map(lang => listVersions(lang)));
      const next = {};
      results.forEach((result, i) => {
        const lang = pending[i];
        if (result.status === 'fulfilled') { next[lang] = result.value; loaded.current.add(lang); }
        else console.warn(`Could not list ${lang} Bible versions:`, result.reason);
      });
      if (mounted.current) setOnline(previous => ({ ...previous, ...next }));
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
  const options = buildGroupedVersionOptions(language, online, books, version);
  const choose = value => {
    const next = options.find(v => v.value === value);
    if (!next) return;
    if (versionIdentity(next) !== versionIdentity(version)) trackUsage('bible_version_changed', language);
    setFallbackFrom(null);
    setVersion(next);
    saveVersion(language, next);
  };
  const edition = version && (localText(selectedLanguage, version.id) || helloAOText(version.id) ||
    { id: version.id, name: version.abbreviation, title: version.title, voice: VOICES[selectedLanguage] });
  const text = edition && { ...edition, language: selectedLanguage, selectionValue: versionValue(version, language) };
  return (
    <Reader key={versionIdentity(version)} {...props} day={day} r={r} language={language}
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
