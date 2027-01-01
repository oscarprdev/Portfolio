/** Shared hover physics for mouse users: magnetic buttons. */
import { gsap } from 'gsap';
import { magnet } from './feel';
import { duration, ease } from './tokens';

const MAGNETS = '.header .button, .header .menu-button, .header .contact, button.submit, a.submit, .pause';

export function pointerPhysics(): void {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let current: HTMLElement | undefined;

  const release = () => {
    if (!current) return;
    gsap.to(current, {
      x: 0,
      y: 0,
      duration: duration.slow,
      ease: ease.spring,
      overwrite: 'auto',
    });
    current = undefined;
  };

  document.addEventListener(
    'pointermove',
    (event) => {
      const element = (event.target as Element).closest<HTMLElement>(MAGNETS);
      if (element !== current) release();
      if (!element) return;
      current = element;
      const box = element.getBoundingClientRect();
      gsap.to(element, {
        ...magnet(event.clientX, event.clientY, box),
        duration: duration.base,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', release);
}
