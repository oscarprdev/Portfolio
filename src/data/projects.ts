export interface Project {
  /** GitHub repository name under `owner`. */
  repo: string;
  name: string;
  description: string;
  /** Product URL. The project row and the "updated" version link here. The row falls back to the repo. */
  deployment?: string;
  /** Stays on top of the list, in the order declared here. The rest sort by last update. */
  pinned?: boolean;
}

export const owner = 'oscarprdev';

export const projects: Project[] = [
  {
    repo: 'miuracode-landing',
    name: 'Miuracode',
    description: 'A small macOS app to work with coding agents using the subscription you already have.',
    deployment: 'https://miuracode.com',
    pinned: true,
  },
  {
    repo: 'tiny-pdf',
    name: 'Tiny PDF',
    description: 'Upload, read, convert and split PDFs on a tiny platform.',
    deployment: 'https://tiny-pdf-production.up.railway.app',
    pinned: true,
  },
  {
    repo: 'tiny-bucket',
    name: 'Tiny Bucket',
    description: 'A clean web UI to upload, organize and view files in an R2 bucket.',
    deployment: 'https://tiny-bucket.vercel.app',
  },
  {
    repo: 'compress-it',
    name: 'Compress It',
    description: 'Local-first file compressor. Files stay in your browser.',
    deployment: 'https://compress-it-production.up.railway.app',
  },
  {
    repo: 'my-skills-directory',
    name: 'Skills Directory',
    description: 'Browse, tag and install Claude agent skills.',
    deployment: 'https://my-skills-directory.vercel.app',
  },
  {
    repo: 'simple-gym',
    name: 'Simple Gym',
    description: 'Plan and log gym sessions with progressive overload tracking.',
    deployment: 'https://simple-gym-alpha.vercel.app',
  },
  {
    repo: 'pi-roast-mode',
    name: 'Pi Roast Mode',
    description: 'Read-only roast mode for Pi: evidence-grounded critique before any code changes.',
    deployment: 'https://www.npmjs.com/package/@oprdev/pi-roast-mode',
  },
];
