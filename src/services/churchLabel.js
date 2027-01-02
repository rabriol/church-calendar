import { SITES } from '../data/sites.js';

// The dedicated church field supplies the badge and location filter. Never
// append a church name to an event title. Remove a redundant trailing label
// only when it matches the row's known church, not a meaningful event name.
export function titleWithChurch(row) {
  const title = row.title || '';
  const church = SITES.find(site => site.id === String(row.church || '').trim().toLowerCase());
  if (!church) return title;
  const suffix = ` (${church.name})`;
  return title.toLowerCase().endsWith(suffix.toLowerCase()) ? title.slice(0, -suffix.length).trimEnd() : title;
}
