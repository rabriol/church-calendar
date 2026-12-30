import { SITES } from '../data/sites.js';

export const LOCATION_QUERY = 'locations';
const IDS = SITES.map(site => site.id);

// No explicit sites means all. Selecting every named site explicitly remains
// distinct from the All control, and canonical order makes shared links stable.
export function normalizeLocations(values) {
  return IDS.filter(id => values.includes(id));
}

export function readLocations(search) {
  const params = new URLSearchParams(search);
  return normalizeLocations(params.getAll(LOCATION_QUERY).flatMap(value => value.split(',').map(id => id.trim().toLowerCase())));
}

export function toggleLocation(selected, id) {
  if (id === 'all') return [];
  if (!IDS.includes(id)) return selected;
  return normalizeLocations(selected.includes(id) ? selected.filter(value => value !== id) : [...selected, id]);
}

export const matchesLocation = (selected, church) => selected.length === 0 || selected.includes(church);

export function locationFilterUrl(location, selected, hash = location.hash) {
  const url = new URL(location.href);
  const normalized = normalizeLocations(selected);
  if (normalized.length) url.searchParams.set(LOCATION_QUERY, normalized.join(','));
  else url.searchParams.delete(LOCATION_QUERY);
  url.hash = hash;
  return url.href;
}
