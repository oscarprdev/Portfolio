import { describe, expect, it } from 'vitest';
import { flight, INTRO_DEADLINE, shouldPlayIntro } from '../src/lib/intro';

describe('shouldPlayIntro', () => {
  const load = { motion: true, hash: '', scrollY: 0, elapsed: 300 };

  it('plays on a fresh load at the top', () => {
    expect(shouldPlayIntro(load)).toBe(true);
    expect(shouldPlayIntro({ ...load, hash: '#top' })).toBe(true);
  });

  it('is skipped with reduced motion', () => {
    expect(shouldPlayIntro({ ...load, motion: false })).toBe(false);
  });

  it('is skipped on a section link or mid-scroll', () => {
    expect(shouldPlayIntro({ ...load, hash: '#about' })).toBe(false);
    expect(shouldPlayIntro({ ...load, scrollY: 400 })).toBe(false);
  });

  it('still plays when a slow first load delays the script', () => {
    expect(shouldPlayIntro({ ...load, elapsed: 3200 })).toBe(true);
  });

  it('is skipped when the script arrives too late', () => {
    expect(shouldPlayIntro({ ...load, elapsed: INTRO_DEADLINE + 1 })).toBe(false);
  });
});

describe('flight', () => {
  it('moves the centre of one box onto another and matches its width', () => {
    const from = { left: 400, top: 380, width: 200, height: 40 };
    const to = { left: 450, top: 30, width: 100, height: 20 };
    expect(flight(from, to)).toEqual({ x: 0, y: -360, scale: 0.5 });
  });

  it('keeps the size of an unmeasured box', () => {
    const empty = { left: 0, top: 0, width: 0, height: 0 };
    expect(flight(empty, empty)).toEqual({ x: 0, y: 0, scale: 1 });
  });
});
