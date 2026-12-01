'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { StatusBadge } from '@/components/ui/status-badge';
import { FormField } from '@/components/forms/form-field';
import { ImagePicker } from '@/components/forms/image-picker';
import { SearchableSelect } from '@/components/forms/searchable-select';
import { DataTable, type ColumnDef } from '@/components/shared/data-table';
import type { ProductVariantItem } from '../../product-types';
import type { Reference } from '../../reference';
import { referenceOptions } from '../../draft';
import { validateVariants, variantSchema } from '../../schema';
export function VariantEditor({
  variants,
  onChange,
  sizes,
  lockedVariantIds = [],
}: {
  variants: ProductVariantItem[];
  onChange: (variants: ProductVariantItem[]) => void;
  sizes: Reference[];
  lockedVariantIds?: string[];
}) {
  const [editing, setEditing] = useState<ProductVariantItem | null>(null);
  const columns: ColumnDef<ProductVariantItem>[] = [
    { id: 'sizeName', header: 'Size', accessorKey: 'sizeName' },
    { id: 'sku', header: 'SKU', accessorKey: 'sku' },
    { id: 'price', header: 'Price', cell: (v) => `${v.price.toFixed(2)} EGP` },
    { id: 'stock', header: 'Stock', cell: (v) => v.stock },
    { id: 'images', header: 'Images', cell: (v) => v.images.length },
    {
      id: 'active',
      header: 'Status',
      cell: (v) => <StatusBadge active={v.active} />,
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: (v) => (
        <Button
          variant="ghost"
          onClick={() => setEditing({ ...v, images: [...v.images] })}
        >
          Edit
        </Button>
      ),
    },
  ];
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Sizes & images</h2>
        <Button
          variant="outline"
          onClick={() =>
            setEditing({
              id: crypto.randomUUID(),
              sizeId: '',
              sizeName: '',
              sku: `GL-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
              price: 0,
              stock: 0,
              images: [],
              active: true,
            })
          }
        >
          Add variant
        </Button>
      </div>
      <DataTable
        data={variants}
        columns={columns}
        searchPlaceholder="Search variants…"
      />
      <p className="text-xs text-muted-foreground">
        Stock is managed by purchases and inventory movements. Editing product details never changes stock. Existing sizes keep their identity; add a new variant and deactivate the old one to replace a size.
      </p>
      <Drawer
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        title="Variant details"
        description="Manage this size, pricing and images."
      >
        {editing && (
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = variantSchema.safeParse(editing);
              if (!parsed.success) {
                toast.error(parsed.error.issues[0].message);
                return;
              }
              const size = sizes.find(
                (s) => s.id === editing.sizeId && s.is_active,
              );
              if (!size) {
                toast.error('Choose an active size.');
                return;
              }
              const next = variants.some((v) => v.id === editing.id)
                ? variants.map((v) =>
                    v.id === editing.id
                      ? { ...editing, ...parsed.data, sizeName: size.name_en }
                      : v,
                  )
                : [
                    ...variants,
                    { ...editing, ...parsed.data, sizeName: size.name_en },
                  ];
              const error = validateVariants(next);
              if (error) {
                toast.error(error);
                return;
              }
              onChange(next);
              setEditing(null);
            }}
          >
            <SearchableSelect
              label="Size"
              disabled={lockedVariantIds.includes(editing.id)}
              required
              options={referenceOptions(sizes)}
              value={editing.sizeId}
              onChange={(sizeId) => setEditing({ ...editing, sizeId })}
            />
            <FormField
              label="SKU (product code)"
              required
              hint="Generated automatically. Keep this code, or enter your own unique code, e.g. EVA-50ML."
            >
              {(props) => (
                <Input
                  {...props}
                  value={editing.sku}
                  onChange={(e) =>
                    setEditing({ ...editing, sku: e.target.value })
                  }
                  required
                  maxLength={80}
                />
              )}
            </FormField>
            <FormField label="Selling price (EGP)" required>
              {(props) => (
                <Input
                  {...props}
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={editing.price || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, price: Number(e.target.value) })
                  }
                  required
                />
              )}
            </FormField>
            <FormField label="Compare-at price (optional)">
              {(props) => (
                <Input
                  {...props}
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={editing.compareAt ?? ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      compareAt: e.target.value
                        ? Number(e.target.value)
                        : undefined,
                    })
                  }
                />
              )}
            </FormField>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={editing.active}
                onChange={(e) =>
                  setEditing({ ...editing, active: e.target.checked })
                }
              />
              Active
            </label>
            <ImagePicker
              images={editing.images}
              onChange={(images) => setEditing({ ...editing, images })}
            />
            <Button type="submit">Add / update variant</Button>
          </form>
        )}
      </Drawer>
    </div>
  );
}
