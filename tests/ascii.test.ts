import { describe, expect, it } from 'vitest';
import { insidePolygon, scatterGlyphs, toAscii, torusAscii } from '../src/lib/ascii';

describe('toAscii', () => {
  const ramp = ' .:#';

  it('maps dark pixels to dense glyphs and light pixels to sparse ones', () => {
    expect(toAscii([0, 255], 2, 1, { ramp })).toBe('# ');
  });

  it('splits the output into rows', () => {
    expect(toAscii([0, 0, 255, 255], 2, 2, { ramp })).toBe('##\n  ');
  });

  it('uses the background glyph outside the mask', () => {
    const mask = (x: number) => x > 0.5;
    expect(toAscii([0, 0], 2, 1, { ramp, mask, background: '.' })).toBe('.#');
  });

  it('stretches low contrast input across the whole ramp', () => {
    expect(toAscii([100, 150], 2, 1, { ramp, normalize: true })).toBe('# ');
  });

  it('rejects a pixel buffer that does not match the size', () => {
    expect(() => toAscii([0], 2, 1, { ramp })).toThrow();
  });
});

describe('insidePolygon', () => {
  const square: [number, number][] = [[0.2, 0.2], [0.8, 0.2], [0.8, 0.8], [0.2, 0.8]];

  it('tells inside from outside', () => {
    expect(insidePolygon(0.5, 0.5, square)).toBe(true);
    expect(insidePolygon(0.9, 0.5, square)).toBe(false);
  });
});

describe('torusAscii', () => {
  it('renders a grid of the requested size with a hole in the middle', () => {
    const rows = torusAscii(40, 30).split('\n');
    expect(rows).toHaveLength(30);
    expect(rows.every((row) => row.length === 40)).toBe(true);
    expect(rows[15]![20]).toBe(' ');
    expect(rows.join('').trim().length).toBeGreaterThan(100);
  });
});

describe('scatterGlyphs', () => {
  it('is deterministic for a seed and stays sparse', () => {
    const first = scatterGlyphs(30, 10, 0.1, 7);
    expect(scatterGlyphs(30, 10, 0.1, 7)).toBe(first);
    expect(scatterGlyphs(30, 10, 0.1, 8)).not.toBe(first);
    const glyphs = first.replace(/[ \n]/g, '').length;
    expect(glyphs).toBeGreaterThan(5);
    expect(glyphs).toBeLessThan(70);
  });
});
