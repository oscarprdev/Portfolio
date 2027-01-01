import { describe, expect, it } from 'vitest';
import { bentRect, damp, magnet, repel, springStep, velocityBend, velocityTilt } from '../src/lib/feel';

describe('damp', () => {
  it('approaches the target without overshooting, at any frame rate', () => {
    const one = damp(0, 100, 10, 0.1);
    const two = damp(damp(0, 100, 10, 0.05), 100, 10, 0.05);
    expect(one).toBeGreaterThan(0);
    expect(one).toBeLessThan(100);
    expect(two).toBeCloseTo(one, 8);
  });

  it('stays put without elapsed time', () => {
    expect(damp(5, 100, 10, 0)).toBe(5);
  });
});

describe('springStep', () => {
  const run = (seconds: number, dt: number) => {
    let state = { value: 0, velocity: 0 };
    let peak = 0;
    for (let t = 0; t < seconds; t += dt) {
      state = springStep(state, 100, dt);
      peak = Math.max(peak, state.value);
    }
    return { ...state, peak };
  };

  it('lags behind at first, then settles on the target', () => {
    expect(springStep({ value: 0, velocity: 0 }, 100, 1 / 60).value).toBeLessThan(20);
    const end = run(2, 1 / 60);
    expect(end.value).toBeCloseTo(100, 1);
    expect(end.velocity).toBeCloseTo(0, 0);
  });

  it('overshoots only slightly', () => {
    expect(run(2, 1 / 60).peak).toBeLessThan(110);
  });

  it('survives a very long frame', () => {
    const state = springStep({ value: 0, velocity: 0 }, 100, 3);
    expect(Math.abs(state.value - 100)).toBeLessThan(101);
  });
});

describe('velocityTilt', () => {
  it('is flat when the pointer is still', () => {
    expect(velocityTilt(0)).toEqual({ rotate: 0, skew: 0 });
  });

  it('leans with the direction of travel, trailing the bottom edge', () => {
    const right = velocityTilt(800);
    const left = velocityTilt(-800);
    expect(right.rotate).toBeGreaterThan(0);
    expect(right.skew).toBeLessThan(0);
    expect(left).toEqual({ rotate: -right.rotate, skew: -right.skew });
  });

  it('grows with speed and never passes its limits', () => {
    expect(velocityTilt(1600).rotate).toBeGreaterThan(velocityTilt(400).rotate);
    expect(velocityTilt(1e6)).toEqual({ rotate: 4, skew: -2 });
  });
});

describe('repel', () => {
  it('leaves glyphs outside the radius alone', () => {
    expect(repel(200, 0, 0, 0, 100, 20)).toEqual({ dx: 0, dy: 0, heat: 0 });
  });

  it('pushes away from the pointer, harder the closer it is', () => {
    const near = repel(20, 0, 0, 0, 100, 20);
    const far = repel(80, 0, 0, 0, 100, 20);
    expect(near.dx).toBeGreaterThan(far.dx);
    expect(far.dx).toBeGreaterThan(0);
    expect(near.dy).toBe(0);
    expect(near.heat).toBeGreaterThan(far.heat);
    expect(repel(-20, 0, 0, 0, 100, 20).dx).toBeCloseTo(-near.dx);
  });

  it('does not divide by zero under the pointer', () => {
    expect(repel(0, 0, 0, 0, 100, 20)).toEqual({ dx: 0, dy: 0, heat: 1 });
  });
});

describe('magnet', () => {
  const box = { left: 100, top: 100, width: 100, height: 40 };

  it('pulls towards the pointer by a fraction, capped', () => {
    expect(magnet(150, 120, box)).toEqual({ x: 0, y: 0 });
    expect(magnet(170, 130, box)).toEqual({ x: 5, y: 2.5 });
    expect(magnet(900, -900, box)).toEqual({ x: 8, y: -8 });
  });
});

describe('velocityBend', () => {
  it('is flat when still and follows the direction of travel', () => {
    expect(velocityBend(0)).toBe(0);
    expect(velocityBend(800)).toBeGreaterThan(0);
    expect(velocityBend(-800)).toBe(-velocityBend(800));
  });

  it('grows with speed and stays subtle', () => {
    expect(velocityBend(1600)).toBeGreaterThan(velocityBend(400));
    expect(velocityBend(1e6)).toBe(22);
  });

  it('already shows at an everyday pointer speed', () => {
    expect(velocityBend(600)).toBeGreaterThan(12);
  });
});

describe('bentRect', () => {
  const size = { width: 100, height: 200 };

  it('is a flat rectangle, inset by the overscan, when not bent', () => {
    expect(bentRect(size, { x: 0, y: 0 }, 18)).toBe(
      "path('M18 18Q68 18 118 18Q118 118 118 218Q68 218 18 218Q18 118 18 18Z')",
    );
  });

  it('bows every edge against the direction of travel, keeping the corners', () => {
    // Controls sit twice as far out, so the curve itself moves by the bend.
    expect(bentRect(size, { x: 10, y: 5 }, 18)).toBe(
      "path('M18 18Q68 8 118 18Q98 118 118 218Q68 208 18 218Q-2 118 18 18Z')",
    );
  });
});
