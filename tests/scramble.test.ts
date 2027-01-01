import { describe, expect, it } from 'vitest';
import { GLYPHS, scrambleDuration, scrambleFrame } from '../src/lib/scramble';

const first = () => 0;

describe('scrambleFrame', () => {
  it('starts with only the first cell scrambling', () => {
    expect(scrambleFrame('Gym', 0, first)).toEqual([GLYPHS[0], '', '']);
  });

  it('locks the letters one by one, left to right', () => {
    const [a, b, c] = scrambleFrame('Gym', 300, first);
    expect(a).toBe('G');
    expect(b).not.toBe('y');
    expect(c).not.toBe('m');
  });

  it('ends on the exact name', () => {
    expect(scrambleFrame('Tiny PDF', scrambleDuration(8), first).join('')).toBe('Tiny PDF');
  });

  it('never scrambles a space', () => {
    expect(scrambleFrame('a b', 120, first)[1]).toBe(' ');
  });

  it('mixes letters, numbers and symbols', () => {
    expect(GLYPHS).toMatch(/[A-Z]/);
    expect(GLYPHS).toMatch(/[0-9]/);
    expect(GLYPHS).toMatch(/[#%&@◆▲★]/);
  });
});
