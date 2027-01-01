/** The one set of timings. global.css declares the same values, and a test keeps them equal. */
export const duration = { fast: 0.18, base: 0.36, slow: 0.6, xl: 0.9 } as const;

export const bezier = {
  out: [0.16, 1, 0.3, 1],
  in: [0.55, 0, 1, 0.45],
  'in-out': [0.65, 0, 0.35, 1],
  spring: [0.34, 1.56, 0.64, 1],
} as const;

/** The closest GSAP eases to the curves above. */
export const ease = { out: 'expo.out', in: 'power3.in', inOut: 'power3.inOut', spring: 'back.out(1.8)' } as const;
