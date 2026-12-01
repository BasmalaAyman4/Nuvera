import { requirePermission } from '@/features/access-control/server';
import { PageHeader } from '@/components/shared/page-header';
import { InventoryTable } from '@/features/purchasing/inventory-table';
import { getPurchaseOptions } from '@/features/purchasing/queries';
export default async function InventoryPage() {
  const { client } = await requirePermission('inventory.view');
  const [balances, options] = await Promise.all([
    client.from('inventory_balances').select('*'),
    getPurchaseOptions(client),
  ]);
  if (balances.error) throw new Error('Unable to load inventory.');
  const map = new Map(balances.data.map((b) => [b.variant_id, b]));
  return (
    <>
      <PageHeader
        title="Inventory"
        description="One stock balance per variant. Receiving purchases updates quantities and weighted-average cost. No warehouse selection."
      />
      <InventoryTable
        rows={options.map((o) => ({
          id: o.value,
          name: o.label,
          on_hand: map.get(o.value)?.on_hand ?? 0,
          reserved: map.get(o.value)?.reserved ?? 0,
          average_cost: map.get(o.value)?.average_cost ?? 0,
        }))}
      />
    </>
  );
}
