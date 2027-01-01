import { describe, expect, it } from 'vitest';
import { snapPoint } from '../src/lib/snap';

const zone = { start: 0, end: 1700 };

describe('snapPoint', () => {
  it('carries a downward scroll to the next section', () => {
    expect(snapPoint(100, 1, zone)).toBe(1700);
  });

  it('carries an upward scroll back to the hero', () => {
    expect(snapPoint(1600, -1, zone)).toBe(0);
  });

  it('leaves both resting places and everything outside alone', () => {
    for (const position of [-50, 0, 1700, 2400]) {
      expect(snapPoint(position, 1, zone)).toBeUndefined();
      expect(snapPoint(position, -1, zone)).toBeUndefined();
    }
  });

  it('ignores sub-pixel rounding at the edges', () => {
    expect(snapPoint(0.6, 1, zone)).toBeUndefined();
    expect(snapPoint(1699.4, -1, zone)).toBeUndefined();
  });

  it('goes to the nearest end without a direction', () => {
    expect(snapPoint(400, 0, zone)).toBe(0);
    expect(snapPoint(1300, 0, zone)).toBe(1700);
  });

  it('lets a hero taller than the viewport be read to its bottom', () => {
    const tall = { start: 200, end: 1900 };
    expect(snapPoint(150, 1, tall)).toBeUndefined();
    expect(snapPoint(300, 1, tall)).toBe(1900);
    expect(snapPoint(1800, -1, tall)).toBe(200);
  });
});
