// Recorded narration may use a different translation from the reader.
// Keep the transcript in the exact order and wording of the audio tracks.
export const recordedVerses = (tracks = []) =>
  tracks.flatMap(({ book, chapter, verses }) =>
    Object.entries(verses).map(([number, text]) => ({
      id: `${book}-${chapter}-${number}`,
      text,
    }))
  );

export const spokenVerses = (items) => items.filter(({ id }) => id.split('-').length === 3);

// Centre short verses; for long verses, follow the current line rather than
// letting the text run out of the viewport. Coordinates are relative to the transcript.
export const transcriptScrollTop = ({ height, top, verseHeight, lineTop, lineHeight }) =>
  Math.max(0, verseHeight <= height * 0.6
    ? top + verseHeight / 2 - height / 2
    : (lineTop ?? top) + (lineHeight ?? 0) / 2 - height / 2);
