// Bible text used per language. `dir` is the folder under public/bible.
// Romanian has no complete, free text in Latin script, so it opens on Bible.com.
export const bibleTexts = {
  pt: {
    dir: 'pt', name: 'Bíblia Livre', voice: 'pt-BR',
    credit: 'Bíblia Livre, © Diego Santos, Mario Sérgio e Marco Teles. Licença CC BY 3.0 Brasil. Texto convertido para esta página.',
    license: 'https://creativecommons.org/licenses/by/3.0/br/',
  },
  en: { dir: 'en', name: 'World English Bible', voice: 'en-US', credit: 'World English Bible. Public domain.' },
  es: { dir: 'es', name: 'Reina-Valera 1909', voice: 'es-ES', credit: 'Reina-Valera 1909. Dominio público.' },
};

// USFM book codes, in canonical order, for Bible.com links
export const bookCodes = (
  'GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA ' +
  'JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'
).split(' ');

export const externalChapterUrl = (book, chapter) => `https://www.bible.com/bible/191/${bookCodes[book]}.${chapter}.VDC`;
