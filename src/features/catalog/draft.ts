import type { Reference } from './reference';
import type { ProductItem, ProductVariantItem } from './product-types';
import {
  validateClassification,
  validateVariants,
  type Classification,
} from './schema';
export type CatalogReferences = {
  brands: Reference[];
  types: Reference[];
  details: Reference[];
  hair: Reference[];
  skin: Reference[];
  sizes: Reference[];
};
export const contentFields = [
  { key: 'description', label: 'Description' },
  { key: 'ingredients', label: 'Ingredients' },
  { key: 'how_to_use', label: 'How to use' },
] as const;
export type ContentKey =
  `${(typeof contentFields)[number]['key']}_${'en' | 'ar'}`;
export type ProductDraftValues = Classification & {
  name_en: string;
  name_ar: string;
  content: Record<ContentKey, string>;
  variants: ProductVariantItem[];
};
export function emptyProductDraft(): ProductDraftValues {
  return {
    name_en: '',
    name_ar: '',
    brandId: '',
    productTypeId: '',
    detailId: '',
    suitability: 'none',
    hairIds: [],
    skinIds: [],
    content: {
      description_en: '',
      description_ar: '',
      ingredients_en: '',
      ingredients_ar: '',
      how_to_use_en: '',
      how_to_use_ar: '',
    },
    variants: [],
  };
}
export function productToDraft(product: ProductItem): ProductDraftValues {
  return {
    name_en: product.name_en,
    name_ar: product.name_ar,
    brandId: product.brand_id,
    productTypeId: product.product_type_id,
    detailId: product.product_type_detail_id ?? '',
    suitability: product.suitability,
    hairIds: [...(product.hair_type_ids ?? [])],
    skinIds: [...(product.skin_type_ids ?? [])],
    content: {
      description_en: product.description_en,
      description_ar: product.description_ar,
      ingredients_en: product.ingredients_en,
      ingredients_ar: product.ingredients_ar,
      how_to_use_en: product.how_to_use_en,
      how_to_use_ar: product.how_to_use_ar,
    },
    variants: product.variants.map((v) => ({
      ...v,
      images: v.images.map((i) => ({ ...i })),
    })),
  };
}

export function referencesForEdit(
  refs: CatalogReferences,
  product?: ProductItem,
): CatalogReferences {
  if (!product) return refs;
  const selected: Record<keyof CatalogReferences, string[]> = {
    brands: [product.brand_id],
    types: [product.product_type_id],
    details: [product.product_type_detail_id ?? ''],
    hair: product.hair_type_ids ?? [],
    skin: product.skin_type_ids ?? [],
    sizes: product.variants.map((v) => v.sizeId),
  };
  return Object.fromEntries(
    Object.entries(refs).map(([key, rows]) => [
      key,
      rows.map((row) =>
        !row.is_active &&
        selected[key as keyof CatalogReferences].includes(row.id)
          ? { ...row, is_active: true, name_en: `${row.name_en} (inactive)` }
          : row,
      ),
    ]),
  ) as CatalogReferences;
}
export function referenceOptions(rows: Reference[]) {
  return rows
    .filter((r) => r.is_active)
    .map((r) => ({ value: r.id, label: r.name_en }));
}
export function validateProductDraft(
  draft: ProductDraftValues,
  refs: CatalogReferences,
) {
  if (!draft.name_en.trim() || !draft.name_ar.trim())
    return 'Enter product names in both languages.';
  if (draft.name_en.length > 200 || draft.name_ar.length > 200)
    return 'Product names must be at most 200 characters.';
  return (
    validateClassification(draft, refs) ||
    validateVariants(draft.variants) ||
    (draft.variants.some(
      (v) => !refs.sizes.some((s) => s.id === v.sizeId && s.is_active),
    )
      ? 'Choose active sizes.'
      : null)
  );
}
export function buildProductDraft(
  draft: ProductDraftValues,
  refs: CatalogReferences,
): ProductItem {
  const error = validateProductDraft(draft, refs);
  if (error) throw new Error(error);
  const prices = draft.variants.map((v) => v.price);
  const min = Math.min(...prices),
    max = Math.max(...prices);
  return {
    id: crypto.randomUUID(),
    name_en: draft.name_en.trim(),
    name_ar: draft.name_ar.trim(),
    brand_id: draft.brandId,
    brand_name: refs.brands.find((r) => r.id === draft.brandId)!.name_en,
    product_type_id: draft.productTypeId,
    category: refs.types.find((r) => r.id === draft.productTypeId)!.name_en,
    product_type_detail_id: draft.detailId,
    product_type_detail_name: refs.details.find((r) => r.id === draft.detailId)!
      .name_en,
    suitability: draft.suitability,
    hair_type_ids: draft.hairIds,
    skin_type_ids: draft.skinIds,
    ...draft.content,
    price_display:
      min === max ? min.toFixed(2) : `${min.toFixed(2)} – ${max.toFixed(2)}`,
    total_qty: draft.variants.reduce((sum, v) => sum + v.stock, 0),
    variants: draft.variants,
    created_at: new Date().toISOString(),
  };
}
