export interface Project {
  /** GitHub repository name under `owner`. */
  repo: string;
  name: string;
  description: string;
  /** Production deployment. The "updated" version links here. Falls back to the repo. */
  deployment?: string;
}

export const owner = 'oscarprdev';

export const projects: Project[] = [
  {
    repo: 'tiny-coder',
    name: 'Tiny Coder',
    description: 'A tiny agentic coding desktop app for macOS.',
  },
  {
    repo: 'tiny-bucket',
    name: 'Tiny Bucket',
    description: 'A clean web UI to upload, organize and view files in an R2 bucket.',
    deployment: 'https://tiny-bucket.vercel.app',
  },
  {
    repo: 'tiny-pdf',
    name: 'Tiny PDF',
    description: 'Upload, read, convert and split PDFs on a tiny platform.',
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
    deployment: 'https://simple-gym.vercel.app',
  },
  {
    repo: 'pi-roast-mode',
    name: 'Pi Roast Mode',
    description: 'Read-only roast mode for Pi: evidence-grounded critique before any code changes.',
    deployment: 'https://www.npmjs.com/package/@oprdev/pi-roast-mode',
  },
];
