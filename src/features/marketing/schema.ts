import { z } from 'zod';

export const discountItemSchema = z.object({
  id: z.string().uuid().optional(),
  target_id: z.string().uuid('Invalid target selection'),
  target_name: z.string().trim().min(1, 'Target name is required'),
  percent: z.coerce
    .number()
    .positive('Discount must be greater than 0%')
    .max(100, 'Discount cannot exceed 100%')
    .multipleOf(0.01, 'Maximum 2 decimal places'),
});

export const saveDiscountsPayloadSchema = z
  .object({
    type: z.enum(['brand', 'product', 'product_type']),
    starts_at: z.string().min(1, 'Start date is required'),
    ends_at: z.string().min(1, 'End date is required'),
    is_active: z.boolean().default(true),
    items: z
      .array(discountItemSchema)
      .min(1, 'Please add at least one item to discount'),
  })
  .refine(
    (data) => {
      const start = Date.parse(data.starts_at);
      const end = Date.parse(data.ends_at);
      return !isNaN(start) && !isNaN(end) && end > start;
    },
    {
      message: 'End date must be after start date.',
      path: ['ends_at'],
    },
  );
