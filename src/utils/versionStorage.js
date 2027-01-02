// Clear only the interface-language preference, not the reading plan or history.
export const VERSION_KEY = 'leitura2027.version';
export function clearVersionChoice(language) {
  try {
    const all = JSON.parse(window.localStorage.getItem(VERSION_KEY)) || {};
    delete all[language];
    window.localStorage.setItem(VERSION_KEY, JSON.stringify(all));
  } catch { /* The reader can still use its default with storage unavailable. */ }
}
