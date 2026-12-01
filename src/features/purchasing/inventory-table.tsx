'use client';
import { DataTable } from '@/components/shared/data-table';
export function InventoryTable({
  rows,
}: {
  rows: {
    id: string;
    name: string;
    on_hand: number;
    reserved: number;
    average_cost: number;
  }[];
}) {
  return (
    <DataTable
      data={rows}
      searchPlaceholder="Search inventory…"
      columns={[
        { id: 'name', header: 'Product / size / SKU', accessorKey: 'name' },
        { id: 'on_hand', header: 'On hand', accessorKey: 'on_hand' },
        { id: 'reserved', header: 'Reserved', accessorKey: 'reserved' },
        {
          id: 'available',
          header: 'Available',
          cell: (r) => r.on_hand - r.reserved,
        },
        {
          id: 'average_cost',
          header: 'Average cost (EGP)',
          cell: (r) => r.average_cost.toFixed(4),
        },
        {
          id: 'value',
          header: 'Stock value (EGP)',
          cell: (r) => (r.on_hand * r.average_cost).toFixed(2),
        },
      ]}
    />
  );
}
