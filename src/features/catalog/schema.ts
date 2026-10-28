import { z } from 'zod';
import type { Reference } from './reference';
export const variantSchema = z
  .object({
    id: z.string().min(1),
    sizeId: z.string().min(1, 'Select a size.'),
    sku: z
      .string()
      .trim()
      .min(1)
      .max(80)
      .regex(/^[A-Za-z0-9_-]+$/),
    price: z.number().positive().multipleOf(0.01),
    compareAt: z.number().positive().multipleOf(0.01).optional(),
    active: z.boolean(),
  })
  .refine((v) => v.compareAt === undefined || v.compareAt > v.price, {
    message: 'Compare-at price must exceed selling price.',
    path: ['compareAt'],
  });
export type Variant = z.infer<typeof variantSchema>;
export type Classification = {
  brandId: string;
  productTypeId: string;
  detailId: string;
  suitability: 'none' | 'hair' | 'skin';
  hairIds: string[];
  skinIds: string[];
};
export function changeType(
  value: Classification,
  productTypeId: string,
): Classification {
  return { ...value, productTypeId, detailId: '' };
}
export function changeSuitability(
  value: Classification,
  suitability: Classification['suitability'],
): Classification {
  return { ...value, suitability, hairIds: [], skinIds: [] };
}
export function validateClassification(
  value: Classification,
  refs: {
    brands: Reference[];
    types: Reference[];
    details: Reference[];
    hair: Reference[];
    skin: Reference[];
  },
) {
  const active = (items: Reference[], id: string) =>
    items.some((item) => item.id === id && item.is_active);
  if (
    !active(refs.brands, value.brandId) ||
    !active(refs.types, value.productTypeId)
  )
    return 'Choose an active brand and product type.';
  if (
    !refs.details.some(
      (d) =>
        d.id === value.detailId &&
        d.product_type_id === value.productTypeId &&
        d.is_active,
    )
  )
    return 'Choose a detail belonging to the selected product type.';
  if (
    value.suitability === 'none' &&
    (value.hairIds.length || value.skinIds.length)
  )
    return 'None cannot contain hair or skin selections.';
  if (
    value.suitability === 'hair' &&
    (value.skinIds.length ||
      !value.hairIds.length ||
      value.hairIds.some((id) => !active(refs.hair, id)))
  )
    return 'Choose active hair types only.';
  if (
    value.suitability === 'skin' &&
    (value.hairIds.length ||
      !value.skinIds.length ||
      value.skinIds.some((id) => !active(refs.skin, id)))
  )
    return 'Choose active skin types only.';
  return null;
}
export function validateVariants(variants: Variant[]) {
  if (!variants.length) return 'Add at least one variant.';
  if (variants.some((v) => !variantSchema.safeParse(v).success))
    return 'Check variant prices and SKUs.';
  if (new Set(variants.map((v) => v.sizeId)).size !== variants.length)
    return 'Each size can appear only once.';
  if (
    new Set(variants.map((v) => v.sku.toLowerCase())).size !== variants.length
  )
    return 'SKUs must be unique.';
  return null;
}
