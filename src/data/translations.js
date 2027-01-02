// Bible text used per language. `dir` is the folder under public/bible.
// Existing primary versions retain their legacy "local" IDs.
export const bibleTexts = {
  pt: {
    dir: 'pt', name: 'Bíblia Livre', voice: 'pt-BR',
    credit: 'Bíblia Livre, © Diego Santos, Mario Sérgio e Marco Teles. Licença CC BY 3.0 Brasil. Texto convertido para esta página.',
    license: 'https://creativecommons.org/licenses/by/3.0/br/',
  },
  en: { dir: 'en', sectionHeadings: true, name: 'World English Bible', abbreviation: 'WEB', voice: 'en-US', credit: 'World English Bible. Public domain.' },
  es: { dir: 'es', name: 'Reina-Valera 1909', abbreviation: 'RVR1909', voice: 'es-ES', credit: 'Reina-Valera 1909. Dominio público.' },
};

// Additional verified, redistributable editions. Stable IDs are saved per language.
export const additionalBibleTexts = {
  pt: [{ id: 'local-nbv', dir: 'pt-nbv', sectionHeadings: true, name: 'Biblica® Open Nova Bíblia Viva™', displayName: 'Nova Bíblia Viva', abbreviation: 'NBV', voice: 'pt-BR',
    credit: 'Biblica® Open Nova Bíblia Viva™. Copyright © 2007, 2010 by Biblica, Inc. CC BY-SA 4.0. Open.Bible, revisão 1 (2025). Convertido de USX para JSON, sem notas e formatação. O trabalho original está disponível gratuitamente em www.biblica.com e open.bible.',
    license: 'https://creativecommons.org/licenses/by-sa/4.0/', licenseName: 'CC BY-SA 4.0',
    source: 'https://open.bible/bibles/biblica-open-nova-b%C3%ADblia-viva-2007' }],
  en: [{ id: 'local-kjv', dir: 'en-kjv', sectionHeadings: true, name: 'King James Version', abbreviation: 'KJV', voice: 'en-US',
    credit: 'King James Version (1769 standardized text). Public domain in the United States. Source: CrossWire Bible Society and eBible.org. Converted from VPL to JSON.',
    source: 'https://ebible.org/details.php?id=eng-kjv2006' },
    { id: 'local-bsb', dir: 'en-bsb', sectionHeadings: true, name: 'Berean Standard Bible', abbreviation: 'BSB', voice: 'en-US',
      credit: 'Berean Standard Bible (BSB), BSB Publishing, LLC. Public domain dedication, April 30, 2023. eBible.org edition updated December 25, 2026. Converted from VPL to JSON.',
      source: 'https://ebible.org/bible/details.php?id=engbsb',
      license: 'https://berean.bible/terms.htm', licenseName: 'Public domain' }],
  es: [{ id: 'local-vbl', dir: 'es-vbl', name: 'Versión Biblia Libre', abbreviation: 'VBL', voice: 'es-ES',
    credit: 'Versión Biblia Libre, © 2025 Jonathan Gallagher. Traducción: Jonathan Gallagher y Shelly Barrios de Avila. Editores: Gustavo Sanabria y Rebekah Põldaas. Free Bible Ministry. CC BY-SA 4.0. Texto convertido de VPL a JSON.',
    license: 'https://creativecommons.org/licenses/by-sa/4.0/', licenseName: 'CC BY-SA 4.0',
    source: 'https://ebible.org/bible/details.php?id=spavbl' }],
};
export const localTexts = (language) => [
  ...(bibleTexts[language] ? [{ ...bibleTexts[language], id: 'local', abbreviation: bibleTexts[language].abbreviation || bibleTexts[language].name }] : []),
  ...(additionalBibleTexts[language] || []),
];
export const localText = (language, id) => localTexts(language).find(v => v.id === id);

