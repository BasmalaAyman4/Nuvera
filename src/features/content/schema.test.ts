import { describe, expect, it } from 'vitest';
import { contentSchema } from './schema';
const card = {
  kind: 'card',
  name_en: 'Care',
  name_ar: 'عناية',
  description_en: '',
  description_ar: '',
  cta_en: '',
  cta_ar: '',
  sort_order: 0,
  is_active: true,
  product_type_ids: ['e1f79ca1-9a4a-4632-8fe6-9b7725f23bd0'],
};
describe('collection configuration', () => {
  it('requires types for a visible collection', () => {
    expect(contentSchema.safeParse(card).success).toBe(true);
    expect(
      contentSchema.safeParse({ ...card, product_type_ids: [] }).success,
    ).toBe(false);
    expect(
      contentSchema.safeParse({
        ...card,
        is_active: false,
        product_type_ids: [],
      }).success,
    ).toBe(true);
  });
  it('rejects duplicate types and types on unrelated content', () => {
    expect(
      contentSchema.safeParse({
        ...card,
        product_type_ids: [...card.product_type_ids, ...card.product_type_ids],
      }).success,
    ).toBe(false);
    expect(contentSchema.safeParse({ ...card, kind: 'hero' }).success).toBe(
      false,
    );
  });
});
