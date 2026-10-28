import {
  requirePermission,
  getPermissions,
} from '@/features/access-control/server';
import { ProductsManager } from '@/features/catalog/components/products-manager';

export default async function Page() {
  const { client } = await requirePermission('products.view');
  const permissions = await getPermissions();

  const tables = [
    'brands',
    'product_types',
    'product_type_details',
    'hair_types',
    'skin_types',
    'sizes',
  ] as const;

  const result = await Promise.all(
    tables.map((t) =>
      client
        .from(t)
        .select('*')
        .eq('is_active', true)
        .order('name_en')
        .limit(1000),
    ),
  );

  if (result.some((r) => r.error))
    throw new Error('Unable to load classification options.');

  return (
    <ProductsManager
      refs={{
        brands: result[0].data ?? [],
        types: result[1].data ?? [],
        details: result[2].data ?? [],
        hair: result[3].data ?? [],
        skin: result[4].data ?? [],
        sizes: result[5].data ?? [],
      }}
      canCreate={permissions.has('products.create')}
    />
  );
}
