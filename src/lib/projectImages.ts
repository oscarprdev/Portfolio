import type { ImageMetadata } from 'astro';
import { resolveProjectImage } from './images';

const modules = import.meta.glob<ImageMetadata>('../assets/projects/*.{avif,webp,png,jpg,jpeg,AVIF,WEBP,PNG,JPG,JPEG}', {
  eager: true,
  import: 'default',
});

export const projectImage = (repo: string) => resolveProjectImage(repo, modules);
