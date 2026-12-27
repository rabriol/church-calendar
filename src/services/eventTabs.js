// The "events_tabs" row of the spreadsheet's Settings tab says which tab holds
// each year, e.g. "2026:0,2027:123456" (year:gid). whatsapp-bots reads it too.

// A public page shows what it can: bad items are skipped, not fatal.
export const parseEventTabGids = (value) => {
  const gids = [];
  for (const item of String(value ?? '').split(',')) {
    if (!item.trim()) continue;
    const match = /^\d{4}:(\d+)$/.exec(item.trim());
    if (match) gids.push(Number(match[1]));
    else console.warn(`events_tabs: ignoring "${item.trim()}" (expected year:gid)`);
  }
  return gids.length > 0 ? [...new Set(gids)] : [0];
};

export const fetchRowsFromTabs = async (gids, fetchRows) => {
  const results = await Promise.allSettled(gids.map((gid) => fetchRows(gid)));
  const failed = results.filter((r) => r.status === 'rejected');
  if (failed.length === results.length) throw failed[0].reason;
  failed.forEach((r) => console.error('Could not read an events tab:', r.reason));
  return results.flatMap((r) => (r.status === 'fulfilled' ? r.value : []));
};
