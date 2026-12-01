import { z } from 'zod';
import { variantSchema } from './schema';
const image = z.object({
  id: z.uuid(),
  url: z.string().max(500),
  name: z.string().max(200),
  isPrimary: z.boolean().optional(),
});
export const persistedProductSchema = z.object({
  id: z.uuid(),
  cover_image_id: z.uuid().optional(),
  name_en: z.string().trim().min(1).max(200),
  name_ar: z.string().trim().min(1).max(200),
  brand_id: z.uuid(),
  brand_name: z.string(),
  product_type_id: z.uuid(),
  category: z.string(),
  product_type_detail_id: z.uuid(),
  product_type_detail_name: z.string(),
  suitability: z.enum(['none', 'hair', 'skin']),
  hair_type_ids: z.array(z.uuid()).max(100).default([]),
  skin_type_ids: z.array(z.uuid()).max(100).default([]),
  description_en: z.string().max(50000),
  description_ar: z.string().max(50000),
  ingredients_en: z.string().max(50000),
  ingredients_ar: z.string().max(50000),
  how_to_use_en: z.string().max(50000),
  how_to_use_ar: z.string().max(50000),
  price_display: z.string(),
  total_qty: z.literal(0),
  created_at: z.string().optional(),
  variants: z
    .array(
      variantSchema.safeExtend({
        id: z.uuid(),
        sizeId: z.uuid(),
        sizeName: z.string(),
        stock: z.literal(0),
        images: z.array(image).max(10),
      }),
    )
    .min(1)
    .max(50),
});
