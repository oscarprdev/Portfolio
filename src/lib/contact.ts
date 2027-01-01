/** The contact section: its entrance, and the two fields that react to a mouse. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { damp, repel } from './feel';
import { dotGrid, sampleCells, type Point } from './field';
import { bubbleStretch, layoutTop, riseDelay } from './rise';
import { duration, ease } from './tokens';

interface Particle extends Point {
  dx: number;
  dy: number;
  heat: number;
}

interface FieldOptions {
  /** Builds the points for the current size, in CSS pixels. */
  points: (width: number, height: number) => Point[];
  paint: (context: CanvasRenderingContext2D, particle: Particle) => void;
  radius: number;
  push: number;
}

/** A canvas filling `host` whose points flee the pointer. It only runs while something moves. */
function field(host: HTMLElement, section: HTMLElement, { points, paint, radius, push }: FieldOptions): void {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;
  canvas.setAttribute('aria-hidden', 'true');
  host.append(canvas);

  let particles: Particle[] = [];
  let pointer: { x: number; y: number } | undefined;
  let running = false;
  let visible = false;

  const draw = () => {
    context.clearRect(0, 0, host.clientWidth, host.clientHeight);
    for (const particle of particles) paint(context, particle);
  };
  const build = () => {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    particles = points(width, height).map((point) => ({ ...point, dx: 0, dy: 0, heat: 0 }));
    draw();
    host.classList.add('live');
  };

  const tick = (_time: number, delta: number) => {
    const box = canvas.getBoundingClientRect();
    let moving = false;
    const follow = (from: number, to: number) => {
      const next = damp(from, to, 11, delta / 1000);
      if (Math.abs(to - next) < 0.01) return to;
      moving = true;
      return next;
    };
    for (const particle of particles) {
      const to = pointer
        ? repel(particle.x, particle.y, pointer.x - box.left, pointer.y - box.top, radius, push)
        : { dx: 0, dy: 0, heat: 0 };
      particle.dx = follow(particle.dx, to.dx);
      particle.dy = follow(particle.dy, to.dy);
      particle.heat = follow(particle.heat, to.heat);
    }
    draw();
    if (!moving) stop();
  };
  const stop = () => {
    running = false;
    gsap.ticker.remove(tick);
  };
  const start = () => {
    if (running || !visible || document.hidden) return;
    running = true;
    gsap.ticker.add(tick);
  };

  section.addEventListener(
    'pointermove',
    (event) => {
      pointer = { x: event.clientX, y: event.clientY };
      start();
    },
    { passive: true },
  );
  section.addEventListener('pointerleave', () => {
    pointer = undefined;
    start();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    if (!visible) stop();
  }).observe(host);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  new ResizeObserver(build).observe(host);
  void document.fonts.ready.then(build);
}

/** The name, redrawn as ASCII: the donut's treatment, applied to lettering. */
function nameField(section: HTMLElement): void {
  const host = section.querySelector<HTMLElement>('.giant')!;
  const text = host.textContent!.trim();
  const style = getComputedStyle(host);
  const accent = style.getPropertyValue('--accent');
  const mono = style.getPropertyValue('--mono');

  field(host, section, {
    radius: 150,
    push: 44,
    points: (width, height) => {
      const mask = document.createElement('canvas');
      mask.width = width;
      mask.height = height;
      const ink = mask.getContext('2d', { willReadFrequently: true })!;
      // Sized to span the host exactly, then cut by its bottom edge like the text it replaces.
      const setFont = (size: number) => {
        ink.font = `600 ${size}px ${style.fontFamily}`;
        ink.letterSpacing = `${-0.055 * size}px`;
      };
      setFont(100);
      setFont((100 * width) / ink.measureText(text).width);
      ink.fillText(text, 0, ink.measureText(text).actualBoundingBoxAscent + 1);
      const rgba = ink.getImageData(0, 0, width, height).data;
      const alpha = new Uint8ClampedArray(width * height);
      for (let i = 0; i < alpha.length; i++) alpha[i] = rgba[i * 4 + 3]!;
      const size = width < 700 ? 5 : 9;
      return sampleCells(alpha, width, height, { width: size * 0.8, height: size }, ':+*#@');
    },
    paint: (context, { x, y, dx, dy, heat, text: glyph }) => {
      const size = host.clientWidth < 700 ? 7 : 12;
      context.font = `${size}px ${mono}`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillStyle = heat > 0.15 ? accent : '#e0ddd6';
      context.fillText(glyph!, x + dx, y + dy);
    },
  });
}

