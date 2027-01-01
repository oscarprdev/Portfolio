/** Past this many ms since navigation the visitor has waited enough, so no preloader. */
export const INTRO_DEADLINE = 3500;

interface Load {
  motion: boolean;
  hash: string;
  scrollY: number;
  elapsed: number;
}

/** The preloader only belongs on a prompt load at the top of the page. */
export function shouldPlayIntro({ motion, hash, scrollY, elapsed }: Load): boolean {
  return motion && (hash === '' || hash === '#top') && scrollY <= 0 && elapsed <= INTRO_DEADLINE;
}

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Transform, around the centre, that lays one box over another. */
export function flight(from: Box, to: Box): { x: number; y: number; scale: number } {
  return {
    x: to.left + to.width / 2 - (from.left + from.width / 2),
    y: to.top + to.height / 2 - (from.top + from.height / 2),
    scale: from.width > 0 ? to.width / from.width : 1,
  };
}
