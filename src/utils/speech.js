// The device voice reports no duration, so time is estimated from the amount of text.
export const speechProgress = (lengths, index, secondsInItem, charsPerSecond) => {
  const seconds = (chars) => chars / charsPerSecond;
  const total = seconds(lengths.reduce((sum, n) => sum + n, 0));
  if (index === null || !total) return { elapsed: 0, total, fraction: 0 };
  const before = seconds(lengths.slice(0, index).reduce((sum, n) => sum + n, 0));
  const elapsed = before + Math.min(secondsInItem, seconds(lengths[index]));
  return { elapsed, total, fraction: elapsed / total };
};

export const formatClock = (value) => {
  const s = Math.round(value);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

// Which item, and which character in it, is being read at `time` seconds
export const locate = (lengths, time, charsPerSecond) => {
  let chars = Math.max(0, Math.round(time * charsPerSecond));
  for (let index = 0; index < lengths.length; index += 1) {
    if (chars < lengths[index]) return { index, offset: chars };
    chars -= lengths[index];
  }
  return { index: lengths.length - 1, offset: Math.max(0, lengths.at(-1) - 1) };
};

export const wordStart = (text, offset) => text.lastIndexOf(' ', offset - 1) + 1;

export const splitWords = (text) => [...text.matchAll(/\S+/g)].map((m) => ({ text: m[0], start: m.index }));

// The last word that has started by character `position`; -1 when nothing was spoken yet
export const wordAt = (words, position) => (position === null ? -1 : words.findLastIndex((w) => w.start <= position));
