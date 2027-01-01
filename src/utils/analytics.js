import { siteForHost, redirectForLocation } from './siteRoutes.js';
import { parseReaderHash } from './progress.js';
import { isSiteLanguage } from './languageStorage.js';

// Only coarse product actions. Do not add event identifiers, Scripture references,
// dates, URLs, amounts, registration fields, reading history or free-form properties.
const EVENTS = Object.freeze({
  agenda: new Set(['agenda_event_open', 'agenda_filter_used', 'agenda_month_changed',
    'agenda_zoom_click', 'agenda_youtube_click', 'agenda_registration_click',
    'agenda_directions_click', 'agenda_calendar_add_click', 'agenda_share_click', 'language_changed']),
  leitura: new Set(['bible_reading_completed', 'bible_chapter_completed', 'bible_audio_play_requested',
    'bible_plan_changed', 'bible_version_changed', 'bible_pdf_downloaded', 'language_changed']),
});
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TOKEN = /^[a-f0-9]{32}$/i;
export const COLLECTION_PATH = '/analytics/api/send';
export const ANALYTICS_OPT_OUT = 'ncc.analytics.disabled';

export function privacyOptOut(navigator = {}, storage) {
  if (navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || navigator.doNotTrack === 'yes') return true;
  try { return storage?.getItem(ANALYTICS_OPT_OUT) === '1'; } catch { return true; }
}

export function analyticsConfig(location, env = {}) {
  const site = siteForHost(location.hostname);
  if (!site || redirectForLocation(location)) return null;
  const prefix = site === 'agenda' ? 'CALENDAR' : 'BIBLE';
  const id = env[`VITE_UMAMI_${prefix}_ID`];
  const token = env[`VITE_CF_${prefix}_TOKEN`];
  return { site, website: UUID.test(id || '') ? id : null, cloudflareToken: TOKEN.test(token || '') ? token : null };
}

export function analyticsPayload(location, config, language, eventName) {
  if (!config?.website || config.site !== siteForHost(location.hostname) || redirectForLocation(location)) return null;
  if (eventName && !EVENTS[config.site]?.has(eventName)) return null;
  const reader = config.site === 'leitura' && Boolean(parseReaderHash(location.hash || ''));
  const payload = {
    website: config.website,
    hostname: location.hostname.toLowerCase(),
    url: reader ? '/reader' : '/',
    title: config.site === 'agenda' ? 'Calendar' : reader ? 'Reader' : 'Bible',
    language: isSiteLanguage(language) ? language : 'en',
    referrer: '',
  };
  if (eventName) payload.name = eventName;
  return { type: 'event', payload };
}

// Export a small factory so tests can use fake browser state and verify exactly
// which payloads would leave the browser, without contacting either provider.
export function createAnalytics({ location, navigator, storage, document, env, send, appendScript }) {
  let lastPage = null;
  let beaconLoaded = false;
  function current() {
    if (privacyOptOut(navigator, storage)) return null;
    return analyticsConfig(location, env);
  }
  function transmit(eventName, language) {
    const config = current();
    const body = analyticsPayload(location, config, language, eventName);
    if (!body) return false;
    if (!eventName) {
      const key = `${body.payload.hostname}${body.payload.url}`;
      if (lastPage === key) return false;
      lastPage = key;
    }
    try {
      // No response cache/session ID is retained; no cookies or custom visitor IDs.
      Promise.resolve(send(COLLECTION_PATH, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body), credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true,
      })).catch(() => {});
    } catch { /* telemetry must never break the application */ }
    return true;
  }
  return {
    page(language) {
      const config = current();
      if (!config) return;
      // Optional manual Cloudflare beacon. Use either this OR automatic
      // injection in the Cloudflare dashboard, never both.
      if (config.cloudflareToken && !beaconLoaded) {
        beaconLoaded = true;
        try {
          const script = document.createElement('script');
          script.type = 'module';
          script.defer = true;
          script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
          script.setAttribute('data-cf-beacon', JSON.stringify({ token: config.cloudflareToken }));
          script.referrerPolicy = 'no-referrer';
          appendScript(script);
        } catch { /* provider can be blocked or unavailable */ }
      }
      transmit(undefined, language);
    },
    event(name, language) { return transmit(name, language); },
  };
}

let instance;
function browserAnalytics() {
  if (typeof window === 'undefined') return null;
  let storage;
  try { storage = window.localStorage; } catch { return null; }
  return instance ||= createAnalytics({ location: window.location, navigator: window.navigator, storage,
    document: window.document, env: import.meta.env || {},
    send: (...args) => window.fetch(...args), appendScript: script => window.document.head.appendChild(script) });
}
export function trackPage(language) {
  browserAnalytics()?.page(language);
}
export function trackUsage(name, language = typeof document === 'undefined' ? 'en' : document.documentElement.lang.split('-')[0]) {
  browserAnalytics()?.event(name, language);
}

export function analyticsAvailable() {
  if (typeof window === 'undefined') return false;
  const config = analyticsConfig(window.location, import.meta.env || {});
  return Boolean(config?.website || config?.cloudflareToken);
}
export function analyticsDisabled() {
  try { return privacyOptOut(window.navigator, window.localStorage); } catch { return true; }
}
export function disableAnalytics(disabled) {
  // Reinitializing is necessary because the Cloudflare provider has already
  // loaded in this document. Reload does not clear saved reading progress.
  try {
    window.localStorage.setItem(ANALYTICS_OPT_OUT, disabled ? '1' : '0');
    window.location.reload();
    return true;
  } catch { return false; }
}
