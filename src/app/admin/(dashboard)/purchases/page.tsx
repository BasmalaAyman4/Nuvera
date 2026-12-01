import {
  requirePermission,
  getPermissions,
} from '@/features/access-control/server';
import { getPurchaseOptions } from '@/features/purchasing/queries';
import { PurchasesManager } from '@/features/purchasing/purchases-manager';
export default async function PurchasesPage() {
  const { client } = await requirePermission('purchases.view');
  const [invoices, vendors, variants, permissions] = await Promise.all([
    client
      .from('purchases')
      .select('*,purchase_lines(*)')
      .order('created_at', { ascending: false })
      .limit(500),
    client.from('vendors').select('id,name,is_active').order('name'),
    getPurchaseOptions(client),
    getPermissions(),
  ]);
  if (invoices.error || vendors.error)
    throw new Error('Unable to load purchases.');
  const names = new Map(vendors.data.map((v) => [v.id, v.name]));
  const rows = invoices.data.map((row) => ({
    ...row,
    vendor_name: names.get(row.vendor_id) ?? 'Vendor',
    lines: row.purchase_lines,
  }));
  return (
    <PurchasesManager
      rows={rows}
      vendors={vendors.data.map((v) => ({
        value: v.id,
        label: v.name,
        active: v.is_active,
      }))}
      variants={variants}
      canCreate={permissions.has('purchases.create')}
      canReceive={permissions.has('purchases.receive')}
    />
  );
}
