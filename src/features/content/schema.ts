import { z } from 'zod';

export const contentSchema = z
  .object({
    id: z.uuid().optional(),
    revision: z.number().int().min(1).default(1),
    kind: z.enum(['hero', 'card', 'collection_heading', 'brands_heading']),
    name_en: z.string().trim().min(1).max(140),
    name_ar: z.string().trim().min(1).max(140),
    description_en: z.string().trim().max(600),
    description_ar: z.string().trim().max(600),
    cta_en: z.string().trim().max(80),
    cta_ar: z.string().trim().max(80),
    sort_order: z.number().int().min(0).max(1000),
    is_active: z.boolean(),
    /** UUIDs of product types linked to this collection card. Empty for non-card rows. */
    product_type_ids: z.array(z.uuid()).max(100).default([]),
  })
  .superRefine((value, context) => {
    if (
      new Set(value.product_type_ids).size !== value.product_type_ids.length ||
      (value.kind !== 'card' && value.product_type_ids.length > 0) ||
      (value.kind === 'card' &&
        value.is_active &&
        value.product_type_ids.length === 0)
    ) {
      context.addIssue({
        code: 'custom',
        path: ['product_type_ids'],
        message:
          'Visible collections need unique product types; other content must not have types.',
      });
    }
  });

export type ContentInput = z.infer<typeof contentSchema>;

export type HomeContent = ContentInput & {
  id: string;
  image_path: string | null;
};
