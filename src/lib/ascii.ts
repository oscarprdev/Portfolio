export type Point = [x: number, y: number];

export interface AsciiOptions {
  /** Glyphs ordered from lightest to densest. */
  ramp: string;
  /** Receives the cell centre as 0..1 coordinates. Cells outside the mask get `background`. */
  mask?: (x: number, y: number) => boolean;
  background?: string;
  /** Stretches the masked luminance range over the whole ramp. */
  normalize?: boolean;
}

/** Turns a row-major grayscale buffer (0 = black, 255 = white) into lines of glyphs. */
export function toAscii(pixels: ArrayLike<number>, width: number, height: number, options: AsciiOptions): string {
  if (pixels.length !== width * height) throw new Error(`Expected ${width * height} pixels, got ${pixels.length}`);
  const { ramp, mask, background = ' ', normalize = false } = options;
  const inMask = (index: number) =>
    !mask || mask(((index % width) + 0.5) / width, (Math.floor(index / width) + 0.5) / height);

  let min = 0;
  let max = 255;
  if (normalize) {
    min = 255;
    max = 0;
    for (let i = 0; i < pixels.length; i++) {
      if (!inMask(i)) continue;
      min = Math.min(min, pixels[i]!);
      max = Math.max(max, pixels[i]!);
    }
  }
  const range = max - min || 1;

  const rows: string[] = [];
  for (let y = 0; y < height; y++) {
    let row = '';
    for (let x = 0; x < width; x++) {
      const index = y * width + x;
      if (!inMask(index)) {
        row += background;
        continue;
      }
      const darkness = 1 - Math.min(1, Math.max(0, (pixels[index]! - min) / range));
      row += ramp[Math.round(darkness * (ramp.length - 1))];
    }
    rows.push(row);
  }
  return rows.join('\n');
}

/** Even-odd ray casting. */
export function insidePolygon(x: number, y: number, polygon: readonly Point[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i]!;
    const [xj, yj] = polygon[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** The classic terminal donut, lit from above, for a monospace cell 1.5 times taller than wide. */
export function torusAscii(columns: number, rows: number, ramp = '...,,:;+*?'): string {
  const cells = new Array<string>(columns * rows).fill(' ');
  const depth = new Array<number>(columns * rows).fill(0);
  const [tiltX, tiltZ] = [0.9, 0.5];
  const [ring, tube, distance] = [2, 0.85, 6];
  const scale = (Math.min(columns, rows * 1.5) * distance * 0.44) / (ring + tube);

  for (let theta = 0; theta < Math.PI * 2; theta += 0.02) {
    for (let phi = 0; phi < Math.PI * 2; phi += 0.01) {
      const circleX = ring + tube * Math.cos(theta);
      const circleY = tube * Math.sin(theta);
      const y1 = circleX * Math.sin(phi) * Math.cos(tiltX) - circleY * Math.sin(tiltX);
      const z = circleX * Math.sin(phi) * Math.sin(tiltX) + circleY * Math.cos(tiltX);
      const x1 = circleX * Math.cos(phi);
      const x = x1 * Math.cos(tiltZ) - y1 * Math.sin(tiltZ);
      const y = x1 * Math.sin(tiltZ) + y1 * Math.cos(tiltZ);
      const inverse = 1 / (z + distance);
      const column = Math.floor(columns / 2 + scale * inverse * x);
      const row = Math.floor(rows / 2 - (scale * inverse * y) / 1.5);
      const index = row * columns + column;
      if (column < 0 || column >= columns || row < 0 || row >= rows || inverse <= depth[index]!) continue;
      depth[index] = inverse;
      const normalY = Math.cos(theta) * Math.sin(phi) * Math.cos(tiltX) - Math.sin(theta) * Math.sin(tiltX);
      const normalZ = Math.cos(theta) * Math.sin(phi) * Math.sin(tiltX) + Math.sin(theta) * Math.cos(tiltX);
      const light = Math.max(0, Math.min(1, (normalY - normalZ + 1.4) / 2.8));
      cells[index] = ramp[Math.round(light ** 2 * (ramp.length - 1))]!;
    }
  }
  return Array.from({ length: rows }, (_, row) => cells.slice(row * columns, (row + 1) * columns).join('')).join('\n');
}

/** Sparse random punctuation, seeded so every build renders the same texture. */
export function scatterGlyphs(columns: number, rows: number, density: number, seed: number): string {
  const glyphs = '.,:;\'*+?%';
  let state = seed >>> 0;
  // mulberry32
  const random = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return Array.from({ length: rows }, () =>
    Array.from({ length: columns }, () =>
      random() < density ? glyphs[Math.floor(random() * glyphs.length)] : ' ',
    ).join(''),
  ).join('\n');
}
