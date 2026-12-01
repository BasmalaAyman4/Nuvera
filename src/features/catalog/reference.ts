import { z } from 'zod';
export const referenceModules = {
  brands: 'Brands',
  product_types: 'Product types',
  product_type_details: 'Type details',
  sizes: 'Sizes',
  hair_types: 'Hair types',
  skin_types: 'Skin types',
} as const;
export type ReferenceModule = keyof typeof referenceModules;
export const referenceModuleSchema = z.enum([
  'brands',
  'product_types',
  'product_type_details',
  'sizes',
  'hair_types',
  'skin_types',
]);
export const referenceSchema = z.object({
  name_en: z.string().trim().min(1).max(120),
  name_ar: z.string().trim().min(1).max(120),
  product_type_id: z.uuid().optional(),
});
export type Reference = {
  id: string;
  name_en: string;
  name_ar: string;
  is_active: boolean;
  product_type_id?: string;
  image_path?: string | null;
};
