import { z } from 'zod';
const names = {
  id: z.uuid().optional(),
  name_en: z.string().trim().min(1).max(120),
  name_ar: z.string().trim().min(1).max(120),
  is_active: z.boolean(),
};
export const governorateSchema = z.object({
  ...names,
  delivery_fee: z.coerce.number().finite().min(0).max(1000000).multipleOf(0.01),
});
export const areaSchema = z.object({ ...names, governorate_id: z.uuid() });
export const deliverySelectionSchema = z.object({
  governorate_id: z.uuid(),
  area_id: z.uuid(),
});
