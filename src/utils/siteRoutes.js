import { isSiteLanguage, isAgendaLanguage } from './languageStorage.js';

// Both production hosts are served by the same image. Local development and
// GitHub Pages retain the existing two-tab hash navigation.
export const SITE_HOSTS = {
  agenda: 'calendar.sdarmorangevale.com',
  leitura: 'bible.sdarmorangevale.com',
};

export const siteForHost = hostname => Object.keys(SITE_HOSTS).find(key => SITE_HOSTS[key] === hostname?.toLowerCase()) || null;

export function siteForLocation(location) {
  const hash = location.hash || '';
  if (hash === '#leitura' || hash.startsWith('#leitura/')) return 'leitura';
  if (hash === '#agenda' || hash.startsWith('#agenda/') || hash.startsWith('#evento=')) return 'agenda';
  return siteForHost(location.hostname) || 'agenda';
}

// Redirect old cross-site deep links without changing their date, chapter,
// listening mode or query. Explicit hosts avoid open redirects.
export function redirectForLocation(location) {
  const hostSite = siteForHost(location.hostname);
  const destination = siteForLocation(location);
  return hostSite && destination !== hostSite
    ? `https://${SITE_HOSTS[destination]}/${location.search || ''}${location.hash || ''}`
    : null;
}

export function tabHref(tab, location, language) {
  const hostSite = siteForHost(location.hostname);
  if (!hostSite || hostSite === tab) return `#${tab}`;
  const query = (tab === 'agenda' ? isAgendaLanguage(language) : isSiteLanguage(language))
    ? `?lang=${language}` : '';
  return `https://${SITE_HOSTS[tab]}/${query}#${tab}`;
}

export function initialSiteLanguage(search, savedLanguage) {
  const language = new URLSearchParams(search).get('lang');
  if (isSiteLanguage(language)) return language;
  return isSiteLanguage(savedLanguage) ? savedLanguage : 'en';
}

// A cross-host link may contain an explicit language. Keep that query in sync
// with later choices so reloading it never restores an older preference.
export function languageSelectionUrl(location, language) {
  const url = new URL(location.href);
  if (!isSiteLanguage(language) || !url.searchParams.has('lang')) return null;
  url.searchParams.set('lang', language);
  return url.href;
}

