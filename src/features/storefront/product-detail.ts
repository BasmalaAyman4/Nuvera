import 'server-only';
import { cache } from 'react';
import { z } from 'zod';
import { createPublicClient } from '@/lib/supabase/public';
import { sanitizeProductContent } from '@/features/catalog/sanitize-content';

export const detailSchema = z.object({
  id: z.uuid(),
  name_en: z.string(),
  name_ar: z.string(),
  brand_en: z.string(),
  brand_ar: z.string(),
  type_en: z.string(),
  type_ar: z.string(),
  cover_image_id: z.string().nullable(),
  description_en: z.string().nullish(),
  description_ar: z.string().nullish(),
  ingredients_en: z.string().nullish(),
  ingredients_ar: z.string().nullish(),
  how_to_use_en: z.string().nullish(),
  how_to_use_ar: z.string().nullish(),
  variants: z.array(
    z.object({
      id: z.uuid(),
      size_en: z.string(),
      size_ar: z.string(),
      price: z.number(),
      sale_price: z.number(),
      discount_percent: z.number(),
      available: z.boolean(),
      available_quantity: z.number().int().nonnegative(),
      images: z.array(
        z.object({ id: z.string(), path: z.string(), primary: z.boolean() }),
      ),
    }),
  ),
});

export const getProductDetail = cache(async (id: string) => {
  if (!z.uuid().safeParse(id).success) return null;
  const client = createPublicClient();
  const { data, error } = await client.rpc('get_product_detail', {
    target: id,
  });
  if (error) throw new Error('Unable to load product details.');
  if (!data) return null;
  const product = detailSchema.parse(data);
  const paths = [
    ...new Set(product.variants.flatMap((v) => v.images.map((i) => i.path))),
  ];
  const signed = paths.length
    ? await client.storage.from('product-images').createSignedUrls(paths, 300)
    : null;
  const urls = new Map(signed?.data?.map((i) => [i.path, i.signedUrl]) ?? []);
  return {
    ...product,
    description_en: sanitizeProductContent(product.description_en ?? ''),
    description_ar: sanitizeProductContent(product.description_ar ?? ''),
    ingredients_en: sanitizeProductContent(product.ingredients_en ?? ''),
    ingredients_ar: sanitizeProductContent(product.ingredients_ar ?? ''),
    how_to_use_en: sanitizeProductContent(product.how_to_use_en ?? ''),
    how_to_use_ar: sanitizeProductContent(product.how_to_use_ar ?? ''),
    variants: product.variants.map((v) => ({
      ...v,
      images: v.images
        .flatMap((i) =>
          urls.get(i.path)
            ? [{ id: i.id, url: urls.get(i.path)!, primary: i.primary }]
            : [],
        )
        .sort(
          (a, b) =>
            Number(b.id === product.cover_image_id) -
              Number(a.id === product.cover_image_id) ||
            Number(b.primary) - Number(a.primary),
        ),
    })),
  };
});
