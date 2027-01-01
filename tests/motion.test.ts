import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { blockShift, CURTAIN, footLength, columnShift, curtainProgress, followTop, miniature, previewPosition, stickyTop } from '../src/lib/motion';

describe('curtainProgress', () => {
  it('is zero before the curtain reaches the viewport', () => {
    expect(curtainProgress(1000, 1100, 1000)).toEqual({ enter: 0, exit: 0 });
  });

  it('completes the entrance when the curtain top reaches the viewport top', () => {
    expect(curtainProgress(0, 1100, 1000)).toEqual({ enter: 1, exit: 0 });
  });

  it('completes the exit when the curtain has scrolled out', () => {
    expect(curtainProgress(-1100, 1100, 1000)).toEqual({ enter: 1, exit: 1 });
  });

  it('survives a zero sized viewport', () => {
    expect(curtainProgress(0, 0, 0)).toEqual({ enter: 0, exit: 0 });
  });
});

describe('curtainProgress exit', () => {
  it('only starts once the bottom edge enters the viewport, so the cover holds', () => {
    expect(curtainProgress(-500, 2200, 1000).exit).toBe(0);
    expect(curtainProgress(-1200, 2200, 1000).exit).toBe(0);
    expect(curtainProgress(-1700, 2200, 1000).exit).toBe(0.5);
  });
});

describe('columnShift', () => {
  const column = { step: 0.5, tail: 0.5 };
  const shift = (enter: number, exit: number, lag = column) => columnShift({ enter, exit }, lag, 800, 1000);

  it('offsets each column by its step before entering', () => {
    expect(shift(0, 0)).toBe(400);
    expect(shift(0, 0, { step: 1, tail: 0 })).toBe(800);
  });

  it('is flush while covering and once gone', () => {
    expect(shift(1, 0)).toBe(0);
    expect(shift(1, 1)).toBe(0);
  });

  it('trails the bottom edge on the way out, by column', () => {
    expect(shift(1, 0.5)).toBeGreaterThan(0);
    expect(shift(1, 0.5, { step: 0, tail: 1 })).toBeGreaterThan(shift(1, 0.5, { step: 0, tail: 0.2 }));
  });

  it('never moves an edge back down while scrolling on', () => {
    let top = Infinity;
    let bottom = Infinity;
    for (let i = 0; i <= 50; i++) {
      const p = i / 50;
      const nextTop = 1000 * (1 - p) + shift(p, 0, { step: 1, tail: 1 });
      const nextBottom = 1000 * (1 - p) + shift(1, p, { step: 1, tail: 1 });
      expect(nextTop).toBeLessThanOrEqual(top);
      expect(nextBottom).toBeLessThanOrEqual(bottom);
      top = nextTop;
      bottom = nextBottom;
    }
  });
});

describe('stickyTop', () => {
  it('sticks a short hero at the top and lets a tall one scroll fully first', () => {
    expect(stickyTop(800, 900)).toBe(0);
    expect(stickyTop(900, 600)).toBe(-300);
  });
});

describe('previewPosition', () => {
  const card = { width: 200, height: 250 };
  const viewport = { width: 1000, height: 800 };

  it('centres the card on the cursor', () => {
    expect(previewPosition(500, 400, card, viewport)).toEqual({ x: 400, y: 275 });
  });

  it('keeps the card inside the viewport', () => {
    expect(previewPosition(0, 800, card, viewport)).toEqual({ x: 0, y: 550 });
  });
});

describe('followTop', () => {
  it('eases towards the curtain', () => {
    const next = followTop(500, 400, 16, 1 / 60, 300);
    expect(next).toBeLessThan(500);
    expect(next).toBeGreaterThan(400);
  });

  it('never trails further than the limit, so the cover cannot open up', () => {
    expect(followTop(900, -300, 16, 1 / 60, 300)).toBe(0);
    expect(followTop(-900, 300, 16, 1 / 60, 300)).toBe(0);
  });
});

describe('miniature', () => {
  it('fits the page into the space beside a desktop sidebar, with a margin', () => {
    const { scale, x } = miniature(1440, 576, false);
    expect(scale).toBeCloseTo(0.55);
    const left = 720 - 720 * scale + x;
    expect(left).toBeCloseTo(576 + 36);
    expect(1440 - (left + 1440 * scale)).toBeCloseTo(36);
  });

  it('only shrinks a little on small screens, and starts just past the sidebar', () => {
    const { scale, x } = miniature(390, 331.5, true);
    expect(scale).toBe(0.9);
    expect(195 - 195 * scale + x).toBeCloseTo(343.5);
  });
});

describe('curtain geometry', () => {
  it('is tall enough to cover the screen without dragging, and matches the stylesheet', () => {
    expect(CURTAIN.height).toBe(1.3);
    expect(CURTAIN.step).toBe(1.2);
    const source = readFileSync(new URL('../src/components/Curtain.astro', import.meta.url), 'utf8');
    expect(source).toContain(`height: ${CURTAIN.height * 100}vh;`);
  });

  it('only ever travels upwards, with the entrance and the exit overlapping', () => {
    const viewport = 1000;
    const height = viewport * CURTAIN.height;
    let last = Infinity;
    for (let top = viewport; top >= -height; top -= 10) {
      const shift = columnShift(
        curtainProgress(top, height, viewport),
        { step: 1, tail: 1.1 },
        viewport * CURTAIN.step,
        viewport * CURTAIN.tail,
      );
      expect(top + shift).toBeLessThanOrEqual(last);
      last = top + shift;
    }
  });
});

describe('blockShift', () => {
  const viewport = 1000;
  const height = 1300;

  it('moves neighbouring columns in opposite directions as the page scrolls', () => {
    const at = (top: number, direction: 1 | -1) => blockShift(top, height, viewport, direction);
    expect(at(0, 1)).toBeGreaterThan(at(500, 1));
    expect(at(0, -1)).toBeLessThan(at(500, -1));
  });

  it('stays within the spare blocks rendered above and below the column', () => {
    expect(blockShift(5000, height, viewport, 1)).toBe(-600);
    expect(blockShift(-5000, height, viewport, 1)).toBe(600);
  });

  it('survives a zero sized viewport', () => {
    expect(blockShift(0, 0, 0, 1)).toBe(0);
  });
});

describe('footLength', () => {
  it('gives the bottom edge the same uneven blocks as the top', () => {
    expect(footLength(0, 0, 400)).toBe(400);
    expect(footLength(0, 0.75, 400)).toBe(100);
  });

  it('is gone once the curtain leaves, so nothing hangs over the next section', () => {
    for (const step of [0, 0.5, 1]) expect(footLength(1, step, 400)).toBe(0);
  });

  it('matches the extra column length in the stylesheet', () => {
    const source = readFileSync(new URL('../src/components/Curtain.astro', import.meta.url), 'utf8');
    expect(source).toContain(`margin-bottom: -${CURTAIN.foot * 100}vh;`);
  });
});
