import { describe, expect, it } from 'vitest';
import { headerTheme } from '../src/lib/header';

describe('headerTheme', () => {
  it('is clear while the intro is behind it', () => {
    expect(headerTheme(80, 900, 5000)).toBe('clear');
  });

  it('turns solid once the intro has scrolled past', () => {
    expect(headerTheme(80, 40, 3000)).toBe('solid');
  });

  it('inverts when the contact section reaches the middle of the header', () => {
    expect(headerTheme(80, -3000, 40)).toBe('contact');
    expect(headerTheme(80, -3000, 41)).toBe('solid');
  });
});
