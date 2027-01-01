/** Letter-by-letter decoding of a name. No DOM in here. */

export const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&@$*+=?/<>◆◇●○▲△■□★✦';

/** How long a letter keeps scrambling before it locks. */
const LEAD = 260;
/** Delay between one letter locking and the next. */
const STEP = 70;

export function scrambleDuration(length: number): number {
  return LEAD + Math.max(0, length - 1) * STEP;
}

/** What each cell shows `elapsed` milliseconds in: nothing yet, a random glyph, or its letter. */
export function scrambleFrame(text: string, elapsed: number, random: () => number = Math.random): string[] {
  return [...text].map((letter, index) => {
    if (letter === ' ' || elapsed >= LEAD + index * STEP) return letter;
    // Cells open ahead of the locking, so several are scrambling at once.
    if (elapsed < (index * STEP) / 2) return '';
    return GLYPHS[Math.floor(random() * GLYPHS.length)]!;
  });
}
