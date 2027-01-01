export type HeaderTheme = 'clear' | 'solid' | 'contact';

/** Which look the fixed header needs, from where the intro ends and the contact section starts. */
export function headerTheme(headerHeight: number, introBottom: number, contactTop: number): HeaderTheme {
  if (contactTop <= headerHeight / 2) return 'contact';
  return introBottom > headerHeight ? 'clear' : 'solid';
}
