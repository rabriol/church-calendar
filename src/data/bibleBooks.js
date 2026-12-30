// The 66 books in canonical order: chapters, then names in pt, en, es, ro
const rows = `
50|Gênesis|Genesis|Génesis|Geneza
40|Êxodo|Exodus|Éxodo|Exodul
27|Levítico|Leviticus|Levítico|Leviticul
36|Números|Numbers|Números|Numeri
34|Deuteronômio|Deuteronomy|Deuteronomio|Deuteronomul
24|Josué|Joshua|Josué|Iosua
21|Juízes|Judges|Jueces|Judecători
4|Rute|Ruth|Rut|Rut
31|1 Samuel|1 Samuel|1 Samuel|1 Samuel
24|2 Samuel|2 Samuel|2 Samuel|2 Samuel
22|1 Reis|1 Kings|1 Reyes|1 Împărați
25|2 Reis|2 Kings|2 Reyes|2 Împărați
29|1 Crônicas|1 Chronicles|1 Crónicas|1 Cronici
36|2 Crônicas|2 Chronicles|2 Crónicas|2 Cronici
10|Esdras|Ezra|Esdras|Ezra
13|Neemias|Nehemiah|Nehemías|Neemia
10|Ester|Esther|Ester|Estera
42|Jó|Job|Job|Iov
150|Salmos|Psalms|Salmos|Psalmii
31|Provérbios|Proverbs|Proverbios|Proverbe
12|Eclesiastes|Ecclesiastes|Eclesiastés|Eclesiastul
8|Cânticos|Song of Songs|Cantares|Cântarea Cântărilor
66|Isaías|Isaiah|Isaías|Isaia
52|Jeremias|Jeremiah|Jeremías|Ieremia
5|Lamentações|Lamentations|Lamentaciones|Plângerile
48|Ezequiel|Ezekiel|Ezequiel|Ezechiel
12|Daniel|Daniel|Daniel|Daniel
14|Oseias|Hosea|Oseas|Osea
3|Joel|Joel|Joel|Ioel
9|Amós|Amos|Amós|Amos
1|Obadias|Obadiah|Abdías|Obadia
4|Jonas|Jonah|Jonás|Iona
7|Miqueias|Micah|Miqueas|Mica
3|Naum|Nahum|Nahúm|Naum
3|Habacuque|Habakkuk|Habacuc|Habacuc
3|Sofonias|Zephaniah|Sofonías|Țefania
2|Ageu|Haggai|Hageo|Hagai
14|Zacarias|Zechariah|Zacarías|Zaharia
4|Malaquias|Malachi|Malaquías|Maleahi
28|Mateus|Matthew|Mateo|Matei
16|Marcos|Mark|Marcos|Marcu
24|Lucas|Luke|Lucas|Luca
21|João|John|Juan|Ioan
28|Atos|Acts|Hechos|Faptele Apostolilor
16|Romanos|Romans|Romanos|Romani
16|1 Coríntios|1 Corinthians|1 Corintios|1 Corinteni
13|2 Coríntios|2 Corinthians|2 Corintios|2 Corinteni
6|Gálatas|Galatians|Gálatas|Galateni
6|Efésios|Ephesians|Efesios|Efeseni
4|Filipenses|Philippians|Filipenses|Filipeni
4|Colossenses|Colossians|Colosenses|Coloseni
5|1 Tessalonicenses|1 Thessalonians|1 Tesalonicenses|1 Tesaloniceni
3|2 Tessalonicenses|2 Thessalonians|2 Tesalonicenses|2 Tesaloniceni
6|1 Timóteo|1 Timothy|1 Timoteo|1 Timotei
4|2 Timóteo|2 Timothy|2 Timoteo|2 Timotei
3|Tito|Titus|Tito|Tit
1|Filemom|Philemon|Filemón|Filimon
13|Hebreus|Hebrews|Hebreos|Evrei
5|Tiago|James|Santiago|Iacov
5|1 Pedro|1 Peter|1 Pedro|1 Petru
3|2 Pedro|2 Peter|2 Pedro|2 Petru
5|1 João|1 John|1 Juan|1 Ioan
1|2 João|2 John|2 Juan|2 Ioan
1|3 João|3 John|3 Juan|3 Ioan
1|Judas|Jude|Judas|Iuda
22|Apocalipse|Revelation|Apocalipsis|Apocalipsa
`;

export const bibleBooks = rows.trim().split('\n').map((row) => {
  const [chapters, pt, en, es, ro] = row.split('|');
  return { chapters: Number(chapters), names: { pt, en, es, ro } };
});
