export const POSTER_GAP = 16;
const WIDE_EVEN_COLUMN_THRESHOLD = 560;

// Measure the content view: a window can also contain a sidebar or Duo rail.
// On wide unfolded displays, round up to an even column count so the fold falls between columns.
export function getPosterGrid(availableWidth: number) {
  let columns = Math.max(1, Math.ceil((availableWidth + POSTER_GAP) / 176));
  if (availableWidth >= WIDE_EVEN_COLUMN_THRESHOLD && columns % 2 === 1) {
    columns += 1;
  }
  const width = Math.max(
    0,
    (availableWidth - POSTER_GAP * (columns - 1)) / columns,
  );
  return { columns, width, height: Math.round((width * 10) / 7) };
}
