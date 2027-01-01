/** Pure maths behind the pointer and scroll effects. No DOM in here. */

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Frame-rate independent easing towards a target. `rate` is how eager, `dt` is in seconds. */
export function damp(current: number, target: number, rate: number, dt: number): number {
  return target + (current - target) * Math.exp(-rate * dt);
}

export interface Spring {
  value: number;
  velocity: number;
}

const STEP = 1 / 120;

/** One frame of a slightly underdamped spring, integrated in small steps so long frames stay stable. */
export function springStep(state: Spring, target: number, dt: number, stiffness = 180, damping = 20): Spring {
  let { value, velocity } = state;
  for (let left = Math.min(dt, 0.064); left > 0; left -= STEP) {
    const step = Math.min(STEP, left);
    velocity += ((target - value) * stiffness - velocity * damping) * step;
    value += velocity * step;
  }
  return { value, velocity };
}

/** How a dragged card leans at a horizontal velocity in px/s: the bottom edge trails behind. */
export function velocityTilt(velocity: number): { rotate: number; skew: number } {
  const lean = Math.tanh(velocity / 1400);
  return { rotate: 4 * lean, skew: 0 - 2 * lean };
}

/** How far, in px, the middle of a dragged card's edges trails at a velocity in px/s. */
export function velocityBend(velocity: number, max = 22): number {
  return max * Math.tanh(velocity / 800);
}

/**
 * CSS clip path for a card whose edges bow against its travel, on an element that overscans
 * the card by `pad` on every side. A quadratic curve only reaches half way to its control
 * point, hence the doubled offsets.
 */
export function bentRect(
  { width, height }: { width: number; height: number },
  bend: { x: number; y: number },
  pad: number,
): string {
  const at = (value: number) => Number(value.toFixed(2));
  const [left, top, right, bottom] = [pad, pad, pad + width, pad + height];
  const [midX, midY] = [pad + width / 2, pad + height / 2];
  const [x, y] = [bend.x * 2, bend.y * 2];
  return (
    `path('M${left} ${top}Q${midX} ${at(top - y)} ${right} ${top}` +
    `Q${at(right - x)} ${midY} ${right} ${bottom}` +
    `Q${midX} ${at(bottom - y)} ${left} ${bottom}` +
    `Q${at(left - x)} ${midY} ${left} ${top}Z')`
  );
}

/** Offset pushing a point away from the pointer, and how close (0 to 1) the pointer is. */
export function repel(x: number, y: number, px: number, py: number, radius: number, strength: number) {
  const distance = Math.hypot(x - px, y - py);
  if (distance >= radius) return { dx: 0, dy: 0, heat: 0 };
  const heat = 1 - distance / radius;
  if (distance === 0) return { dx: 0, dy: 0, heat };
  const push = (strength * heat * heat) / distance;
  return { dx: (x - px) * push, dy: (y - py) * push, heat };
}

/** Small pull of a button towards the pointer. */
export function magnet(x: number, y: number, box: Box, pull = 0.25, limit = 8): { x: number; y: number } {
  return {
    x: clamp((x - box.left - box.width / 2) * pull, -limit, limit),
    y: clamp((y - box.top - box.height / 2) * pull, -limit, limit),
  };
}
