import { bookCodes } from '../data/translations.js';
import { bibleBooks } from '../data/bibleBooks.js';

// These recordings are explicitly released into the public domain by their
// publishers. Play directly from the published chapter files, only on demand.
const PD = 'https://www.publicdomainaudiobibles.com';
const BSB = 'https://audiotreasure.com/content/BSB';
const spanishNames = ('Gen Exo Lev Num Deu Jos Jue Rut 1Sam 2Sam 1Rey 2Rey 1Cron 2Cron Esd Neh Est Job Sal Pro Ecl Can Isa Jer Lam Eze Dan Ose Joel Amos Abd Jon Miq Nah Hab Sof Hag Zac Mal Mat Mar Luc Juan Hec Rom 1Cor 2Cor Gal Efe Fil Col 1Tes 2Tes 1Tim 2Tim Tito Fil Heb San 1Ped 2Ped 1Juan 2Juan 3Juan Jud Apo').split(' ');
const pad = (n, width) => String(n).padStart(width, '0');

export const publicAudioSource = (language, versionId) => {
  if (language === 'en' && ['local-bsb', '3034'].includes(String(versionId))) return {
    id: 'bsb', title: 'Berean Standard Bible — Barry Hays', extension: 'm4a',
    credit: 'Barry Hays. Berean Standard Bible audio (CC0 1.0). AudioTreasure.com / Berean Bible.',
    page: BSB + '/index.htm',
    url: (book, chapter) => `${BSB}/${bookCodes[book]}${pad(chapter, book === 18 ? 3 : 2)}.m4a`,
  };
  if (language === 'en' && ['local-kjv', '1'].includes(String(versionId))) return {
    id: 'kjv', title: 'King James Version — Public Domain Audio Bibles', extension: 'mp3',
    credit: 'PublicDomainAudioBibles.com, synthetic narration (2018), released into the public domain in the USA.',
    page: PD + '/KJV.html',
    url: (book, chapter) => `${PD}/content/mp3/KJV/${bookCodes[book]}${pad(chapter, 2)}.mp3`,
  };
  if (language === 'es' && ['local', '1718'].includes(String(versionId))) return {
    id: 'rvr1909', title: 'Reina-Valera 1909 — Public Domain Audio Bibles', extension: 'mp3',
    credit: 'PublicDomainAudioBibles.com, narración sintética (2017), dominio público.',
    page: PD + '/RVA1909.html',
    url: (book, chapter) => `${PD}/content/mp3/RVA1909/${pad(book + 1, 2)}_${spanishNames[book]}${pad(chapter, 3)}.mp3`,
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
  return base ? `${base.replace(/\/$/, '')}/${source.id}/${book}-${chapter}.${source.extension}` : source.url(book, chapter);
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
  return { title: source.title, credit: source.credit, source: source.page, sourceId: source.id, chapterOnly: true, tracks };
}
