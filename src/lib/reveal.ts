import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { duration, ease } from './tokens';

/**
 * Fades and lifts elements as they scroll into view. Only what is still below the fold gets hidden,
 * so nothing blinks on a mid-page load, and without this script everything is simply visible.
 */
export function revealOnScroll(selector: string): void {
  gsap.registerPlugin(ScrollTrigger);
  const pending = [...document.querySelectorAll<HTMLElement>(selector)].filter(
    (element) => element.getBoundingClientRect().top > innerHeight,
  );
  if (!pending.length) return;

  const show = (elements: Element[], stagger = 0.08) =>
    gsap.to(elements, {
      opacity: 1,
      y: 0,
      duration: duration.xl,
      ease: ease.out,
      stagger,
      overwrite: true,
      clearProps: 'opacity,transform',
    });

  gsap.set(pending, { opacity: 0, y: 32 });
  ScrollTrigger.batch(pending, { start: 'top 92%', once: true, onEnter: (batch) => show(batch) });
  // Keyboard focus must never land on something still invisible.
  pending.forEach((element) => element.addEventListener('focusin', () => show([element], 0), { once: true }));
}
