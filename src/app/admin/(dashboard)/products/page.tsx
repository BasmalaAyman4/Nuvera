import { getSavedProducts } from '@/features/catalog/product-queries';
import {
  requirePermission,
  getPermissions,
} from '@/features/access-control/server';
import { ProductsManager } from '@/features/catalog/components/products-manager';
import { getCatalogReferences } from '@/features/catalog/queries';
export default async function Page() {
  const { client } = await requirePermission('products.view');
  const [refs, permissions, products] = await Promise.all([
    getCatalogReferences(client),
    getPermissions(),
    getSavedProducts(client),
  ]);
  return (
    <ProductsManager
      refs={refs}
      initialProducts={products}
      canCreate={permissions.has('products.create')}
      canPublish={permissions.has('products.update')}
    />
  );
}
