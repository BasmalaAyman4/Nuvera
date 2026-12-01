'use client';
import { saveProduct, uploadProductImage } from '../../product-actions';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { StepIndicator } from '@/components/shared/step-indicator';
import {
  emptyProductDraft,
  buildProductDraft,
  productToDraft,
  referencesForEdit,
  type CatalogReferences,
} from '../../draft';
import type { ProductItem } from '../../product-types';
import { ProductClassification } from './product-classification';
import { ProductContent } from './product-content';
import { VariantEditor } from './variant-editor';
import { SearchableSelect } from '@/components/forms/searchable-select';
export function ProductForm({
  refs,
  onSave,
  onCancel,
  initialProduct,
}: {
  refs: CatalogReferences;
  onSave: (product: ProductItem) => void;
  onCancel: () => void;
  initialProduct?: ProductItem;
}) {
  const [draft, setDraft] = useState(() =>
    initialProduct ? productToDraft(initialProduct) : emptyProductDraft(),
  );
  const [cover, setCover] = useState(initialProduct?.cover_image_id ?? '');
  const editingRefs = referencesForEdit(refs, initialProduct);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const productId = useRef<string | null>(
    initialProduct ? String(initialProduct.id) : null,
  );
  const mutationId = useRef<string | null>(null);
  const uploaded = useRef(new Map<string, string>());
  async function persist() {
    if (saving) return;
    setSaving(true);
    try {
      const product = buildProductDraft(draft, editingRefs);
      product.cover_image_id = cover || undefined;
      productId.current ??= crypto.randomUUID();
      product.id = productId.current;
      if (initialProduct) product.created_at = initialProduct.created_at;
      const variants = [];
      for (const variant of product.variants) {
        const images = [];
        for (const image of variant.images) {
          let path = image.storagePath ?? uploaded.current.get(image.id);
          if (!path) {
            const blob = await (await fetch(image.url)).blob();
            const media = new FormData();
            media.set(
              'image',
              new File([blob], image.name, { type: blob.type }),
            );
            const result = await uploadProductImage(
              image.id,
              media,
              initialProduct ? 'edit' : 'create',
            );
            if (result.error || !result.path)
              throw new Error(result.error ?? 'Image upload failed.');
            path = result.path;
            uploaded.current.set(image.id, path);
          }
          images.push({ ...image, url: path });
        }
        variants.push({ ...variant, stock: 0, images });
      }
      mutationId.current ??= crypto.randomUUID();
      const result = await saveProduct(
        { ...product, total_qty: 0, variants },
        initialProduct
          ? {
              revision: initialProduct.revision ?? 1,
              mutationId: mutationId.current,
            }
          : undefined,
      );
      if (result.error) throw new Error(result.error);
      onSave({
        ...product,
        published: result.published,
        revision: result.revision ?? 1,
        variants: product.variants.map((v) => ({
          ...v,
          images: v.images.map((image) => ({
            ...image,
            storagePath: image.storagePath ?? uploaded.current.get(image.id),
          })),
        })),
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not save product.',
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="space-y-6">
      <StepIndicator
        currentStep={step}
        steps={[
          'Basic & classification',
          'Descriptions & usage',
          'Sizes & images',
        ]}
      />
      <p role="status" className="text-sm text-muted-foreground">
        Step {step + 1} of 3
      </p>
      {step === 0 && (
        <ProductClassification
          value={draft}
          onChange={setDraft}
          refs={editingRefs}
        />
      )}{' '}
      {step === 1 && (
        <ProductContent
          value={draft.content}
          onChange={(content) => setDraft({ ...draft, content })}
        />
      )}{' '}
      {step === 2 && (
        <>
          <VariantEditor
            variants={draft.variants}
            onChange={(variants) => setDraft({ ...draft, variants })}
            sizes={editingRefs.sizes}
            lockedVariantIds={initialProduct?.variants.map((v) => v.id)}
          />
          <SearchableSelect
            label="Storefront cover image"
            placeholder="Automatic: primary image of the first active variant"
            value={cover}
            onChange={setCover}
            options={[
              { value: '', label: 'Automatic primary image' },
              ...draft.variants
                .filter((v) => v.active)
                .flatMap((v) =>
                  v.images.map((image) => ({
                    value: image.id,
                    label: `${v.sizeName} · ${image.name}`,
                  })),
                ),
            ]}
          />
        </>
      )}
      <div className="flex justify-end gap-3 border-t border-border pt-5">
        <Button variant="outline" disabled={saving} onClick={onCancel}>
          Cancel
        </Button>
        {step > 0 && (
          <Button
            variant="outline"
            disabled={saving}
            onClick={() => setStep(step - 1)}
          >
            Back
          </Button>
        )}
        {step < 2 ? (
          <Button onClick={() => setStep(step + 1)}>Next</Button>
        ) : (
          <Button disabled={saving} onClick={persist}>
            {saving ? 'Saving product…' : 'Save product'}
          </Button>
        )}
      </div>
    </div>
  );
}
