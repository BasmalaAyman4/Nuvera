import { describe, expect, it } from 'vitest';
import { sectionSchema } from './section-schema';
const row = {
  name_en: 'Picks',
  name_ar: 'اختياراتنا',
  source: 'featured',
  is_active: true,
  item_limit: 4,
  sort_order: 0,
  product_ids: [],
};
describe('homepage product sections', () => {
  it('requires selections only for active curated sections', () => {
    expect(sectionSchema.safeParse(row).success).toBe(false);
    expect(sectionSchema.safeParse({ ...row, is_active: false }).success).toBe(
      true,
    );
    expect(sectionSchema.safeParse({ ...row, source: 'deals' }).success).toBe(
      true,
    );
  });
  it('bounds counts and validates sources', () => {
    expect(
      sectionSchema.safeParse({
        ...row,
        source: 'new_arrivals',
        item_limit: 13,
      }).success,
    ).toBe(false);
    expect(sectionSchema.safeParse({ ...row, source: 'random' }).success).toBe(
      false,
    );
  });
});
