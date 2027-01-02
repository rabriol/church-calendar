// Locations shown in the filter. `id` matches the sheet's `church` column.
export const SITES = [
  { id: 'orangevale', name: 'Orangevale' },
  { id: 'ncc', name: 'NCC' },
  { id: 'lakeside', name: 'Lakeside' },
  { id: 'plymouth-spanish', name: 'Plymouth Spanish' },
];

export const siteName = (id) =>
  SITES.find((s) => s.id === id)?.name || (id ? id.charAt(0).toUpperCase() + id.slice(1) : '');
