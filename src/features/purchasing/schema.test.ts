import { describe, it, expect } from 'vitest';
import {
  purchaseSchema,
  discountSchema,
  shippingSchema,
  pointSchema,
  vendorSchema,
} from './schema';
const id = '11111111-1111-4111-8111-111111111111';
const purchase = {
  id,
  revision: 0,
  vendor_id: id,
  invoice_number: 'V-1',
  invoice_date: '2026-11-18',
  notes: '',
  lines: [{ variant_id: id, quantity: 2, unit_cost: 10 }],
};
const dates = {
  starts_at: '2026-11-18T00:00:00Z',
  ends_at: '2026-11-19T00:00:00Z',
};
describe('purchase validation', () => {
  it('accepts an invoice without a warehouse', () =>
    expect(purchaseSchema.safeParse(purchase).success).toBe(true));
  it('rejects duplicate variants', () =>
    expect(
      purchaseSchema.safeParse({
        ...purchase,
        lines: [...purchase.lines, ...purchase.lines],
      }).success,
    ).toBe(false));
  it('rejects fractional quantities', () =>
    expect(
      purchaseSchema.safeParse({
        ...purchase,
        lines: [{ ...purchase.lines[0], quantity: 1.5 }],
      }).success,
    ).toBe(false));
  it('rejects negative costs', () =>
    expect(
      purchaseSchema.safeParse({
        ...purchase,
        lines: [{ ...purchase.lines[0], unit_cost: -1 }],
      }).success,
    ).toBe(false));
  it('rejects sub-piastre costs', () =>
    expect(
      purchaseSchema.safeParse({
        ...purchase,
        lines: [{ ...purchase.lines[0], unit_cost: 1.001 }],
      }).success,
    ).toBe(false));
});
describe('promotion and loyalty boundaries', () => {
  const discount = {
    name: 'Sale',
    brand_id: id,
    product_id: null,
    percent: 10,
    ...dates,
    is_active: false,
  };
  it('accepts a brand discount', () =>
    expect(discountSchema.safeParse(discount).success).toBe(true));
  it('accepts a product_type discount', () =>
    expect(
      discountSchema.safeParse({
        ...discount,
        brand_id: null,
        product_type_id: id,
      }).success,
    ).toBe(true));
  it('accepts a discount without a name', () => {
    const rest = { ...discount };
    delete (rest as { name?: string }).name;
    expect(discountSchema.safeParse(rest).success).toBe(true);
  });
  it('rejects ambiguous discount scope', () =>
    expect(
      discountSchema.safeParse({ ...discount, product_id: id }).success,
    ).toBe(false));
  it('rejects multiple targets including product_type', () =>
    expect(
      discountSchema.safeParse({ ...discount, product_type_id: id }).success,
    ).toBe(false));
  it('rejects inverted dates', () =>
    expect(
      discountSchema.safeParse({ ...discount, ends_at: dates.starts_at })
        .success,
    ).toBe(false));
  it('rejects more than 100 percent', () =>
    expect(
      discountSchema.safeParse({ ...discount, percent: 101 }).success,
    ).toBe(false));
  it('accepts free shipping', () =>
    expect(
      shippingSchema.safeParse({
        name: 'Free',
        minimum_subtotal: 500,
        discount_amount: 0,
        free_shipping: true,
        ...dates,
        is_active: true,
      }).success,
    ).toBe(true));
  it('rejects zero benefit for nonfree shipping', () =>
    expect(
      shippingSchema.safeParse({
        name: 'Offer',
        minimum_subtotal: 500,
        discount_amount: 0,
        free_shipping: false,
        ...dates,
        is_active: true,
      }).success,
    ).toBe(false));
  it('requires valid point options and disabled earning', () => {
    const points = {
      conversion_value: 0.1,
      expiration_days: 365,
      max_deductible_value: 100,
      profile_points: 50,
      points_per_egp: 1,
      is_active: false,
    };
    expect(pointSchema.safeParse(points).success).toBe(true);
    expect(pointSchema.safeParse({ ...points, is_active: true }).success).toBe(
      false,
    );
    expect(
      pointSchema.safeParse({ ...points, expiration_days: 0 }).success,
    ).toBe(false);
  });
  it('requires a vendor name', () =>
    expect(
      vendorSchema.safeParse({
        name: ' ',
        phone: '',
        email: '',
        address: '',
        is_active: true,
      }).success,
    ).toBe(false));
});
