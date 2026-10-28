'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil } from 'lucide-react';
import {
  SearchableSelect,
  MultiSelect,
} from '@/components/forms/searchable-select';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Reference } from '../reference';
import {
  changeType,
  changeSuitability,
  validateClassification,
  validateVariants,
  variantSchema,
  type Classification,
  type Variant,
} from '../schema';
type References = {
  brands: Reference[];
  types: Reference[];
  details: Reference[];
  hair: Reference[];
  skin: Reference[];
  sizes: Reference[];
};
export function ProductDraft({ refs }: { refs: References }) {
  const [classification, setClassification] = useState<Classification>({
    brandId: '',
    productTypeId: '',
    detailId: '',
    suitability: 'none',
    hairIds: [],
    skinIds: [],
  });
  const [variants, setVariants] = useState<Variant[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Variant>();
  const [size, setSize] = useState('');
  const options = (rows: Reference[]) =>
    rows
      .filter((r) => r.is_active)
      .map((r) => ({ value: r.id, label: r.name_en }));
  function edit(variant?: Variant) {
    setEditing(variant);
    setSize(variant?.sizeId ?? '');
    setOpen(true);
  }
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
        Product workspace preview. Drafts stay on this page only. Database
        persistence, images and inventory will be connected in the catalog
        phase.
      </div>
      <section className="rounded-2xl border border-border bg-white p-6">
        <h2 className="mb-6 text-lg font-semibold">Classification</h2>
        <div className="grid gap-5 md:grid-cols-3">
          <SearchableSelect
            label="Brand"
            options={options(refs.brands)}
            value={classification.brandId}
            onChange={(brandId) =>
              setClassification({ ...classification, brandId })
            }
          />
          <SearchableSelect
            label="Product type"
            options={options(refs.types)}
            value={classification.productTypeId}
            onChange={(id) => setClassification(changeType(classification, id))}
          />
          <SearchableSelect
            label="Type details"
            disabled={!classification.productTypeId}
            options={options(
              refs.details.filter(
                (d) => d.product_type_id === classification.productTypeId,
              ),
            )}
            value={classification.detailId}
            onChange={(detailId) =>
              setClassification({ ...classification, detailId })
            }
          />
        </div>
        <fieldset className="my-6">
          <legend className="mb-3 text-sm font-medium">Suitable for</legend>
          <div className="flex flex-wrap gap-5">
            {(['none', 'hair', 'skin'] as const).map((value) => (
              <label
                key={value}
                className="flex items-center gap-2 text-sm capitalize"
              >
                <input
                  type="radio"
                  name="suitability"
                  checked={classification.suitability === value}
                  onChange={() =>
                    setClassification(changeSuitability(classification, value))
                  }
                />
                {value === 'none' ? 'None' : `${value} types`}
              </label>
            ))}
          </div>
        </fieldset>
        {classification.suitability === 'hair' && (
          <MultiSelect
            label="Hair types"
            values={classification.hairIds}
            onChange={(hairIds) =>
              setClassification({ ...classification, hairIds })
            }
            options={options(refs.hair)}
          />
        )}{' '}
        {classification.suitability === 'skin' && (
          <MultiSelect
            label="Skin types"
            values={classification.skinIds}
            onChange={(skinIds) =>
              setClassification({ ...classification, skinIds })
            }
            options={options(refs.skin)}
          />
        )}
      </section>
      <section className="rounded-2xl border border-border bg-white p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Variants</h2>
          <Button variant="outline" onClick={() => edit()}>
            <Plus size={16} />
            Add variant
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Draft product variants</caption>
            <thead className="text-xs text-muted-foreground">
              <tr>
                {['Size', 'SKU', 'Selling price', 'Stock', 'Status', ''].map(
                  (h, i) => (
                    <th key={i} className="pb-4 pe-4">
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {variants.map((v) => (
                <tr key={v.id} className="border-t border-border">
                  <td className="py-4 pe-4">
                    {refs.sizes.find((s) => s.id === v.sizeId)?.name_en}
                  </td>
                  <td>{v.sku}</td>
                  <td>{v.price.toFixed(2)} EGP</td>
                  <td className="text-muted-foreground">—</td>
                  <td>{v.active ? 'Active' : 'Inactive'}</td>
                  <td>
                    <Button
                      variant="ghost"
                      onClick={() => edit(v)}
                      aria-label={`Edit ${v.sku}`}
                    >
                      <Pencil size={16} />
                    </Button>
                  </td>
                </tr>
              ))}
              {!variants.length && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-muted-foreground"
                  >
                    Add a size to create your first variant.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Stock is read-only and will come from posted inventory movements.
          Purchase costs are managed separately.
        </p>
      </section>
      <Button
        onClick={() => {
          const error =
            validateClassification(classification, refs) ||
            validateVariants(variants);
          if (error) toast.error(error);
          else
            toast.success('Draft checks passed. Nothing has been saved yet.');
        }}
      >
        Validate draft
      </Button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title={editing ? 'Edit variant' : 'Add variant'}
        description="Set a size, SKU and selling price for this draft."
        size="md"
      >
        <form
          key={editing?.id ?? 'new'}
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const parsed = variantSchema.safeParse({
              id: editing?.id ?? crypto.randomUUID(),
              sizeId: size,
              sku: form.get('sku'),
              price: Number(form.get('price')),
              compareAt: form.get('compareAt')
                ? Number(form.get('compareAt'))
                : undefined,
              active: form.get('active') === 'on',
            });
            if (!parsed.success) {
              toast.error(parsed.error.issues[0].message);
              return;
            }
            const next = [
              ...variants.filter((v) => v.id !== editing?.id),
              parsed.data,
            ];
            const error = validateVariants(next);
            if (error) {
              toast.error(error);
              return;
            }
            setVariants(next);
            setOpen(false);
          }}
        >
          <SearchableSelect
            label="Size"
            options={options(refs.sizes)}
            value={size}
            onChange={setSize}
          />
          <label className="block space-y-2 text-sm">
            SKU
            <Input
              name="sku"
              defaultValue={editing?.sku}
              required
              maxLength={80}
            />
          </label>
          <label className="block space-y-2 text-sm">
            Selling price (EGP)
            <Input
              name="price"
              type="number"
              min="0.01"
              step="0.01"
              defaultValue={editing?.price}
              required
            />
          </label>
          <label className="block space-y-2 text-sm">
            Compare-at price (optional)
            <Input
              name="compareAt"
              type="number"
              min="0.01"
              step="0.01"
              defaultValue={editing?.compareAt}
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              name="active"
              type="checkbox"
              defaultChecked={editing?.active ?? true}
            />
            Active
          </label>
          <Button type="submit">Apply to draft</Button>
        </form>
      </Modal>
    </div>
  );
}
