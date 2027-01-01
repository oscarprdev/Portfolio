/**
 * How many copies of a group (the original included) a seamless loop needs, and how long one
 * period takes. `period` is the width of one group with its trailing gap, `speed` is in px/s.
 */
export function marqueeLayout(period: number, viewport: number, speed: number): { copies: number; duration: number } {
  if (period <= 0 || speed <= 0) return { copies: 1, duration: 0 };
  return { copies: Math.ceil(viewport / period) + 1, duration: period / speed };
}

/** Point of the loop, from 0 to 1, at which the row has travelled `offset` px. */
export function progressForOffset(offset: number, period: number): number {
  if (period <= 0) return 0;
  return (((offset % period) + period) % period) / period;
}
