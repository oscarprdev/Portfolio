import { describe, expect, it } from 'vitest';
import { marqueeLayout, progressForOffset } from '../src/lib/marquee';

describe('marqueeLayout', () => {
  it('repeats the group until the loop never shows a gap', () => {
    expect(marqueeLayout(1000, 800, 50)).toEqual({ copies: 2, duration: 20 });
    expect(marqueeLayout(1000, 2400, 50)).toEqual({ copies: 4, duration: 20 });
    expect(marqueeLayout(1000, 2000, 50).copies).toBe(3);
  });

  it('stays still while there is nothing to measure', () => {
    expect(marqueeLayout(0, 800, 50)).toEqual({ copies: 1, duration: 0 });
  });
});

describe('progressForOffset', () => {
  it('maps a distance to a point of the loop, wrapping both ways', () => {
    expect(progressForOffset(250, 1000)).toBe(0.25);
    expect(progressForOffset(1250, 1000)).toBe(0.25);
    expect(progressForOffset(-250, 1000)).toBe(0.75);
    expect(progressForOffset(10, 0)).toBe(0);
  });
});
