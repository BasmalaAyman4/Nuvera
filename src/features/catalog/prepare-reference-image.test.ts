import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { prepareReferenceImage } from './prepare-reference-image';
import { referenceImageMaxBytes } from './reference-image';

describe('Reference image validation and optimization', () => {
  it('rejects a disguised non-image even with an allowed MIME type', async () => {
    await expect(
      prepareReferenceImage(
        new File(['<script>alert(1)</script>'], 'image.png', {
          type: 'image/png',
        }),
      ),
    ).rejects.toThrow('could not be read');
  });
  it('rejects SVG and oversized files before decoding', async () => {
    await expect(
      prepareReferenceImage(
        new File(['<svg/>'], 'logo.svg', { type: 'image/svg+xml' }),
      ),
    ).rejects.toThrow('up to 2 MB');
    await expect(
      prepareReferenceImage(
        new File([new Uint8Array(referenceImageMaxBytes + 1)], 'large.png', {
          type: 'image/png',
        }),
      ),
    ).rejects.toThrow('up to 2 MB');
  });
  it('converts large PNGs to bounded WebP and strips metadata', async () => {
    const source = await sharp({
      create: { width: 1800, height: 900, channels: 4, background: '#5b6f57' },
    })
      .png()
      .withMetadata()
      .toBuffer();
    const result = await prepareReferenceImage(
      new File([new Uint8Array(source)], 'brand.png', { type: 'image/png' }),
    );
    const metadata = await sharp(result).metadata();
    expect(metadata.format).toBe('webp');
    expect(metadata.width).toBe(1024);
    expect(metadata.height).toBe(512);
    expect(metadata.exif).toBeUndefined();
  });
  it('rejects another decoded format despite an allowed declared type', async () => {
    const gif = await sharp({
      create: { width: 2, height: 2, channels: 3, background: '#fff' },
    })
      .gif()
      .toBuffer();
    await expect(
      prepareReferenceImage(
        new File([new Uint8Array(gif)], 'fake.png', { type: 'image/png' }),
      ),
    ).rejects.toThrow('could not be read');
  });
});
