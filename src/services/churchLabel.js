// The sheet's `church` column says which events are from the NCC; the calendar
// shows that next to the title. Orangevale events are shown as typed, since
// this is the Orangevale church's calendar.
export function titleWithChurch(row) {
  const title = row.title || '';
  const isNcc = String(row.church || '').trim().toLowerCase() === 'ncc';
  return !title || !isNcc || /\bNCC\b/.test(title) ? title : `${title} (NCC)`;
}
