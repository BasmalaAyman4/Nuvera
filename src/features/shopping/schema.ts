import { z } from 'zod';
export const selectionSchema = z.object({
  productId: z.uuid(),
  variantId: z.uuid(),
  quantity: z.number().int().min(1).max(99),
});
export const selectionsSchema = z
  .array(selectionSchema)
  .max(24)
  .refine(
    (rows) => new Set(rows.map((row) => row.variantId)).size === rows.length,
  );
