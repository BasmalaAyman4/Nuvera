import 'server-only';
import { createPublicClient } from '@/lib/supabase/public';

export async function getStoreProducts(
  typeIds: string[],
  page: number,
  productIds?: string[],
) {
  const client = createPublicClient();
  let query = client
    .from('storefront_products')
    .select(
      'id,name_en,name_ar,price,image_path,product_type_id,brands(name_en,name_ar),product_types(name_en,name_ar)',
      {
        count: 'exact',
      },
    );
  if (typeIds.length) query = query.in('product_type_id', typeIds);
  if (productIds) query = query.in('id', productIds);
  const { data, error, count } = await query
    .order('published_at', { ascending: false })
    .order('id')
    .range((page - 1) * 24, page * 24 - 1);
  if (error)
    throw new Error('Unable to load the product collection. Please try again.');
  const paths = [
    ...new Set(data.flatMap((row) => (row.image_path ? [row.image_path] : []))),
  ];
  const [signed, prices] = await Promise.all([
    paths.length
      ? client.storage.from('product-images').createSignedUrls(paths, 300)
      : null,
    data.length
      ? client.rpc('get_storefront_prices', {
          product_ids: data.map((row) => row.id),
        })
      : null,
  ]);
  if (prices?.error)
    throw new Error('Unable to load current prices. Please try again.');
  const priceMap = new Map(
    prices?.data?.map((row) => [row.product_id, row]) ?? [],
  );
  const images = new Map(
    signed?.data?.map((row) => [row.path, row.signedUrl]) ?? [],
  );
  return {
    count: count ?? 0,
    products: data.flatMap((row) => {
      const price = priceMap.get(row.id);
      // Publication may change between queries; never show a stale quote.
      if (!price) return [];
      return [
        {
          ...row,
          originalPrice: price.original_price,
          salePrice: price.sale_price,
          discountPercent: price.discount_percent,
          imageUrl: row.image_path ? images.get(row.image_path) : undefined,
        },
      ];
    }),
  };
}
