// Original 2027 plan: a chapter-level historical reading itinerary.
// The dates of Job, many Psalms, some prophets and letters are debated.
// Parallel accounts overlap in time; chapters are kept intact for audio.
// Treat this as an approximate historical order, not a strict event timeline.
import { bibleBooks } from './bibleBooks.js';

// Each entry is [canonical book index, optional first/last chapter].
// Group parallel accounts and writings near their historical settings.
const eras = [
  // Creation, patriarchs, exodus and wilderness
  [0], [17], [1], [2], [3], [4], [18,90,90],
  // Settlement and united monarchy
  [5], [6], [7], [12,1,9], [8,1,15], [8,16,31],
  [12,10,10], [9,1,10], [12,11,19], [9,11,24], [12,20,29],
  [18,1,89], [18,91,125], [18,127,136], [18,138,150],
  [10,1,11], [13,1,9], [19], [21], [20],
  // Divided kingdoms and prophets
  [10,12,22], [13,10,20], [11,1,14], [13,21,25],
  [31], [29], [27], [11,15,17], [13,26,28], [22,1,39], [32],
  [11,18,20], [13,29,32], [22,40,66], [11,21,23], [13,33,35],
  [33], [35], [23,1,25], [34], [28], [11,24,25], [13,36,36],
  // Exile and return (placement of Obadiah and Joel is approximate)
  [23,26,52], [24], [30], [25], [26], [18,137,137],
  [14,1,6], [36], [37], [18,126,126], [16], [14,7,10], [15], [38],
  // Life and ministry of Jesus, grouped by broad narrative stages
  [42,1,1], [41,1,2], [39,1,4], [40,1,1], [41,3,4], [42,2,4],
  [39,5,7], [40,2,3], [41,5,6], [39,8,13], [40,4,6],
  [41,7,9], [42,5,6], [39,14,18], [40,7,9], [41,10,18], [42,7,11],
  [39,19,25], [40,10,13], [41,19,21], [42,12,17],
  [39,26,28], [40,14,16], [41,22,24], [42,18,21],
  // Early church, journeys, correspondence and Revelation
  [43,1,12], [58], [43,13,15], [47], [43,16,18], [51], [52],
  [43,19,20], [45], [46], [44], [43,21,28],
  [48], [49], [50], [56], [53], [55], [54],
  [57], [59], [60], [61], [62], [63], [64], [65],
];

const ordered = eras.flatMap(([book, first = 1, last = bibleBooks[book].chapters]) =>
  Array.from({ length: last - first + 1 }, (_, i) => ({ book, chapter: first + i })),
);

export const chronologicalPlan = Array.from({ length: 365 }, (_, day) => {
  const passages = [];
  const start = Math.floor(day * ordered.length / 365);
  const end = Math.floor((day + 1) * ordered.length / 365);
  for (const { book, chapter } of ordered.slice(start, end)) {
    const last = passages.at(-1);
    if (last?.book === book && last.to + 1 === chapter) last.to = chapter;
    else passages.push({ book, from: chapter, to: chapter });
  }
  return { date: new Date(Date.UTC(2027, 0, day + 1)).toISOString().slice(0, 10), passages };
});
