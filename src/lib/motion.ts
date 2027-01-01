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

/**
 * Size of the transition, all in viewport heights: how tall it is, how far the top steps and the
 * bottom tails spread, and how far the drawn columns may trail behind the scroll.
 */
export const CURTAIN = { height: 1.3, step: 1.2, tail: 0.35, lag: 0.12, foot: 0.45 } as const;

/** How far the characters inside a column travel over the whole transition, in viewport heights. */
const BLOCK_TRAVEL = 1.2;

/** Offset of the characters inside a column: `1` slides them down while scrolling down, `-1` up. */
export function blockShift(top: number, height: number, viewport: number, direction: 1 | -1): number {
  if (viewport <= 0 || height <= 0) return 0;
  const progress = clamp((viewport - top) / (height + viewport));
  return Math.round(direction * (progress - 0.5) * viewport * BLOCK_TRAVEL);
}

/**
 * Extra length below a column, so the bottom edge is as uneven as the top one: the columns that
 * start highest also hang lowest. Shrinks to nothing as the curtain leaves.
 */
export function footLength(exit: number, step: number, amplitude: number): number {
  return Math.round(amplitude * (1 - step) * (1 - exit ** 3));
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
