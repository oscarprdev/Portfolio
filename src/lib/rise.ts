/** Pure maths behind the contact blocks that rise into place. No DOM in here. */

const STAGGER = 0.09;

/** How much a landing block squashes and stretches: the smaller it is, the more it wobbles. */
export function bubbleStretch(width: number, height: number): number {
  return Math.min(0.22, Math.max(0.04, 24 / Math.max(width, height)));
}

/** Wait before the nth block of those arriving together, capped so none feels stuck. */
export function riseDelay(order: number): number {
  return Math.min(order, 7) * STAGGER;
}

interface Offsets {
  offsetTop: number;
  offsetParent: unknown;
}

/** Distance from the top of `root` as laid out, ignoring any transform in progress. */
export function layoutTop(element: Offsets, root: unknown): number {
  let top = 0;
  for (let node: Offsets | null = element; node && node !== root; node = node.offsetParent as Offsets | null) {
    top += node.offsetTop;
  }
  return top;
}
