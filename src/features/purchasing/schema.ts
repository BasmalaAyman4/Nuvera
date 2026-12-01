import { z } from 'zod';
const money = z.coerce.number().finite().min(0).max(100000000).multipleOf(0.01);
const id = z.uuid().optional();
const name = z.string().trim().min(1).max(160);
const active = z.boolean();
const dates = {
  starts_at: z.iso.datetime({ offset: true }),
  ends_at: z.iso.datetime({ offset: true }),
};
export const vendorSchema = z.object({
  id,
  name,
  phone: z.string().trim().max(40),
  email: z.union([z.email(), z.literal('')]),
  address: z.string().trim().max(500),
  is_active: active,
});
export const discountSchema = z
  .object({
    id,
    name: z.string().trim().max(160).optional(),
    brand_id: z.uuid().nullable().optional(),
    product_id: z.uuid().nullable().optional(),
    product_type_id: z.uuid().nullable().optional(),
    percent: z.coerce.number().positive().max(100).multipleOf(0.01),
    ...dates,
    is_active: active,
  })
  .refine(
    (v) =>
      [v.brand_id, v.product_id, v.product_type_id].filter(
        (target) => target !== null && target !== undefined && target !== '',
      ).length === 1,
    'Choose exactly one target: a brand, a product, or a product type.',
  )
  .refine(
    (v) => Date.parse(v.ends_at) > Date.parse(v.starts_at),
    'End must be after start.',
  );
export const shippingSchema = z
  .object({
    id,
    name,
    minimum_subtotal: money,
    discount_amount: money,
    free_shipping: z.boolean(),
    ...dates,
    is_active: active,
  })
  .refine(
    (v) => v.free_shipping || v.discount_amount > 0,
    'Enter a discount or choose free shipping.',
  )
  .refine(
    (v) => Date.parse(v.ends_at) > Date.parse(v.starts_at),
    'End must be after start.',
  );
export const pointSchema = z.object({
  id,
  conversion_value: z.coerce
    .number()
    .positive()
    .max(1000000)
    .multipleOf(0.0001),
  expiration_days: z.coerce.number().int().min(1).max(3650),
  max_deductible_value: money.refine((v) => v > 0),
  profile_points: z.coerce.number().int().min(0).max(1000000),
  points_per_egp: z.coerce.number().min(0).max(1000000).multipleOf(0.0001),
  is_active: z.literal(false),
});
export const purchaseSchema = z
  .object({
    id: z.uuid(),
    revision: z.number().int().min(0),
    vendor_id: z.uuid(),
    invoice_number: z.string().trim().min(1).max(100),
    invoice_date: z.iso.date(),
    notes: z.string().max(1000),
    lines: z
      .array(
        z.object({
          variant_id: z.uuid(),
          quantity: z.coerce.number().int().min(1).max(1000000),
          unit_cost: money,
        }),
      )
      .min(1)
      .max(100),
  })
  .refine(
    (v) => new Set(v.lines.map((l) => l.variant_id)).size === v.lines.length,
    'Each variant can appear only once.',
  );
