// The reading is laid out in CSS columns; a page is one screenful of them (1 on phones, 2 wider)
export const pageCount = (contentWidth, pageWidth, gap) => Math.max(1, Math.ceil((contentWidth + gap) / (pageWidth + gap) - 0.05));

export const pageOfOffset = (offsetLeft, pageWidth, gap, columns) => {
  const column = (pageWidth - gap * (columns - 1)) / columns;
  // Half a gap of slack absorbs the rounding of offsetLeft
  return Math.floor((offsetLeft + gap / 2) / (column + gap) / columns);
};
