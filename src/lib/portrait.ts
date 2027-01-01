import sharp from 'sharp';
import { profile } from '../data/profile';
import { insidePolygon, toAscii } from './ascii';
import { fetchOrWarn } from './fetch';

/** A region of the photo, as 0..1 coordinates. */
export interface Crop {
  left: number;
  top: number;
  width: number;
  height: number;
}

let photo: Promise<Buffer | null> | undefined;

function loadPhoto() {
  photo ??= fetchOrWarn(profile.photo, async (res) => Buffer.from(await res.arrayBuffer()), {
    label: 'the profile photo',
  });
  return photo;
}

function warnUnreadable(error: unknown) {
  console.warn(`[build] Could not process the profile photo: ${error instanceof Error ? error.message : String(error)}`);
  return null;
}

async function cropPhoto(crop: Crop) {
  const source = await loadPhoto();
  if (!source) return null;
  const { width = 0, height = 0 } = await sharp(source).metadata();
  return sharp(source).extract({
    left: Math.round(crop.left * width),
    top: Math.round(crop.top * height),
    width: Math.round(crop.width * width),
    height: Math.round(crop.height * height),
  });
}

/** ASCII rendering of a crop, generated at build time. Null when the photo cannot be read. */
export async function asciiPortrait(crop: Crop, columns: number, rows: number): Promise<string | null> {
  try {
    const image = await cropPhoto(crop);
    if (!image) return null;
    const pixels = await image.resize(columns, rows, { fit: 'fill' }).grayscale().raw().toBuffer();
    const outline = profile.portraitOutline;
    return toAscii(pixels, columns, rows, {
      ramp: '.:;+*?%S#@',
      background: '.',
      normalize: true,
      mask: outline
        ? (x, y) => insidePolygon(crop.left + x * crop.width, crop.top + y * crop.height, outline)
        : undefined,
    });
  } catch (error) {
    return warnUnreadable(error);
  }
}

/** Small square face crop, inlined as a data URI. Null when the photo cannot be read. */
export async function avatar(crop: Crop, size: number): Promise<string | null> {
  try {
    const image = await cropPhoto(crop);
    if (!image) return null;
    const data = await image.resize(size, size, { fit: 'cover' }).webp({ quality: 80 }).toBuffer();
    return `data:image/webp;base64,${data.toString('base64')}`;
  } catch (error) {
    return warnUnreadable(error);
  }
}
