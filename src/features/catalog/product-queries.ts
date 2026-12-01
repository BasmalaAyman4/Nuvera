import 'server-only';
import type { createClient } from '@/lib/supabase/server';
import { persistedProductSchema } from './persistence-schema';
import type { ProductItem } from './product-types';
export async function getSavedProducts(
  client: Awaited<ReturnType<typeof createClient>>,
): Promise<ProductItem[]> {
  const { data, error } = await client
    .from('products')
    .select('id,data,created_at,revision')
    .order('created_at', { ascending: false })
    .limit(500);
  if (error) throw new Error('Unable to load saved products.');
  const publicRows = await client.from('storefront_products').select('id');
  if (publicRows.error) throw new Error('Unable to load publication status.');
  const published = new Set(publicRows.data.map((row) => row.id));
  const quantities = await client.rpc('get_stock_quantities');
  if (quantities.error) throw new Error('Unable to load stock quantities.');
  const stock = new Map(
    quantities.data.map((row) => [row.variant_id, row.on_hand]),
  );
  return Promise.all(
    data.map(async (row) => {
      const product = persistedProductSchema.parse(row.data);
      const variants = await Promise.all(
        product.variants.map(async (variant) => ({
          ...variant,
          stock: stock.get(variant.id) ?? 0,
          images: await Promise.all(
            variant.images.map(async (image) => {
              const signed = await client.storage
                .from('product-images')
                .createSignedUrl(image.url, 3600);
              return {
                ...image,
                storagePath: image.url,
                url: signed.data?.signedUrl ?? '',
              };
            }),
          ),
        })),
      );
      return {
        ...product,
        id: row.id,
        revision: row.revision,
        published: published.has(row.id),
        created_at: row.created_at,
        variants,
        total_qty: variants.reduce((total, v) => total + v.stock, 0),
      };
    }),
  );
}
