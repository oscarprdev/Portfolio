import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bezier, duration } from '../src/lib/tokens';

const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');

describe('motion tokens', () => {
  it('are the same in CSS and in scripts', () => {
    for (const [name, seconds] of Object.entries(duration)) expect(css).toContain(`--dur-${name}: ${seconds}s;`);
    for (const [name, points] of Object.entries(bezier)) {
      expect(css).toContain(`--ease-${name}: cubic-bezier(${points.join(', ')});`);
    }
  });
});
