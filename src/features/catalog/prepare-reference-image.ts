import sharp from 'sharp';
import { referenceImageMaxBytes, referenceImageTypes } from './reference-image';

/** Decode and re-encode untrusted uploads; never trust the extension alone. */
export async function prepareReferenceImage(file: File) {
  if (
    !referenceImageTypes.includes(file.type) ||
    file.size === 0 ||
    file.size > referenceImageMaxBytes
  ) {
    throw new Error('Choose a JPEG, PNG or WebP image up to 2 MB.');
  }
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), {
      limitInputPixels: 16_000_000,
      failOn: 'warning',
    });
    const metadata = await image.metadata();
    if (
      !['jpeg', 'png', 'webp'].includes(metadata.format ?? '') ||
      (metadata.pages ?? 1) > 1
    ) {
      throw new Error('Unsupported image.');
    }
    return await image
      .rotate()
      .resize(1024, 1024, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer();
  } catch {
    throw new Error(
      'This image could not be read. Choose a valid, non-animated JPEG, PNG or WebP image (maximum 16 megapixels).',
    );
  }
}
