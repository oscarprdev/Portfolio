import { describe, expect, it } from 'vitest';
import { resolveProjectImage } from '../src/lib/images';

describe('resolveProjectImage', () => {
  const modules = {
    '../assets/projects/tiny-pdf.png': 'png',
    '../assets/projects/tiny-pdf.webp': 'webp',
    '../assets/projects/simple-gym.JPG': 'jpg',
    '../assets/projects/tiny-pdf-old.png': 'old',
  };

  it('matches the file named after the repo, preferring webp over png', () => {
    expect(resolveProjectImage('tiny-pdf', modules)).toBe('webp');
  });

  it('ignores the extension case', () => {
    expect(resolveProjectImage('simple-gym', modules)).toBe('jpg');
  });

  it('returns undefined when there is no exact match', () => {
    expect(resolveProjectImage('tiny', modules)).toBeUndefined();
    expect(resolveProjectImage('compress-it', {})).toBeUndefined();
  });
});
