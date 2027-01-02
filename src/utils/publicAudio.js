import { bookCodes } from '../data/translations.js';
import { bibleBooks } from '../data/bibleBooks.js';

// Stream the original published chapter URLs on demand. Rights and hosting
// restrictions vary per provider; do not copy or mirror direct-only recordings.
const MONTOYA = 'https://theaudiopower.com/SRV/Recordings';
const AO_AUDIO = 'https://audio.bible.helloao.org/api';
const DAVAR_PAGE = 'https://listen.talkingbibles.org/en/language/pan-0071-04-bb';
const VACHAN_IRV = 'https://vachan.sgp1.cdn.digitaloceanspaces.com/audio_bibles/pan/irv';
// Talking Bibles uses separate book numbering for the Old and New Testaments.
const punjabiBooks = ('01_genesis 02_exodus 03_leviticus 04_numbers 05_deuteronomy 06_joshua 07_judges 08_ruth 09_1-samuel 10_2-samuel 11_1-kings 12_2-kings 13_1-chronicles 14_2-chronicles 15_ezra 16_nehemiah 17_esther 18_job 19_psalms 20_proverbs 21_ecclesiastes 22_song-of-solomon 23_isaiah 24_jeremiah 25_lamentations 26_ezekiel 27_daniel 28_hosea 29_joel 30_amos 31_obadiah 32_jonah 33_micah 34_nahum 35_habakkuk 36_zephaniah 37_haggai 38_zechariah 39_malachi 01_matthew 02_mark 03_luke 04_john 05_acts 06_romans 07_1-corinthians 08_2-corinthians 09_galatians 10_ephesians 11_philippians 12_colossians 13_1-thessalonians 14_2-thessalonians 15_1-timothy 16_2-timothy 17_titus 18_philemon 19_hebrews 20_james 21_1-peter 22_2-peter 23_1-john 24_2-john 25_3-john 26_jude 27_revelation').split(' ');
const BSB = 'https://audiotreasure.com/content/BSB';
const DAN = 'https://www.audiotreasure.com/content/KJV_AT';
const DORA = 'https://mp3.only.bible/v3/pt/nbv-pt/ai-pf-dora';
// Exact filename stems from AudioTreasure's chapter selector. Job lacks the
// separator, and Song of Solomon uses underscores. Zechariah 14 is available
// although the source selector omits that entry.
const danNames = ('01_Genesis 02_Exodus 03_Leviticus 04_Numbers 05_Deuteronomy 06_Joshua 07_Judges 08_Ruth 09_1Samuel 10_2Samuel 11_1Kings 12_2Kings 13_1Chronicles 14_2Chronicles 15_Ezra 16_Nehemiah 17_Esther 18Job 19_Psalms 20_Proverbs 21_Ecclesiastes 22_Song_of_Solomon 23_Isaiah 24_Jeremiah 25_Lamentations 26_Ezekiel 27_Daniel 28_Hosea 29_Joel 30_Amos 31_Obadiah 32_Jonah 33_Micah 34_Nahum 35_Habakkuk 36_Zephaniah 37_Haggai 38_Zechariah 39_Malachi 40_Matthew 41_Mark 42_Luke 43_John 44_Acts 45_Romans 46_1Corinthians 47_2Corinthians 48_Galatians 49_Ephesians 50_Philippians 51_Colossians 52_1Thessalonians 53_2Thessalonians 54_1Timothy 55_2Timothy 56_Titus 57_Philemon 58_Hebrews 59_James 60_1Peter 61_2Peter 62_1John 63_2John 64_3John 65_Jude 66_Revelation').split(' ');
const montoyaNames = ('Génesis|Éxodo|Levítico|Números|Deuteronomio|Josué|Jueces|Rut|1 Samuel|2 Samuel|1 Reyes|2 Reyes|1 Crónicas|2 Crónicas|Esdras|Nehemías|Ester|Job|Salmos|Proverbios|Eclesiastés|Cantares|Isaías|Jeremías|Lamentaciones|Ezequiel|Daniel|Oseas|Joel|Amós|Abdías|Jonás|Miqueas|Nahum|Habacuc|Sofonías|Hageo|Zacarías|Malaquías|Mateo|Marcos|Lucas|Juan|Hechos|Romanos|1 Corintios|2 Corintios|Gálatas|Efesios|Filipenses|Colosenses|1 Tesalonicenses|2 Tesalonicenses|1 Timoteo|2 Timoteo|Tito|Filemón|Hebreos|Santiago|1 Pedro|2 Pedro|1 Juan|2 Juan|3 Juan|Judas|Apocalipsis').split('|');
const pad = (n, width) => String(n).padStart(width, '0');

