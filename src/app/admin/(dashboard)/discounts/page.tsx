import {
  requirePermission,
  getPermissions,
} from '@/features/access-control/server';
import { DiscountsManager } from '@/features/marketing/discounts-manager';
import type { DiscountRow } from '@/features/marketing/types';

export default async function DiscountsPage() {
  const { client } = await requirePermission('discounts.manage');
  const permissions = await getPermissions();

  const [discountsRes, brandsRes, productsRes, typesRes] = await Promise.all([
    client
      .from('discounts')
      .select('*')
      .order('starts_at', { ascending: false }),
    client
      .from('brands')
      .select('id, name_en')
      .eq('is_active', true)
      .order('name_en'),
    client.from('products').select('id, name:data->>name_en'),
    client
      .from('product_types')
      .select('id, name_en')
      .eq('is_active', true)
      .order('name_en'),
  ]);

  if (
    discountsRes.error ||
    brandsRes.error ||
    productsRes.error ||
    typesRes.error
  ) {
    const errorDetails = [
      discountsRes.error &&
        `discounts: ${discountsRes.error.message} (${discountsRes.error.code})`,
      brandsRes.error &&
        `brands: ${brandsRes.error.message} (${brandsRes.error.code})`,
      productsRes.error &&
        `products: ${productsRes.error.message} (${productsRes.error.code})`,
      typesRes.error &&
        `product_types: ${typesRes.error.message} (${typesRes.error.code})`,
    ]
      .filter(Boolean)
      .join('; ');
    console.error('Failed to load discounts data:', errorDetails);
    throw new Error(`Unable to load discounts data: ${errorDetails}`);
  }

  const brandMap = new Map(brandsRes.data.map((b) => [b.id, b.name_en]));
  const typeMap = new Map(typesRes.data.map((t) => [t.id, t.name_en]));
  const productMap = new Map(
    productsRes.data.map((p) => [
      p.id,
      p.name ? String(p.name) : `Product ${p.id.slice(0, 8)}`,
    ]),
  );

  const rawDiscounts = discountsRes.data as Array<Record<string, unknown>>;
  const rows: DiscountRow[] = rawDiscounts.map((d) => {
    let target_type: DiscountRow['target_type'] = 'brand';
    let target_name = 'Unknown';

    const productId = (d.product_id as string | null) ?? null;
    const productTypeId = (d.product_type_id as string | null) ?? null;
    const brandId = (d.brand_id as string | null) ?? null;

    if (productId) {
      target_type = 'product';
      target_name = productMap.get(productId) ?? 'Product';
    } else if (productTypeId) {
      target_type = 'product_type';
      target_name = typeMap.get(productTypeId) ?? 'Product Type';
    } else if (brandId) {
      target_type = 'brand';
      target_name = brandMap.get(brandId) ?? 'Brand';
    }

    return {
      id: String(d.id),
      name: String(d.name ?? ''),
      brand_id: brandId,
      product_id: productId,
      product_type_id: productTypeId,
      percent: Number(d.percent),
      starts_at: String(d.starts_at),
      ends_at: String(d.ends_at),
      is_active: Boolean(d.is_active),
      target_type,
      target_name,
    };
  });

  const brands = brandsRes.data.map((b) => ({
    value: b.id,
    label: b.name_en,
  }));

  const products = productsRes.data.map((p) => ({
    value: p.id,
    label: p.name ? String(p.name) : `Product ${p.id.slice(0, 8)}`,
  }));

  const productTypes = typesRes.data.map((t) => ({
    value: t.id,
    label: t.name_en,
  }));

  return (
    <DiscountsManager
      rows={rows}
      brands={brands}
      products={products}
      productTypes={productTypes}
      canManage={permissions.has('discounts.manage')}
    />
  );
}
