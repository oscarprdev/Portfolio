export const profile = {
  name: 'Óscar Pérez',
  photo: 'https://pub-60ec2eb7f1634f12a490642bf138b344.r2.dev/Youtube/imagen-principal-youtube.png',
  headline: ['I build software', 'and developer tools.'],
  subline: 'Fullstack developer at TROOP, Valencia',
  bio: 'Fullstack developer at TROOP, based in Valencia, Spain. I love TypeScript, AI coding agents and developer experience. I build the tools I wish I had, and push AI to its limits, one token at a time.',
  /** Fill this in to turn on the contact form. While empty, the contact section shows the links instead. */
  email: '' as string,
  links: [
    { label: 'GitHub', href: 'https://github.com/oscarprdev' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/oscarperez8' },
  ],
  /**
   * Outline of the person in `photo`, as 0..1 coordinates, used to drop the background from the
   * ASCII portraits. It only fits this photo: set it to null (and adjust the crops) if you change it.
   */
  portraitOutline: [
    [0.19, 1], [0.23, 0.86], [0.31, 0.78], [0.42, 0.71], [0.42, 0.64], [0.397, 0.54], [0.382, 0.44],
    [0.387, 0.33], [0.4, 0.29], [0.41, 0.16], [0.455, 0.08], [0.51, 0.05], [0.575, 0.08], [0.62, 0.18],
    [0.628, 0.31], [0.637, 0.4], [0.622, 0.53], [0.6, 0.63], [0.592, 0.73], [0.7, 0.81], [0.78, 0.89],
    [0.83, 1],
  ] as [number, number][] | null,
};