// Talking Bibles explicitly restricts its audio endpoint to same-origin.
// Link to the chapter on the source site; never proxy or bypass the restriction.
export const externalAudioPage = (versionId, {book,chapter}) =>
  versionId === 'helloao-pan_irv' && punjabiBooks[book] && Number.isInteger(chapter) &&
  chapter > 0 && chapter <= (bibleBooks[book]?.chapters || 0)
    ? `${DAVAR_PAGE}/${punjabiBooks[book]}?chapter=${chapter}` : null;

export const publicAudioSource = (language, versionId) => {
  // The source explicitly licenses both the recording and the corresponding
  // Biblica Open NBV edition (2025-05-15, rev. 1) under CC BY-SA 4.0.
  if (language === 'pt' && versionId === 'local-nbv') return {
    id: 'nbv-dora', title: 'Nova Bíblia Viva — IA Dora', extension: 'mp3',
    credit: 'Áudio: only.bible, voz sintética feminina Dora. ℗ 2026 only.bible. Biblica® Open Nova Bíblia Viva™ © 2007, 2010 Biblica, Inc. Áudio e texto: CC BY-SA 4.0.',
    page: 'https://only.bible/pt/audio/ai-pf-dora-nbv-pt/',
    terms: 'https://creativecommons.org/licenses/by-sa/4.0/',
    // Do not assume that an optional pre-existing public-domain mirror has
    // this recording. Stream the licensed source directly until provisioned.
    directOnly: true,
    url: (book, chapter) => `${DORA}/${bookCodes[book].toLowerCase()}-${pad(chapter, 3)}.mp3`,
  };
  if (language === 'en' && ['local-bsb', '3034'].includes(String(versionId))) return {
    id: 'bsb', title: 'Berean Standard Bible — Barry Hays', extension: 'm4a',
    credit: 'Barry Hays. Berean Standard Bible audio (CC0 1.0). AudioTreasure.com / Berean Bible.',
    page: BSB + '/index.htm',
    url: (book, chapter) => `${BSB}/${bookCodes[book]}${pad(chapter, book === 18 ? 3 : 2)}.m4a`,
  };
  if (language === 'en' && ['local-kjv', '1'].includes(String(versionId))) return {
    id: 'kjv-dan-wagner', title: 'King James Version — Dan Wagner', extension: 'mp3',
    credit: 'Rev. Dan Wagner (1999), Talking Bibles International / Audio Scriptures International. Streamed from AudioTreasure.com for noncommercial ministry use.',
    page: 'https://www.audiotreasure.com/AT_KJVA.htm',
    terms: 'https://www.audiotreasure.com/faq.htm',
    // This permission is for ministry use. Do not copy/rehost these recordings
    // without confirming the full recording and copyright-notice conditions.
    directOnly: true,
    url: (book, chapter) => `${DAN}/${danNames[book]}${pad(chapter, 3)}.mp3`,
  };
  if (language === 'es' && ['local', '1718'].includes(String(versionId))) return {
    id: 'rvr1909-samuel-montoya', title: 'Reina-Valera 1909 — Samuel Montoya', extension: 'mp3',
    credit: 'Narración: Samuel Montoya. Reina-Valera 1909. Audio Power; archivos originales enlazados, sin redistribución local.',
    page: 'https://theaudiopower.org/translations/rv/', directOnly: true,
    url: (book, chapter) => `${MONTOYA}/${encodeURIComponent(montoyaNames[book] + (bibleBooks[book].chapters === 1 ? '' : ` ${chapter}`))}.mp3`,
  };
  // These editions may be chosen independently of the interface language. The
  // URLs are the provider-published recording aliases, not the text IDs.
  if (versionId === 'helloao-ron_wp') return {
    id: 'cornilescu-wordproject-ao', title: 'Biblia Cornilescu — WordProject', extension: 'mp3',
    credit: 'Înregistrare WordProject, furnizată prin AO Lab Free Use Bible API. Audio streamed from AO Lab, not the WordProject servers; no local copy.',
    page: 'https://www.wordproject.org/bibles/ro/index.htm',
    terms: 'https://bible.helloao.org/docs/terms/', directOnly: true,
    url: (book, chapter) => `${AO_AUDIO}/ron_924/${bookCodes[book]}/${chapter}/audio/wordproject.mp3`,
  };
  if (versionId === 'helloao-cmn_cu1') return {
    id: 'cuv-mandarin-ao', title: '新标点和合本 — 普通话 (Mandarin)', extension: 'mp3',
    credit: 'Chinese Union Version (Mandarin narration), AO Lab Free Use Bible API. Original recording streamed from AO Lab; no local copy.',
    page: 'https://bible.helloao.org/docs/', terms: 'https://bible.helloao.org/docs/terms/', directOnly: true,
    url: (book, chapter) => `${AO_AUDIO}/cmn_cuv/${bookCodes[book]}/${chapter}/audio/mandarin.mp3`,
  };
  if (versionId === 'helloao-pan_irv') return {
    id: 'punjabi-irv-davar', title: 'Punjabi IRV — Davar Partners International', extension: 'mp3',
    credit: 'Punjabi Indian Revised Audio Version, ℗ 2021 Davar Partners International, CC BY-SA 4.0. Indian Revised Version (Eastern Punjabi), © 2017, 2019 Bridge Connectivity Solutions Pvt. Ltd. Audio streamed from the official Vachan/BCS media catalog, resource 6; no local copy.',
    page: 'https://vachanonline.com/api/audio-bible?resource_id=6',
    terms: 'https://creativecommons.org/licenses/by-sa/4.0/', directOnly: true,
    url: (book, chapter) => `${VACHAN_IRV}/${bookCodes[book].toLowerCase()}/${chapter}.mp3`,
  };
  return null;
};

