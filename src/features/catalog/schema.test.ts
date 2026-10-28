import { describe, it, expect } from 'vitest';
import {
  changeType,
  changeSuitability,
  validateClassification,
  validateVariants,
  variantSchema,
  type Classification,
  type Variant,
} from './schema';
const item = (id: string) => ({
  id,
  name_en: id,
  name_ar: id,
  is_active: true,
});
const refs = {
  brands: [item('brand')],
  types: [item('type'), item('other')],
  details: [{ ...item('detail'), product_type_id: 'type' }],
  hair: [item('curly')],
  skin: [item('dry')],
};
const value: Classification = {
  brandId: 'brand',
  productTypeId: 'type',
  detailId: 'detail',
  suitability: 'none',
  hairIds: [],
  skinIds: [],
};
const variant: Variant = {
  id: 'one',
  sizeId: '250',
  sku: 'GOL-250',
  price: 350,
  active: true,
};
describe('Classification integrity', () => {
  it('accepts valid parent and child', () =>
    expect(validateClassification(value, refs)).toBeNull());
  it('rejects detail from another parent', () =>
    expect(
      validateClassification({ ...value, productTypeId: 'other' }, refs),
    ).toContain('belonging'));
  it('clears a detail when parent changes', () =>
    expect(changeType(value, 'other').detailId).toBe(''));
  it('clears incompatible suitability selections', () =>
    expect(
      changeSuitability(
        { ...value, suitability: 'hair', hairIds: ['curly'] },
        'skin',
      ),
    ).toMatchObject({ hairIds: [], skinIds: [] }));
  it('rejects selections for none', () =>
    expect(
      validateClassification({ ...value, hairIds: ['curly'] }, refs),
    ).toContain('None'));
  it('rejects missing hair selections', () =>
    expect(
      validateClassification({ ...value, suitability: 'hair' }, refs),
    ).toContain('hair'));
  it('rejects inactive hair choices', () =>
    expect(
      validateClassification(
        { ...value, suitability: 'hair', hairIds: ['curly'] },
        { ...refs, hair: [{ ...item('curly'), is_active: false }] },
      ),
    ).toContain('hair'));
  it('rejects mixed hair and skin choices', () =>
    expect(
      validateClassification(
        { ...value, suitability: 'skin', skinIds: ['dry'], hairIds: ['curly'] },
        refs,
      ),
    ).toContain('skin'));
  it('accepts multiple suitable types', () =>
    expect(
      validateClassification(
        { ...value, suitability: 'hair', hairIds: ['curly', 'wavy'] },
        { ...refs, hair: [item('curly'), item('wavy')] },
      ),
    ).toBeNull());
});
describe('Variant drafts', () => {
  it('requires variants', () => expect(validateVariants([])).not.toBeNull());
  it('rejects duplicate sizes', () =>
    expect(
      validateVariants([variant, { ...variant, id: 'two', sku: 'GOL-2' }]),
    ).toContain('size'));
  it('rejects case-insensitive duplicate SKUs', () =>
    expect(
      validateVariants([
        variant,
        { ...variant, id: 'two', sizeId: '500', sku: 'gol-250' },
      ]),
    ).toContain('SKU'));
  it.each([-1, 0, 1.005, Infinity, NaN])('rejects invalid price %s', (price) =>
    expect(variantSchema.safeParse({ ...variant, price }).success).toBe(false),
  );
  it('rejects misleading compare-at prices', () =>
    expect(
      variantSchema.safeParse({ ...variant, compareAt: 300 }).success,
    ).toBe(false));
  it('accepts a valid price in piastres', () =>
    expect(variantSchema.safeParse({ ...variant, price: 350.25 }).success).toBe(
      true,
    ));
});
