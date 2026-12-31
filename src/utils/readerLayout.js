// Use width/orientation and touch capability rather than a browser user-agent.
// Toolbars change height during scroll; callers only recalculate on width changes.
export const READER_MODES = ['auto', 'scroll', 'pages'];

export function readerLayout(preference, { width, height, touch = false }) {
  if (preference === 'pages') return 'pages';
  const phone = width < 640 || (touch && Math.min(width, height) < 600);
  if (phone) return 'immersive';
  const tablet = width < 1024 || (touch && width <= 1366);
  if (preference !== 'scroll' && !tablet) return 'pages';
  return width > height && width >= 768 ? 'spreads' : 'editorial';
}

// Each spread holds whole verses in reading order. The budget is deliberately
// approximate: CSS balances the two columns naturally, so nothing is clipped,
// even for unusually long verses or fonts with different metrics.
export function spreadGroups(lengths, { width, height, size, lines }) {
  const charsPerLine = Math.max(12, Math.floor((width - 44) / 2 / (size * 0.52)));
  const budget = 2 * Math.max(8, Math.min(22, Math.floor((height - 100) / (size * lines))));
  const groups = [];
  let start = 0;
  let used = 2;
  lengths.forEach((length, index) => {
    const cost = Math.max(1, Math.ceil(length / charsPerLine)) + 0.25;
    if (index > start && used + cost > budget) {
      groups.push([start, index]);
      start = index;
      used = 0;
    }
    used += cost;
  });
  if (start < lengths.length) groups.push([start, lengths.length]);
  return groups;
}
