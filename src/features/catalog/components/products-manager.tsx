'use client';
import { useState, useTransition } from 'react';
import { setProductPublication } from '../product-actions';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable, type ColumnDef } from '@/components/shared/data-table';
import { ProductForm } from './products/product-form';
import { ProductDetails } from './products/product-details';
import type { CatalogReferences } from '../draft';
import type { ProductItem } from '../product-types';
export function ProductsManager({
  refs,
  initialProducts,
  canCreate = false,
  canPublish = false,
}: {
  refs: CatalogReferences;
  initialProducts: ProductItem[];
  canCreate?: boolean;
  canPublish?: boolean;
}) {
  const [products, setProducts] = useState<ProductItem[]>(initialProducts);
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ProductItem | undefined>();
  const [selected, setSelected] = useState<ProductItem | null>(null);
  const columns: ColumnDef<ProductItem>[] = [
    {
      id: 'name_en',
      header: 'Name',
      accessorKey: 'name_en',
      sortable: true,
      cell: (p) => (
        <div>
          <p className="font-semibold">{p.name_en}</p>
          <p lang="ar" dir="rtl" className="text-xs text-muted-foreground">
            {p.name_ar}
          </p>
        </div>
      ),
    },
    {
      id: 'brand_name',
      header: 'Brand',
      accessorKey: 'brand_name',
      sortable: true,
    },
    {
      id: 'category',
      header: 'Category',
      accessorKey: 'category',
      sortable: true,
    },
    {
      id: 'price_display',
      header: 'Price',
      cell: (p) => p.price_display + ' EGP',
    },
    { id: 'stock', header: 'Stock', cell: (p) => p.total_qty },
    {
      id: 'publication',
      header: 'Website',
      cell: (p) => (p.published ? 'Published' : 'Hidden'),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: (p) => (
        <div className="flex gap-2">
          {canPublish && (
            <Button
              variant="outline"
              disabled={pending}
              onClick={() => {
                setEditing(p);
                setOpen(true);
              }}
            >
              Edit
            </Button>
          )}
          <Button variant="ghost" onClick={() => setSelected(p)}>
            Details
          </Button>
          {canPublish && (
            <Button
              variant="outline"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  try {
                    const result = await setProductPublication({
                      id: p.id,
                      visible: !p.published,
                    });
                    if (result.error) {
                      toast.error(result.error);
                      return;
                    }
                    setProducts((rows) =>
                      rows.map((row) =>
                        row.id === p.id
                          ? { ...row, published: !p.published }
                          : row,
                      ),
                    );
                    toast.success(
                      p.published
                        ? 'Hidden from the website.'
                        : 'Published to the website.',
                    );
                    router.refresh();
                  } catch {
                    toast.error('Unable to update publication.');
                  }
                })
              }
            >
              {p.published ? 'Hide' : 'Publish'}
            </Button>
          )}
        </div>
      ),
    },
  ];
  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Prepare bilingual products, classifications and variants."
        action={
          canCreate ? (
            <Button
              onClick={() => {
                setEditing(undefined);
                setOpen(true);
              }}
            >
              <Plus size={16} />
              Add product
            </Button>
          ) : undefined
        }
      />

      <DataTable
        data={products}
        columns={columns}
        searchPlaceholder="Search saved products…"
        categoryFilterKey="category"
        categoryFilterOptions={[
          ...new Set(products.map((p) => p.category)),
        ].map((value) => ({ value, label: value }))}
        emptyMessage="No saved products yet."
      />
      <Modal
        open={open}
        onOpenChange={setOpen}
        title={editing ? 'Edit product' : 'Add product'}
        description="Bilingual content, classification and size variants."
        size="4xl"
      >
        {open && (
          <ProductForm
            key={editing ? String(editing.id) : 'new'}
            initialProduct={editing}
            refs={refs}
            onCancel={() => setOpen(false)}
            onSave={(product) => {
              setProducts((previous) =>
                editing
                  ? previous.map((row) =>
                      row.id === product.id ? product : row,
                    )
                  : [product, ...previous],
              );
              setOpen(false);
              router.refresh();
              toast.success('Product saved to the database.');
            }}
          />
        )}
      </Modal>
      <Modal
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
        title={selected?.name_en ?? 'Product details'}
        description="Saved product draft"
        size="3xl"
      >
        {selected && <ProductDetails key={selected.id} product={selected} />}
      </Modal>
    </div>
  );
}
