import { describe, it, expect } from 'vitest';
import { discountItemSchema, saveDiscountsPayloadSchema } from './schema';

describe('marketing discount schemas', () => {
  const targetId = '11111111-1111-4111-8111-111111111111';
  const validDates = {
    starts_at: '2026-11-18T10:00:00.000Z',
    ends_at: '2026-12-18T10:00:00.000Z',
  };

  it('validates a correct discount item', () => {
    const item = {
      target_id: targetId,
      target_name: 'Argento',
      percent: 5,
    };
    const res = discountItemSchema.safeParse(item);
    expect(res.success).toBe(true);
  });

  it('rejects invalid percent', () => {
    const item = {
      target_id: targetId,
      target_name: 'Argento',
      percent: 105,
    };
    expect(discountItemSchema.safeParse(item).success).toBe(false);

    const negative = {
      ...item,
      percent: -5,
    };
    expect(discountItemSchema.safeParse(negative).success).toBe(false);
  });

  it('validates batch discount payload for brand', () => {
    const payload = {
      type: 'brand',
      ...validDates,
      is_active: true,
      items: [
        {
          target_id: targetId,
          target_name: 'Argento',
          percent: 5,
        },
      ],
    };
    const res = saveDiscountsPayloadSchema.safeParse(payload);
    expect(res.success).toBe(true);
  });

  it('validates batch discount payload for product_type', () => {
    const payload = {
      type: 'product_type',
      ...validDates,
      is_active: true,
      items: [
        {
          target_id: targetId,
          target_name: 'Hair Care',
          percent: 10,
        },
      ],
    };
    const res = saveDiscountsPayloadSchema.safeParse(payload);
    expect(res.success).toBe(true);
  });

  it('rejects empty items list', () => {
    const payload = {
      type: 'brand',
      ...validDates,
      is_active: true,
      items: [],
    };
    expect(saveDiscountsPayloadSchema.safeParse(payload).success).toBe(false);
  });

  it('rejects inverted dates', () => {
    const payload = {
      type: 'brand',
      starts_at: validDates.ends_at,
      ends_at: validDates.starts_at,
      is_active: true,
      items: [
        {
          target_id: targetId,
          target_name: 'Argento',
          percent: 5,
        },
      ],
    };
    expect(saveDiscountsPayloadSchema.safeParse(payload).success).toBe(false);
  });
});
