'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Percent, Edit2, CheckCircle2, XCircle } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { DataTable, type ColumnDef } from '@/components/shared/data-table';
import { DiscountModal } from './discount-modal';
import { toggleDiscountActiveAction } from './actions';
import type { DiscountRow, DiscountType } from './types';
import type { Option } from '@/components/forms/searchable-select';
import { cn } from '@/lib/utils';

interface DiscountsManagerProps {
  rows: DiscountRow[];
  brands: Option[];
  products: Option[];
  productTypes: Option[];
  canManage: boolean;
}

export function DiscountsManager({
  rows,
  brands,
  products,
  productTypes,
  canManage,
}: DiscountsManagerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<DiscountRow | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleOpenAdd = () => {
    setEditingRow(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (row: DiscountRow) => {
    setEditingRow(row);
    setModalOpen(true);
  };

  const handleToggleActive = (id: string, current: boolean) => {
    startTransition(async () => {
      await toggleDiscountActiveAction(id, !current);
      router.refresh();
    });
  };

  const formatDate = (isoStr: string) => {
    if (!isoStr) return '—';
    const d = new Date(isoStr);
    return isNaN(d.getTime()) ? isoStr : d.toLocaleDateString('en-GB');
  };

  const getTypeBadge = (type: DiscountType) => {
    switch (type) {
      case 'brand':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-cream text-foreground border border-peach/50">
            Brand
          </span>
        );
      case 'product':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-muted text-foreground border border-border">
            Product
          </span>
        );
      case 'product_type':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-blush/40 text-foreground border border-blush/70">
            Product Type
          </span>
        );
    }
  };

  const columns: ColumnDef<DiscountRow>[] = [
    {
      id: 'target_type',
      header: 'Type',
      cell: (row) => getTypeBadge(row.target_type),
      sortable: true,
    },
    {
      id: 'target_name',
      header: 'Target Item',
      accessorKey: 'target_name',
      sortable: true,
    },
    {
      id: 'percent',
      header: 'Discount',
      accessorKey: 'percent',
      sortable: true,
      align: 'center',
      cell: (row) => (
        <span className="inline-flex items-center gap-1 font-semibold text-primary bg-primary/10 px-2.5 py-1 rounded-full text-xs border border-primary/20">
          <Percent size={12} strokeWidth={2.5} />
          {row.percent}%
        </span>
      ),
    },
    {
      id: 'starts_at',
      header: 'Starts At',
      cell: (row) => formatDate(row.starts_at),
      sortable: true,
    },
    {
      id: 'ends_at',
      header: 'Ends At',
      cell: (row) => formatDate(row.ends_at),
      sortable: true,
    },
    {
      id: 'is_active',
      header: 'Status',
      align: 'center',
      cell: (row) => (
        <Button
          variant="unstyled"
          type="button"
          disabled={isPending || !canManage}
          onClick={() => handleToggleActive(row.id, row.is_active)}
          className={cn(
            'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors',
            row.is_active
              ? 'bg-primary/15 text-primary hover:bg-primary/25 border border-primary/30'
              : 'bg-muted text-muted-foreground hover:bg-muted/80 border border-border',
            !canManage && 'cursor-default',
          )}
          title={canManage ? 'Click to toggle status' : undefined}
        >
          {row.is_active ? (
            <>
              <CheckCircle2 size={13} />
              Active
            </>
          ) : (
            <>
              <XCircle size={13} />
              Inactive
            </>
          )}
        </Button>
      ),
    },
    ...(canManage
      ? [
          {
            id: 'actions',
            header: 'Actions',
            align: 'right' as const,
            cell: (row: DiscountRow) => (
              <Button
                variant="ghost"
                type="button"
                onClick={() => handleOpenEdit(row)}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                title="Edit discount"
              >
                <Edit2 size={15} />
              </Button>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Discounts"
        description="Configure percentage discounts for brands, products, or product types. Highest applicable discount wins; discounts do not stack."
        action={
          canManage ? (
            <Button
              onClick={handleOpenAdd}
              className="bg-primary hover:bg-primary/90 text-primary-foreground flex items-center gap-2"
            >
              <Plus size={16} />
              <span>Add discount</span>
            </Button>
          ) : undefined
        }
      />

      <DataTable<DiscountRow>
        data={rows}
        columns={columns}
        searchPlaceholder="Search discounts by name or %…"
        searchFilter={(item, query) => {
          const q = query.toLowerCase();
          return (
            item.target_name.toLowerCase().includes(q) ||
            String(item.percent).includes(q)
          );
        }}
        categoryFilterKey="target_type"
        categoryFilterPlaceholder="All discount types"
        categoryFilterOptions={[
          { label: 'Brands', value: 'brand' },
          { label: 'Products', value: 'product' },
          { label: 'Product Types', value: 'product_type' },
        ]}
      />

      <DiscountModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        initialRow={editingRow}
        brands={brands}
        products={products}
        productTypes={productTypes}
        onSuccess={() => {
          router.refresh();
        }}
      />
    </div>
  );
}
