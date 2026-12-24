/** Where the islands of the map lie. All sizes are in pixels. */
export interface MapLayout {
  /** Width of one picture. */
  size: number;
  height: number;
  /** Middle of each picture. */
  spots: { x: number; y: number }[];
  /** Places left over in the last row, for decoration. */
  empty: { x: number; y: number }[];
}

/** Pictures are drawn on a 200 x 180 canvas. */
const PICTURE_RATIO = 0.9;
/** Room for the name under a picture. */
const LABEL = 40;
/** Below this the whole world no longer has to fit at once; the map scrolls instead. */
const SMALLEST = 165;
const LARGEST = 330;

const sizeFor = (count: number, columns: number, width: number, height: number): number =>
  Math.min(width / columns, (height / Math.ceil(count / columns) - LABEL) / PICTURE_RATIO, LARGEST);

/**
 * Lays the islands along a path that winds left and right, as large as they can be with the whole
 * world on the screen. On small screens they stay large enough to tap and the map gets taller.
 */
export const mapLayout = (count: number, width: number, height: number): MapLayout => {
  let columns = 1;
  let size = 0;
  for (let c = 2; c <= count; c++) {
    const next = sizeFor(count, c, width, height);
    if (next > size) [columns, size] = [c, next];
  }
  let rowHeight = height / Math.ceil(count / columns);
  if (size < SMALLEST) {
    columns = Math.max(2, Math.floor(width / (SMALLEST + 10)));
    size = Math.min(width / columns, 230);
    rowHeight = size * PICTURE_RATIO + LABEL + 12;
  }

  const rows = Math.ceil(count / columns);
  const spot = (index: number) => {
    const row = Math.floor(index / columns);
    const inRow = index % columns;
    const column = row % 2 === 0 ? inRow : columns - 1 - inRow;
    // Every other island lies a little lower, so the path looks like a path and not like a table
    const free = Math.max(0, rowHeight - size * PICTURE_RATIO - LABEL);
    const sway = Math.min(free / 2, 16) * (column % 2 === 0 ? -1 : 1);
    return { x: ((column + 0.5) * width) / columns, y: (row + 0.5) * rowHeight - LABEL / 2 + sway };
  };
  return {
    size,
    height: Math.max(rows * rowHeight, height),
    spots: Array.from({ length: count }, (_, i) => spot(i)),
    empty: Array.from({ length: rows * columns - count }, (_, i) => spot(count + i)),
  };
};
