// Organization names are proper names; navigation is localized with the app.
const strings = {
  pt: { navigation: 'Navegação', churchWebsite: 'Site da igreja', footer: 'Rodapé institucional' },
  en: { navigation: 'Navigation', churchWebsite: 'Church website', footer: 'Church footer' },
  es: { navigation: 'Navegación', churchWebsite: 'Sitio de la iglesia', footer: 'Pie institucional' },
  ro: { navigation: 'Navigare', churchWebsite: 'Site-ul bisericii', footer: 'Subsol instituțional' },
  zh: { navigation: '导航', churchWebsite: '教会网站', footer: '教会页脚' },
  pa: { navigation: 'ਨੇਵੀਗੇਸ਼ਨ', churchWebsite: 'ਚਰਚ ਦੀ ਵੈੱਬਸਾਈਟ', footer: 'ਚਰਚ ਦਾ ਫੁੱਟਰ' },
};

export const getFooterStrings = language => strings[language] || strings.pt;
