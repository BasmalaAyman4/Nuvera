'use server';
import { z } from 'zod';
import { createPublicClient } from '@/lib/supabase/public';
import { detailSchema } from '@/features/storefront/product-detail';
import { selectionSchema } from './schema';
import type { ShoppingProduct } from './types';

const productSchema = detailSchema.pick({
  id: true,
  name_en: true,
  name_ar: true,
  cover_image_id: true,
  variants: true,
});
export async function loadShoppingProducts(
  input: unknown,
): Promise<{ products: ShoppingProduct[]; error?: string }> {
  const parsed = z.array(z.uuid()).max(24).safeParse(input);
  if (!parsed.success) return { products: [], error: 'invalid' };
  if (!parsed.data.length) return { products: [] };
  try {
    const client = createPublicClient();
    const { data, error } = await client.rpc('get_shopping_products', {
      product_ids: [...new Set(parsed.data)],
    });
    if (error) return { products: [], error: 'unavailable' };
    const products = z.array(productSchema).parse(data);
    const images = products.flatMap((p) =>
      p.variants.map(
        (v) =>
          v.images.find((i) => i.id === p.cover_image_id) ??
          v.images.find((i) => i.primary) ??
          v.images[0],
      ),
    );
    const paths = [...new Set(images.flatMap((i) => (i ? [i.path] : [])))];
    const signed = paths.length
      ? await client.storage.from('product-images').createSignedUrls(paths, 300)
      : null;
    const urls = new Map(signed?.data?.map((i) => [i.path, i.signedUrl]) ?? []);
    return {
      products: products.map((p) => ({
        id: p.id,
        name_en: p.name_en,
        name_ar: p.name_ar,
        variants: p.variants.map((v) => {
          const image =
            v.images.find((i) => i.id === p.cover_image_id) ??
            v.images.find((i) => i.primary) ??
            v.images[0];
          return {
            id: v.id,
            size_en: v.size_en,
            size_ar: v.size_ar,
            price: v.price,
            sale_price: v.sale_price,
            available_quantity: v.available_quantity,
            image: image ? (urls.get(image.path) ?? null) : null,
          };
        }),
      })),
    };
  } catch {
    return { products: [], error: 'unavailable' };
  }
}

export async function validateCartAddition(input: unknown) {
  const parsed = selectionSchema.safeParse(input);
  if (!parsed.success) return { error: 'invalid' as const };
  try {
    const { data, error } = await createPublicClient().rpc(
      'get_product_detail',
      { target: parsed.data.productId },
    );
    if (error) return { error: 'unavailable' as const };
    if (!data) return { error: 'stock' as const };
    const product = detailSchema.parse(data);
    const variant = product.variants.find(
      (v) => v.id === parsed.data.variantId,
    );
    if (!variant || variant.available_quantity < parsed.data.quantity)
      return { error: 'stock' as const };
    return { available: variant.available_quantity };
  } catch {
    return { error: 'unavailable' as const };
  }
}
