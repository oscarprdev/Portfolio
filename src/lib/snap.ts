/** Keeps the page from resting halfway through the transition between the hero and the next section. */
import type Lenis from 'lenis';

export interface Zone {
  /** Last scroll position that still counts as being on the hero. */
  start: number;
  /** Scroll position where the next section reaches the top of the viewport. */
  end: number;
}

/** Where to take a scroll that is heading to `position`, if that is inside the transition. */
export function snapPoint(position: number, direction: number, { start, end }: Zone): number | undefined {
  if (position <= start + 1 || position >= end - 1) return undefined;
  if (direction > 0) return end;
  if (direction < 0) return start;
  return position - start < end - position ? start : end;
}

const DURATION = 1.8;
const IDLE = 160;
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export function snapTransition(lenis: Lenis, intro: HTMLElement): void {
  const hero = intro.firstElementChild as HTMLElement;
  // A hero taller than the viewport has to be scrolled to its bottom before the transition starts.
  const zone = (): Zone => ({
    start: Math.max(0, hero.offsetHeight - innerHeight),
    end: intro.offsetTop + intro.offsetHeight,
  });
  const snap = (position: number, direction: number) => {
    if (lenis.isStopped || lenis.isLocked) return;
    const target = snapPoint(position, direction, zone());
    // Locked, so the gesture that started it cannot leave the page halfway.
    if (target !== undefined) lenis.scrollTo(target, { duration: DURATION, easing: ease, lock: true });
  };

  // Wheel and trackpad: act on the first tick, before Lenis applies it.
  lenis.on('virtual-scroll', ({ deltaY, event }) => {
    if (event.type !== 'wheel' || (event as WheelEvent).ctrlKey || deltaY === 0) return;
    snap(lenis.targetScroll + deltaY, Math.sign(deltaY));
  });

  // Touch, keyboard, scrollbar and restored positions: settle once the page comes to rest.
  let last = scrollY;
  let direction = 0;
  let touching = false;
  let timer = 0;
  const settle = () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      // A smooth scroll is still on its way, for instance to an in-page link.
      if (!touching && lenis.isScrolling !== 'smooth') snap(scrollY, direction);
    }, IDLE);
  };
  const release = (event: TouchEvent) => {
    touching = event.touches.length > 0;
    settle();
  };
  addEventListener('scroll', () => {
    direction = Math.sign(scrollY - last) || direction;
    last = scrollY;
    settle();
  }, { passive: true });
  addEventListener('touchstart', () => (touching = true), { passive: true });
  addEventListener('touchend', release, { passive: true });
  addEventListener('touchcancel', release, { passive: true });
  addEventListener('resize', settle);
  settle();
}
