// The 66 books in canonical order: chapters, then names in pt, en, es, ro, zh, pa
const rows = `
50|Gênesis|Genesis|Génesis|Geneza|创世记|ਉਤਪਤ
40|Êxodo|Exodus|Éxodo|Exodul|出埃及记|ਕੂਚ
27|Levítico|Leviticus|Levítico|Leviticul|利未记|ਲੇਵੀਆਂ ਦੀ ਪੋਥੀ
36|Números|Numbers|Números|Numeri|民数记|ਗਿਣਤੀ
34|Deuteronômio|Deuteronomy|Deuteronomio|Deuteronomul|申命记|ਬਿਵਸਥਾ ਸਾਰ
24|Josué|Joshua|Josué|Iosua|约书亚记|ਯਹੋਸ਼ੁਆ
21|Juízes|Judges|Jueces|Judecători|士师记|ਨਿਆਂਈਆਂ ਦੀ ਪੋਥੀ
4|Rute|Ruth|Rut|Rut|路得记|ਰੂਥ
31|1 Samuel|1 Samuel|1 Samuel|1 Samuel|撒母耳记上|1 ਸਮੂਏਲ
24|2 Samuel|2 Samuel|2 Samuel|2 Samuel|撒母耳记下|2 ਸਮੂਏਲ
22|1 Reis|1 Kings|1 Reyes|1 Împărați|列王纪上|1 ਰਾਜਿਆਂ
25|2 Reis|2 Kings|2 Reyes|2 Împărați|列王纪下|2 ਰਾਜਿਆਂ
29|1 Crônicas|1 Chronicles|1 Crónicas|1 Cronici|历代志上|1 ਇਤਿਹਾਸ
36|2 Crônicas|2 Chronicles|2 Crónicas|2 Cronici|历代志下|2 ਇਤਿਹਾਸ
10|Esdras|Ezra|Esdras|Ezra|以斯拉记|ਅਜ਼ਰਾ
13|Neemias|Nehemiah|Nehemías|Neemia|尼希米记|ਨਹਮਯਾਹ
10|Ester|Esther|Ester|Estera|以斯帖记|ਅਸਤਰ
42|Jó|Job|Job|Iov|约伯记|ਅੱਯੂਬ
150|Salmos|Psalms|Salmos|Psalmii|诗篇|ਜ਼ਬੂਰ
31|Provérbios|Proverbs|Proverbios|Proverbe|箴言|ਕਹਾਉਤਾਂ
12|Eclesiastes|Ecclesiastes|Eclesiastés|Eclesiastul|传道书|ਉਪਦੇਸ਼ਕ ਦੀ ਪੋਥੀ
8|Cânticos|Song of Songs|Cantares|Cântarea Cântărilor|雅歌|ਸਰੇਸ਼ਟ ਗੀਤ
66|Isaías|Isaiah|Isaías|Isaia|以赛亚书|ਯਸਾਯਾਹ
52|Jeremias|Jeremiah|Jeremías|Ieremia|耶利米书|ਯਿਰਮਿਯਾਹ
5|Lamentações|Lamentations|Lamentaciones|Plângerile|耶利米哀歌|ਵਿਰਲਾਪ
48|Ezequiel|Ezekiel|Ezequiel|Ezechiel|以西结书|ਹਿਜ਼ਕੀਏਲ
12|Daniel|Daniel|Daniel|Daniel|但以理书|ਦਾਨੀਏਲ
14|Oseias|Hosea|Oseas|Osea|何西阿书|ਹੋਸ਼ੇਆ
3|Joel|Joel|Joel|Ioel|约珥书|ਯੋਏਲ
9|Amós|Amos|Amós|Amos|阿摩司书|ਆਮੋਸ
1|Obadias|Obadiah|Abdías|Obadia|俄巴底亚书|ਓਬਦਯਾਹ
4|Jonas|Jonah|Jonás|Iona|约拿书|ਯੂਨਾਹ
7|Miqueias|Micah|Miqueas|Mica|弥迦书|ਮੀਕਾਹ
3|Naum|Nahum|Nahúm|Naum|那鸿书|ਨਹੂਮ
3|Habacuque|Habakkuk|Habacuc|Habacuc|哈巴谷书|ਹਬੱਕੂਕ
3|Sofonias|Zephaniah|Sofonías|Țefania|西番雅书|ਸਫ਼ਨਯਾਹ
2|Ageu|Haggai|Hageo|Hagai|哈该书|ਹੱਜਈ
14|Zacarias|Zechariah|Zacarías|Zaharia|撒迦利亚书|ਜ਼ਕਰਯਾਹ
4|Malaquias|Malachi|Malaquías|Maleahi|玛拉基书|ਮਲਾਕੀ
28|Mateus|Matthew|Mateo|Matei|马太福音|ਮੱਤੀ ਦੀ ਇੰਜੀਲ
16|Marcos|Mark|Marcos|Marcu|马可福音|ਮਰਕੁਸ ਦੀ ਇੰਜੀਲ
24|Lucas|Luke|Lucas|Luca|路加福音|ਲੂਕਾ ਦੀ ਇੰਜੀਲ
21|João|John|Juan|Ioan|约翰福音|ਯੂਹੰਨਾ ਦੀ ਇੰਜੀਲ
28|Atos|Acts|Hechos|Faptele Apostolilor|使徒行传|ਰਸੂਲਾਂ ਦੇ ਕਰਤੱਬ
16|Romanos|Romans|Romanos|Romani|罗马书|ਰੋਮੀਆਂ ਨੂੰ
16|1 Coríntios|1 Corinthians|1 Corintios|1 Corinteni|哥林多前书|ਕੁਰਿੰਥੀਆਂ ਨੂੰ ਪਹਿਲੀ ਪੱਤ੍ਰੀ
13|2 Coríntios|2 Corinthians|2 Corintios|2 Corinteni|哥林多后书|ਕੁਰਿੰਥੀਆਂ ਨੂੰ ਦੂਜੀ ਪੱਤ੍ਰੀ
6|Gálatas|Galatians|Gálatas|Galateni|加拉太书|ਗਲਤੀਆਂ ਨੂੰ
6|Efésios|Ephesians|Efesios|Efeseni|以弗所书|ਅਫ਼ਸੀਆਂ ਨੂੰ
4|Filipenses|Philippians|Filipenses|Filipeni|腓立比书|ਫਿਲਿੱਪੀਆਂ ਨੂੰ
4|Colossenses|Colossians|Colosenses|Coloseni|歌罗西书|ਕੁਲੁੱਸੀਆਂ ਨੂੰ
5|1 Tessalonicenses|1 Thessalonians|1 Tesalonicenses|1 Tesaloniceni|帖撒罗尼迦前书|ਥੱਸਲੁਨੀਕੀਆ ਨੂੰ ਪਹਿਲੀ ਪੱਤ੍ਰੀ
3|2 Tessalonicenses|2 Thessalonians|2 Tesalonicenses|2 Tesaloniceni|帖撒罗尼迦后书|ਥੱਸਲੁਨੀਕੀਆ ਨੂੰ ਦੂਜੀ ਪੱਤ੍ਰੀ
6|1 Timóteo|1 Timothy|1 Timoteo|1 Timotei|提摩太前书|ਤਿਮੋਥਿਉਸ ਨੂੰ ਪਹਿਲੀ ਪੱਤ੍ਰੀ
4|2 Timóteo|2 Timothy|2 Timoteo|2 Timotei|提摩太后书|ਤਿਮੋਥਿਉਸ ਨੂੰ ਦੂਜੀ ਪੱਤ੍ਰੀ
3|Tito|Titus|Tito|Tit|提多书|ਤੀਤੁਸ ਨੂੰ
1|Filemom|Philemon|Filemón|Filimon|腓利门书|ਫਿਲੇਮੋਨ ਨੂੰ
13|Hebreus|Hebrews|Hebreos|Evrei|希伯来书|ਇਬਰਾਨੀਆਂ ਨੂੰ
5|Tiago|James|Santiago|Iacov|雅各书|ਯਾਕੂਬ ਦੀ ਪੱਤ੍ਰੀ
5|1 Pedro|1 Peter|1 Pedro|1 Petru|彼得前书|ਪਤਰਸ ਦੀ ਪਹਿਲੀ ਪੱਤ੍ਰੀ
3|2 Pedro|2 Peter|2 Pedro|2 Petru|彼得后书|ਪਤਰਸ ਦੀ ਦੂਜੀ ਪੱਤ੍ਰੀ
5|1 João|1 John|1 Juan|1 Ioan|约翰一书|ਯੂਹੰਨਾ ਦੀ ਪਹਿਲੀ ਪੱਤ੍ਰੀ
1|2 João|2 John|2 Juan|2 Ioan|约翰二书|ਯੂਹੰਨਾ ਦੀ ਦੂਜੀ ਪੱਤ੍ਰੀ
1|3 João|3 John|3 Juan|3 Ioan|约翰三书|ਯੂਹੰਨਾ ਦੀ ਤੀਸਰੀ ਪੱਤ੍ਰੀ
1|Judas|Jude|Judas|Iuda|犹大书|ਯਹੂਦਾਹ ਦੀ ਪੱਤ੍ਰੀ
22|Apocalipse|Revelation|Apocalipsis|Apocalipsa|启示录|ਯੂਹੰਨਾ ਦੇ ਪਰਕਾਸ਼ ਦੀ ਪੋਥੀ
`;

export const bibleBooks = rows.trim().split('\n').map((row) => {
  const [chapters, pt, en, es, ro, zh, pa] = row.split('|');
  return { chapters: Number(chapters), names: { pt, en, es, ro, zh, pa } };
});
