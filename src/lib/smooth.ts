/** Smooth scrolling and scroll locking. Importing it starts Lenis once, when motion is welcome. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createLocks } from './locks';
import { snapTransition } from './snap';

const root = document.documentElement;
let lenis: Lenis | undefined;

if (root.classList.contains('motion')) {
  gsap.registerPlugin(ScrollTrigger);
  lenis = new Lenis({ autoRaf: false, lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  // One clock for scroll and tweens, so scrubbed motion never runs a frame behind.
  gsap.ticker.add((time) => lenis!.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  const intro = document.querySelector<HTMLElement>('main > .intro');
  if (intro) snapTransition(lenis, intro);
}

export const locks = createLocks((locked) => {
  root.classList.toggle('locked', locked);
  if (locked) lenis?.stop();
  else lenis?.start();
});

/** Goes to an in-page link and moves focus there, as the browser would. */
export function scrollToHash(hash: string): void {
  const top = hash === '#top' || hash === '#';
  const target = top ? document.body : document.getElementById(hash.slice(1));
  if (!target) return;
  if (lenis) lenis.scrollTo(top ? 0 : target, { duration: 1.4 });
  else if (top) scrollTo(0, 0);
  else target.scrollIntoView();
  if (location.hash !== hash) history.pushState(null, '', hash);
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
}

if (lenis) {
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link) return;
    event.preventDefault();
    scrollToHash(link.getAttribute('href')!);
  });
}
