import { z } from 'zod';
export const sectionSchema = z
  .object({
    id: z.uuid().optional(),
    revision: z.coerce.number().int().positive().default(1),
    name_en: z.string().trim().min(1).max(100),
    name_ar: z.string().trim().min(1).max(100),
    source: z.enum(['new_arrivals', 'deals', 'featured', 'best_selling']),
    product_ids: z.array(z.uuid()).max(12).default([]),
    item_limit: z.coerce.number().int().min(1).max(12),
    sort_order: z.coerce.number().int().min(0).max(1000),
    is_active: z.boolean(),
  })
  .superRefine((value, ctx) => {
    if (
      (value.source === 'featured' &&
        value.is_active &&
        !value.product_ids.length) ||
      new Set(value.product_ids).size !== value.product_ids.length
    )
      ctx.addIssue({
        code: 'custom',
        path: ['product_ids'],
        message: 'Choose unique products for an active featured section.',
      });
  });
