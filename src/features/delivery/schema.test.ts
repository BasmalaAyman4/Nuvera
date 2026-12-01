import { describe, it, expect } from 'vitest';
import {
  governorateSchema,
  areaSchema,
  deliverySelectionSchema,
} from './schema';
const id = '11111111-1111-4111-8111-111111111111';
describe('delivery location validation', () => {
  const governorate = {
    name_en: 'Cairo',
    name_ar: 'القاهرة',
    delivery_fee: 50,
    is_active: true,
  };
  it('accepts governorate fees including free delivery', () => {
    expect(governorateSchema.safeParse(governorate).success).toBe(true);
    expect(
      governorateSchema.safeParse({ ...governorate, delivery_fee: 0 }).success,
    ).toBe(true);
  });
  it('rejects negative or fractional piastre prices', () => {
    expect(
      governorateSchema.safeParse({ ...governorate, delivery_fee: -1 }).success,
    ).toBe(false);
    expect(
      governorateSchema.safeParse({ ...governorate, delivery_fee: 1.001 })
        .success,
    ).toBe(false);
  });
  it('requires both names', () =>
    expect(
      governorateSchema.safeParse({ ...governorate, name_ar: ' ' }).success,
    ).toBe(false));
  it('requires the parent for cities and areas', () =>
    expect(
      areaSchema.safeParse({
        name_en: 'Nasr City',
        name_ar: 'مدينة نصر',
        is_active: true,
      }).success,
    ).toBe(false));
  it('accepts an area with its parent', () =>
    expect(
      areaSchema.safeParse({
        name_en: 'Nasr City',
        name_ar: 'مدينة نصر',
        is_active: true,
        governorate_id: id,
      }).success,
    ).toBe(true));
  it('requires two valid ids for a quote', () => {
    expect(
      deliverySelectionSchema.safeParse({ governorate_id: id, area_id: '' })
        .success,
    ).toBe(false);
    expect(
      deliverySelectionSchema.safeParse({ governorate_id: id, area_id: id })
        .success,
    ).toBe(true);
  });
});
