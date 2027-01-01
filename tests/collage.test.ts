import { describe, expect, it } from 'vitest';
import { tiles } from '../src/lib/collage';

describe('collage tiles', () => {
  // Horizontal bleed is intentional. Vertical bleed would make the loop jump when it restarts.
  it('stay inside the height of their sheet', () => {
    for (const box of tiles.flatMap((tile) => [tile, tile.stone])) {
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.y + box.h).toBeLessThanOrEqual(100);
    }
  });
});
