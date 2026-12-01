export const referenceImageBucket = 'catalog-reference-images';
export const referenceImageMaxBytes = 2 * 1024 * 1024;
export const referenceImageTypes = ['image/jpeg', 'image/png', 'image/webp'];

export function supportsReferenceImage(
  module: string,
): module is 'brands' | 'product_types' {
  return module === 'brands' || module === 'product_types';
}

export function referenceImageUrl(path?: string | null) {
  if (!path) return undefined;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return undefined;
  return `${base}/storage/v1/object/public/${referenceImageBucket}/${path.split('/').map(encodeURIComponent).join('/')}`;
}
