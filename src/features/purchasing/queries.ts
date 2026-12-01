import 'server-only';
import type { createClient } from '@/lib/supabase/server';
export async function getPurchaseOptions(
  client: Awaited<ReturnType<typeof createClient>>,
) {
  const [products, variants, sizes] = await Promise.all([
    client.from('products').select('id,name:data->>name_en'),
    client
      .from('product_variants')
      .select('id,product_id,size_id,sku,is_active'),
    client.from('sizes').select('id,name_en'),
  ]);
  if (products.error || variants.error || sizes.error)
    throw new Error('Unable to load product variants.');
  const names = new Map(
    products.data.map((p) => [p.id, String(p.name ?? p.id)]),
  );
  const sizeNames = new Map(sizes.data.map((s) => [s.id, s.name_en]));
  return variants.data.map((v) => ({
    value: v.id,
    label: `${names.get(v.product_id) ?? v.product_id} · ${sizeNames.get(v.size_id) ?? ''} · ${v.sku}`,
    active: v.is_active,
  }));
}
