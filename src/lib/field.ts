/** Points for the cursor-reactive canvases. No DOM in here. */

export interface Point {
  x: number;
  y: number;
  text?: string;
}

/** One point in the middle of every cell of a square grid. */
export function dotGrid(width: number, height: number, gap: number): Point[] {
  const points: Point[] = [];
  if (width <= 0) return points;
  for (let y = gap / 2; y - gap / 2 < height; y += gap) {
    for (let x = gap / 2; x - gap / 2 < width; x += gap) points.push({ x, y });
  }
  return points;
}

/** Turns an alpha mask into glyphs: one per covered cell, denser the more of it is covered. */
export function sampleCells(
  alpha: ArrayLike<number>,
  width: number,
  height: number,
  cell: { width: number; height: number },
  ramp: string,
): Point[] {
  const points: Point[] = [];
  for (let top = 0; top < height; top += cell.height) {
    for (let left = 0; left < width; left += cell.width) {
      let sum = 0;
      let count = 0;
      for (let y = Math.floor(top); y < Math.min(height, top + cell.height); y++) {
        for (let x = Math.floor(left); x < Math.min(width, left + cell.width); x++) {
          sum += alpha[y * width + x]!;
          count++;
        }
      }
      const cover = count ? sum / count / 255 : 0;
      if (cover < 0.3) continue;
      const text = ramp[Math.round(cover * (ramp.length - 1))]!;
      points.push({ x: left + cell.width / 2, y: top + cell.height / 2, text });
    }
  }
  return points;
}