// Never play a full chapter instead of a precisely scheduled verse interval.
export const publicAudioAvailable = (language, versionId, chapters) =>
  Boolean(publicAudioSource(language, versionId) && chapters.length && chapters.every(c =>
    !c.fromVerse && !c.toVerse && Number.isInteger(c.book) && Number.isInteger(c.chapter) &&
    c.chapter > 0 && c.chapter <= (bibleBooks[c.book]?.chapters || 0)
  ));

export function publicAudioUrl(source, {book, chapter}, base = '') {
  // Optional self-hosted static directory on a separately configured HTTPS
  // origin; no Cloudflare R2 account or other paid integration is required.
  return base && !source.directOnly ? `${base.replace(/\/$/, '')}/${source.id}/${book}-${chapter}.${source.extension}` : source.url(book, chapter);
}

export function mediaDuration(url, timeout = 10000) {
  return new Promise((resolve, reject) => {
    const media = new Audio();
    let timer;
    const finish = (error, value) => {
      clearTimeout(timer);
      media.onloadedmetadata = null;
      media.onerror = null;
      media.removeAttribute('src');
      media.load();
      if (error) reject(error); else resolve(value);
    };
    media.preload = 'metadata';
    media.onloadedmetadata = () => Number.isFinite(media.duration) && media.duration > 0
      ? finish(null, media.duration) : finish(new Error('Invalid audio duration'));
    media.onerror = () => finish(new Error('Public audio unavailable'));
    timer = setTimeout(() => finish(new Error('Public audio metadata timeout')), timeout);
    media.src = url;
  });
}

export async function loadPublicNarration(language, versionId, chapters, getDuration = mediaDuration, base = '') {
  if (!publicAudioAvailable(language, versionId, chapters)) throw new Error('No exact public chapter recording');
  const source = publicAudioSource(language, versionId);
  const tracks = await Promise.all(chapters.map(async c => {
    const url = publicAudioUrl(source, c, base);
    const duration = await getDuration(url);
    if (!Number.isFinite(duration) || duration <= 0) throw new Error('Invalid public audio duration');
    return { book: c.book, chapter: c.chapter, url, duration, timings: [], verses: {} };
  }));
  return { title: source.title, credit: source.credit, source: source.page, terms: source.terms, sourceId: source.id, chapterOnly: true, tracks };
}
