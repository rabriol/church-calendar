// Organization names are proper names; navigation is localized with the app.
const strings = {
  pt: { navigation: 'Navegação', churchWebsite: 'Site da igreja', footer: 'Rodapé institucional' },
  en: { navigation: 'Navigation', churchWebsite: 'Church website', footer: 'Church footer' },
  es: { navigation: 'Navegación', churchWebsite: 'Sitio de la iglesia', footer: 'Pie institucional' },
  ro: { navigation: 'Navigare', churchWebsite: 'Site-ul bisericii', footer: 'Subsol instituțional' },
};

export const getFooterStrings = language => strings[language] || strings.pt;