// Published chapter API: each translation retains its own text rights. No bulk
// redistribution or copy of these translations in the repository. New scripture
// languages are grouped in the version selector, independently of the site interface.
const aoSource = 'https://bible.helloao.org/api';
const ccBySa = 'https://creativecommons.org/licenses/by-sa/4.0/';
export const helloAOTexts = [
  { id: 'helloao-ron_wp', helloAO: 'ron_wp', language: 'ro', name: 'Biblia Cornilescu 1924',
    displayName: 'Biblia Cornilescu 1924 (Română)', abbreviation: 'COR', voice: 'ro-RO',
    credit: 'Biblia Cornilescu 1924 (Latin script). Source: WordProject via AO Lab Free Use Bible API. The API identifies this text as public domain; contemporary revised Cornilescu editions have separate rights. Text accessed by chapter, without hosting a copy.',
    source: 'https://www.wordproject.org/bibles/ro/index.htm', license: 'https://www.wordproject.org/contact/new/copyrights.htm', licenseName: 'Source terms' },
  { id: 'helloao-cmn_cu1', helloAO: 'cmn_cu1', language: 'zh', name: '新标点和合本',
    displayName: '新标点和合本 (Chinese Union Version, 简体中文)', abbreviation: 'CUV', voice: 'zh-CN',
    credit: 'Chinese Union Version (Simplified, 新标点和合本). Public domain, eBible.org via AO Lab Free Use Bible API.',
    source: 'https://ebible.org/bible/details.php?id=cmn-cu89s' },
  { id: 'helloao-cmn_cbs', helloAO: 'cmn_cbs', language: 'zh', name: 'Biblica® 圣经当代译本开放资源',
    displayName: '圣经当代译本 (Open Chinese Contemporary Bible, 简体中文)', abbreviation: 'OCCB', voice: 'zh-CN',
    credit: 'Biblica® Open Chinese Contemporary Bible™ (Simplified Script). Copyright © 1979, 2005, 2007, 2011, 2022 by Biblica, Inc. “Biblica” is a trademark registered in the United States Patent and Trademark Office by Biblica, Inc. Used with permission. CC BY-SA 4.0. Original work available at www.biblica.com and open.bible. Text accessed through AO Lab; reader displays verse text and section titles without notes or formatting.',
    source: 'https://ebible.org/details.php?id=cmncbs', license: ccBySa, licenseName: 'CC BY-SA 4.0' },
  { id: 'helloao-pan_irv', helloAO: 'pan_irv', language: 'pa', name: 'ਇੰਡਿਅਨ ਰਿਵਾਇਜ਼ਡ ਵਰਜ਼ਨ (IRV) - ਪੰਜਾਬੀ',
    displayName: 'Indian Revised Version (ਪੰਜਾਬੀ)', abbreviation: 'IRV', voice: 'pa-IN',
    credit: 'The Indian Revised Version Holy Bible in Eastern Punjabi (BCS 2019). Copyright © 2017, 2019 Bridge Connectivity Solutions Pvt. Ltd. CC BY-SA 4.0. eBible.org via AO Lab; reader displays verse text and section titles without notes or formatting.',
    source: 'https://ebible.org/pan/copyright.htm', license: ccBySa, licenseName: 'CC BY-SA 4.0' },
  { id: 'helloao-pan_bib', helloAO: 'pan_bib', language: 'pa', name: 'Biblica® Open ਪੰਜਾਬੀ ਮੌਜੂਦਾ ਤਰਜਮਾ',
    displayName: 'Open Punjabi Contemporary Version (ਪੰਜਾਬੀ)', abbreviation: 'PCV', voice: 'pa-IN',
    credit: 'Biblica® Open Punjabi Contemporary Version™ (ਪੰਜਾਬੀ ਮੌਜੂਦਾ ਤਰਜਮਾ). Copyright © 2022, 2025 by Biblica, Inc. “Biblica” is a trademark registered in the United States Patent and Trademark Office by Biblica, Inc. CC BY-SA 4.0. Text via AO Lab Free Use Bible API and Digital Bible Library; reader displays verse text and section titles without notes or formatting. Original work available at www.biblica.com and open.bible.',
    source: 'https://app.library.bible/content/38de522697cd8943', license: ccBySa, licenseName: 'CC BY-SA 4.0' },
];
export const helloAOText = id => helloAOTexts.find(t => t.id === id);
export const helloAOChapterUrl = (text, book, chapter) => `${aoSource}/${text.helloAO}/${bookCodes[book]}/${chapter}.simple.json`;

// USFM book codes, in canonical order, for Bible.com links
export const bookCodes = (
  'GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA ' +
  'JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'
).split(' ');

// Public Bible.com edition links, not permission to store their contents.
export const preferredOnlineIds = { pt: [129, 1608], en: [111, 59], es: [149, 128], ro: [191, 126] };
export const externalChapterUrl = (book, chapter, language, versionId) => {
  const external = helloAOText(versionId) || (!versionId && ['zh','pa'].includes(language) && helloAOTexts.find(t => t.language === language));
  if (external) return external.source;
  const id = /^\d+$/.test(String(versionId)) ? versionId : (preferredOnlineIds[language] || preferredOnlineIds.pt)[0];
  return `https://www.bible.com/bible/${id}/${bookCodes[book]}.${chapter}`;
};
