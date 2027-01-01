import { describe, expect, it } from 'vitest';
import { bubbleStretch, layoutTop, riseDelay } from '../src/lib/rise';

describe('bubbleStretch', () => {
  it('wobbles small blocks more than wide ones', () => {
    expect(bubbleStretch(80, 80)).toBeGreaterThan(bubbleStretch(600, 60));
  });

  it('stays within a visible but not distorting range', () => {
    expect(bubbleStretch(10, 10)).toBe(0.22);
    expect(bubbleStretch(2000, 60)).toBe(0.04);
  });
});

describe('riseDelay', () => {
  it('stacks blocks one after another', () => {
    expect(riseDelay(0)).toBe(0);
    expect(riseDelay(2)).toBeCloseTo(0.18);
  });

  it('never keeps a late block waiting', () => {
    expect(riseDelay(40)).toBe(0.63);
  });
});

describe('layoutTop', () => {
  it('adds up the offsets up to the root, which transforms do not affect', () => {
    const root = { offsetTop: 900, offsetParent: null };
    const parent = { offsetTop: 200, offsetParent: root };
    expect(layoutTop({ offsetTop: 30, offsetParent: parent }, root)).toBe(230);
  });
});
