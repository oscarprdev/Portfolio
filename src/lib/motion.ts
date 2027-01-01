import { damp } from './feel';

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export interface CurtainProgress {
  /** 0 while below the viewport, 1 once the curtain covers it. */
  enter: number;
  /** 0 until the bottom edge shows up, so the cover holds in between, and 1 once gone. */
  exit: number;
}

export function curtainProgress(top: number, height: number, viewport: number): CurtainProgress {
  if (viewport <= 0 || height <= 0) return { enter: 0, exit: 0 };
  return { enter: clamp((viewport - top) / viewport), exit: clamp((viewport - top - height) / viewport) };
}

/**
 * How far a column lags behind: a stair step on the way in, a trailing tail on the way out.
 * Both edges only ever travel upwards while scrolling down.
 */
export function columnShift(
  { enter, exit }: CurtainProgress,
  { step, tail }: { step: number; tail: number },
  amplitude: number,
  viewport: number,
): number {
  return Math.round(amplitude * step * (1 - enter) + viewport * (exit - exit ** (1 + tail)));
}

/**
 * The trailing copy of the curtain's `top` that the columns are drawn from. It is never allowed
 * to fall more than `maxLag` behind, so however fast the scroll, the cover closes in time.
 */
export function followTop(current: number, target: number, rate: number, dt: number, maxLag: number): number {
  return clamp(damp(current, target, rate, dt), target - maxLag, target + maxLag);
}

/** `top` for a sticky element that may be taller than the viewport, so none of it gets skipped. */
export function stickyTop(height: number, viewport: number): number {
  return Math.min(0, viewport - height);
}

interface Size {
  width: number;
  height: number;
}

/** Top left corner of a card centred on the cursor and kept inside the viewport. */
export function previewPosition(x: number, y: number, card: Size, viewport: Size): { x: number; y: number } {
  return {
    x: clamp(x - card.width / 2, 0, viewport.width - card.width),
    y: clamp(y - card.height / 2, 0, viewport.height - card.height),
  };
}

/**
 * Where the page goes while the menu is open: a scale about the centre of the viewport and a
 * sideways offset. Wide screens fit it whole beside the sidebar; narrow ones let it slide off.
 */
export function miniature(viewport: number, panel: number, narrow: boolean): { scale: number; x: number } {
  if (narrow) {
    const scale = 0.9;
    return { scale, x: panel + 12 - (viewport * (1 - scale)) / 2 };
  }
  const margin = clamp(viewport * 0.025, 16, 48);
  return { scale: (viewport - panel - margin * 2) / viewport, x: panel / 2 };
}
