import { useEffect, useState } from 'react';
import { bibleTexts, bookCodes } from '../../data/translations';
import { chaptersOf } from '../../utils/progress';
import { loadVersion, localVersion, saveVersion } from '../../utils/versions';
import { hasYouVersion, listVersions } from '../../utils/youversion';
import Reader from './Reader';

const VOICES = { pt: 'pt-BR', en: 'en-US', es: 'es-ES', ro: 'ro-RO' };

// The reader plus the choice of Bible version for the selected language
const VersionedReader = ({ language, day, r, ...props }) => {
  const [version, setVersion] = useState(() => loadVersion(language));
  const [online, setOnline] = useState([]);

  useEffect(() => {
    if (!hasYouVersion) return undefined;
    let cancelled = false;
    listVersions(language)
      .then((list) => !cancelled && setOnline(list))
      .catch((error) => console.error('Could not list the Bible versions:', error));
    return () => {
      cancelled = true;
    };
  }, [language]);

  const local = localVersion(language);
  // Only versions that have every book of the day; the current one stays listed while the list loads
  const books = chaptersOf(day).map((c) => c.book);
  const available = online.filter((v) => books.every((book) => !v.books || v.books.includes(bookCodes[book])));
  const options = [
    ...(local ? [{ ...local, title: `${local.title} (${r.offline})` }] : []),
    ...available,
    ...(version && version.id !== 'local' && !available.some((v) => v.id === version.id) ? [version] : []),
  ];

  const choose = (id) => {
    const next = String(id) === 'local' ? local : options.find((v) => String(v.id) === String(id));
    setVersion(next);
    saveVersion(language, next);
  };

  const text =
    version &&
    (version.id === 'local'
      ? { ...bibleTexts[language], id: 'local' }
      : { id: version.id, name: version.abbreviation, title: version.title, voice: VOICES[language] });

  return (
    <Reader
      key={version?.id}
      {...props}
      day={day}
      r={r}
      language={language}
      text={text}
      versions={options}
      onVersion={choose}
      // Without internet the site's own text takes over, without changing the saved choice
      onUnavailable={local && version?.id !== 'local' ? () => setVersion(local) : null}
    />
  );
};

export default VersionedReader;
