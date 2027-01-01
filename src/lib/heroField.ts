/** Makes the ASCII donut and the headline react to a mouse. Elsewhere the static markup stays. */
import { gsap } from 'gsap';
import { damp, repel } from './feel';

const RADIUS = 130;
const PUSH = 38;

interface Glyph {
  text: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  heat: number;
}

export function heroField(hero: HTMLElement): void {
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  if (!fine.matches || !document.documentElement.classList.contains('motion')) return;

  const copy = hero.querySelector<HTMLElement>('.copy')!;
  const field = copy.querySelector<HTMLElement>('.field')!;
  const pre = field.querySelector('pre')!;
  const title = copy.querySelector<HTMLElement>('h1')!;
  const visual = title.querySelector<HTMLElement>('.visual')!;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;
  field.append(canvas);

  const chars = [...title.querySelectorAll<HTMLElement>('.char')].map((element) => ({
    element,
    x: 0,
    y: 0,
    heat: 0,
  }));
  let glyphs: Glyph[] = [];
  let font = '';
  let colors = ['', ''];
  let pointer: { x: number; y: number } | undefined;
  const lean = { x: 0, y: 0 };
  let running = false;
  let visible = true;

  const measure = () => {
    const lines = pre.textContent!.split('\n');
    const columns = Math.max(...lines.map((line) => line.length));
    const width = pre.offsetWidth;
    const height = pre.offsetHeight;
    const cell = { width: width / columns, height: height / lines.length };
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const pad = PUSH;
    canvas.width = Math.round((width + pad * 2) * ratio);
    canvas.height = Math.round((height + pad * 2) * ratio);
    Object.assign(canvas.style, {
      left: `${-pad}px`,
      top: `${-pad}px`,
      width: `${width + pad * 2}px`,
      height: `${height + pad * 2}px`,
    });
    context.setTransform(ratio, 0, 0, ratio, pad * ratio, pad * ratio);
    const style = getComputedStyle(pre);
    font = `${style.fontSize} ${style.fontFamily}`;
    colors = [style.color, getComputedStyle(hero).getPropertyValue('--accent')];
    glyphs = lines.flatMap((line, row) =>
      [...line].flatMap((text, column) =>
        text === ' '
          ? []
          : [{ text, x: column * cell.width, y: (row + 0.5) * cell.height, dx: 0, dy: 0, heat: 0 }],
      ),
    );
    for (const char of chars) {
      char.x = char.element.offsetLeft + char.element.offsetWidth / 2;
      char.y = char.element.offsetTop + char.element.offsetHeight / 2;
    }
    paint();
    field.classList.add('live');
  };

  const paint = () => {
    context.clearRect(-PUSH, -PUSH, canvas.width, canvas.height);
    context.font = font;
    context.textBaseline = 'middle';
    for (const glyph of glyphs) {
      const hot = glyph.heat > 0.15;
      context.fillStyle = colors[hot ? 1 : 0]!;
      context.globalAlpha = 0.6 + 0.4 * glyph.heat;
      context.fillText(glyph.text, glyph.x + glyph.dx, glyph.y + glyph.dy);
    }
  };

  const tick = (_time: number, delta: number) => {
    const dt = delta / 1000;
    // Every read first, then every write.
    const box = canvas.getBoundingClientRect();
    const head = title.getBoundingClientRect();
    const frame = copy.getBoundingClientRect();
    let moving = false;
    const ease = (from: number, to: number) => {
      const next = damp(from, to, 11, dt);
      if (Math.abs(to - next) < 0.01) return to;
      moving = true;
      return next;
    };

    for (const glyph of glyphs) {
      const to = pointer
        ? repel(glyph.x, glyph.y, pointer.x - box.left - PUSH, pointer.y - box.top - PUSH, RADIUS, PUSH)
        : { dx: 0, dy: 0, heat: 0 };
      glyph.dx = ease(glyph.dx, to.dx);
      glyph.dy = ease(glyph.dy, to.dy);
      glyph.heat = ease(glyph.heat, to.heat);
    }
    for (const char of chars) {
      const heat = pointer
        ? repel(char.x, char.y, pointer.x - head.left, pointer.y - head.top, RADIUS, 1).heat
        : 0;
      const next = ease(char.heat, heat);
      if (next === char.heat) continue;
      char.heat = next;
      // A small hop only: the line has to stay readable.
      char.element.style.transform = next ? `translate3d(0, ${(-0.14 * next).toFixed(3)}em, 0)` : '';
      char.element.style.setProperty('--heat', next.toFixed(3));
    }
    lean.x = ease(lean.x, pointer ? (pointer.x - frame.left) / frame.width - 0.5 : 0);
    lean.y = ease(lean.y, pointer ? (pointer.y - frame.top) / frame.height - 0.5 : 0);
    field.style.transform = `translate3d(${(-36 * lean.x).toFixed(2)}px, ${(-28 * lean.y).toFixed(2)}px, 0)`;
    visual.style.transform = `translate3d(${(10 * lean.x).toFixed(2)}px, ${(8 * lean.y).toFixed(2)}px, 0)`;
    paint();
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

  const curtain = document.querySelector<HTMLElement>('.curtain')!;
  copy.addEventListener(
    'pointermove',
    (event) => {
      // The curtain lets the pointer through, so ignore it where the curtain is what shows.
      pointer = event.clientY < curtain.getBoundingClientRect().top ? { x: event.clientX, y: event.clientY } : undefined;
      start();
    },
    { passive: true },
  );
  copy.addEventListener('pointerleave', () => {
    pointer = undefined;
    start();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    if (!visible) stop();
  }).observe(copy);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  new ResizeObserver(() => measure()).observe(pre);
  void document.fonts.ready.then(measure);
}
