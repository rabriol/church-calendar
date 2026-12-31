// How the person likes to read: letter size, line spacing and page colour
import { READER_MODES } from './readerLayout.js';

export const SIZES = [16, 18, 21, 24, 28];
export const LINES = [1.4, 1.6, 1.95];
export const THEMES = {
  light: { '--paper': '#FFFFFF', '--text': '#1A1A1A', '--num': '#2B4C7E', '--mark': '#E4E9F2', '--edge': '#E6E3DD' },
  sepia: { '--paper': '#F8F0DC', '--text': '#2A2418', '--num': '#2B4C7E', '--mark': '#EADFC0', '--edge': '#DDCFAE' },
  dark: { '--paper': '#171A21', '--text': '#ECEAE4', '--num': '#9DB8E6', '--mark': '#2A3A5A', '--edge': '#353B47' },
};

const KEY = 'leitura2027.text';
const DEFAULTS = { size: 18, lines: 1.6, theme: 'light', mode: 'auto' };

export const loadSettings = () => {
  try {
    const stored = JSON.parse(window.localStorage.getItem(KEY)) || {};
    // The size used to be saved on its own
    const size = stored.size ?? Number(window.localStorage.getItem('leitura2027.textSize'));
    return {
      size: SIZES.includes(size) ? size : DEFAULTS.size,
      lines: LINES.includes(stored.lines) ? stored.lines : DEFAULTS.lines,
      theme: THEMES[stored.theme] ? stored.theme : DEFAULTS.theme,
      mode: READER_MODES.includes(stored.mode) ? stored.mode : DEFAULTS.mode,
    };
  } catch {
    return DEFAULTS;
  }
};

export const saveSettings = (settings) => {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Could not save the text settings:', error);
  }
};
