import { describe, expect, it } from 'vitest';
import { dotGrid, sampleCells } from '../src/lib/field';

describe('dotGrid', () => {
  it('centres one point in every whole or partial cell', () => {
    expect(dotGrid(40, 30, 20)).toEqual([
      { x: 10, y: 10 },
      { x: 30, y: 10 },
      { x: 10, y: 30 },
      { x: 30, y: 30 },
    ]);
    expect(dotGrid(0, 30, 20)).toEqual([]);
  });
});

describe('sampleCells', () => {
  // 4x2 alpha image: left half solid, third column half covered, last empty.
  const alpha = [255, 255, 255, 0, 255, 255, 0, 0];

  it('keeps covered cells and picks a denser glyph the more covered they are', () => {
    expect(sampleCells(alpha, 4, 2, { width: 2, height: 2 }, '.#')).toEqual([{ x: 1, y: 1, text: '#' }]);
    expect(sampleCells(alpha, 4, 2, { width: 1, height: 2 }, '.+#')).toEqual([
      { x: 0.5, y: 1, text: '#' },
      { x: 1.5, y: 1, text: '#' },
      { x: 2.5, y: 1, text: '+' },
    ]);
  });
});