/** The dot matrix of the dark side: dots part around the pointer, swell and light up. */
function dotField(section: HTMLElement): void {
  const host = section.querySelector<HTMLElement>('.ink')!;
  const accent = getComputedStyle(host).getPropertyValue('--accent');
  field(host, section, {
    radius: 170,
    push: 30,
    points: (width, height) => dotGrid(width, height, 20),
    paint: (context, { x, y, dx, dy, heat }) => {
      const size = 2 + 5 * heat;
      context.fillStyle = heat > 0.08 ? accent : '#fff';
      context.globalAlpha = 0.22 + 0.78 * heat;
      context.fillRect(x + dx - size / 2, y + dy - size / 2, size, size);
    },
  });
}

/** Flies a block up from below, stretched, and lets it land wobbling like a bubble. */
function bubbleUp(block: HTMLElement): gsap.core.Timeline {
  const stretch = bubbleStretch(block.offsetWidth, block.offsetHeight);
  return gsap
    .timeline({ paused: true, onComplete: () => void gsap.set(block, { clearProps: 'opacity,transform,transformOrigin' }) })
    .fromTo(
      block,
      { y: 160, opacity: 0, transformOrigin: '50% 100%' },
      { y: 0, opacity: 1, transformOrigin: '50% 100%', duration: duration.xl, ease: ease.spring },
      0,
    )
    .fromTo(
      block,
      { scaleX: 1 - stretch, scaleY: 1 + stretch },
      { scaleX: 1, scaleY: 1, duration: duration.xl, ease: 'elastic.out(1, 0.35)' },
      duration.fast,
    );
}

/** Blocks rise as they are reached, once: scrolling back up leaves them in place. */
function entrance(section: HTMLElement): void {
  gsap.registerPlugin(ScrollTrigger);
  const all = gsap.utils.selector(section);

  const ink = gsap.timeline({ paused: true }).from(all('.ink'), { yPercent: 100, duration: duration.xl, ease: ease.out });

  const blocks = all<HTMLElement>(
    '.label, h2, .lead, .chat img, .chat p, form label, form .submit, .direct p, .direct li, .fallback li, .giant',
  );
  // Blocks crossing the line in the same frame queue up behind each other.
  let queued: gsap.core.Timeline[] = [];
  const pending: gsap.core.Tween[] = [];
  const launch = () => {
    queued.forEach((rise, order) => pending.push(gsap.delayedCall(riseDelay(order), () => void rise.play())));
    queued = [];
  };
  const queue = (rise: gsap.core.Timeline) => {
    if (!queued.length) requestAnimationFrame(launch);
    queued.push(rise);
  };
  const rises = blocks.map((block) => {
    // Measured from the layout, because the block itself starts out displaced.
    const top = () => layoutTop(block, section);
    const rise = bubbleUp(block);
    ScrollTrigger.create({
      trigger: section,
      start: () => `clamp(top+=${top()} 85%)`,
      once: true,
      onEnter: () => queue(rise),
    });
    return rise;
  });

  ScrollTrigger.create({
    trigger: section,
    start: 'top 75%',
    once: true,
    onEnter: () => void ink.play(),
  });

  // Keyboard focus must never land on something still invisible.
  section.addEventListener('focusin', () => {
    pending.forEach((call) => call.kill());
    [ink, ...rises].forEach((animation) => animation.progress(1).pause());
  });
}

export function contactSection(section: HTMLElement): void {
  if (!document.documentElement.classList.contains('motion')) return;
  entrance(section);
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  nameField(section);
  dotField(section);
}
