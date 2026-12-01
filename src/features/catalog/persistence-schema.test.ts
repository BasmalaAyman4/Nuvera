import { describe, expect, it } from 'vitest';
import { persistedProductSchema } from './persistence-schema';
const id = '11111111-1111-4111-8111-111111111111';
const product = {
  id,
  name_en: 'Serum',
  name_ar: 'سيروم',
  brand_id: id,
  brand_name: 'Brand',
  product_type_id: id,
  category: 'Care',
  product_type_detail_id: id,
  product_type_detail_name: 'Serum',
  suitability: 'none',
  hair_type_ids: [],
  skin_type_ids: [],
  description_en: '',
  description_ar: '',
  ingredients_en: '',
  ingredients_ar: '',
  how_to_use_en: '',
  how_to_use_ar: '',
  price_display: '100.00',
  total_qty: 0,
  variants: [
    {
      id,
      sizeId: id,
      sizeName: '30 ml',
      sku: 'GL-12345678',
      price: 100,
      active: true,
      stock: 0,
      images: [],
    },
  ],
};
describe('persistent product boundary', () => {
  it('accepts a draft with an automatically generated SKU', () =>
    expect(persistedProductSchema.safeParse(product).success).toBe(true));
  it('rejects browser-owned stock', () =>
    expect(
      persistedProductSchema.safeParse({ ...product, total_qty: 4 }).success,
    ).toBe(false));
  it('requires a variant', () =>
    expect(
      persistedProductSchema.safeParse({ ...product, variants: [] }).success,
    ).toBe(false));
  it('rejects invalid monetary precision', () =>
    expect(
      persistedProductSchema.safeParse({
        ...product,
        variants: [{ ...product.variants[0], price: 1.001 }],
      }).success,
    ).toBe(false));
  it('rejects data URL images at the save boundary', () =>
    expect(
      persistedProductSchema.safeParse({
        ...product,
        variants: [
          {
            ...product.variants[0],
            images: [
              {
                id,
                url: 'data:image/png;base64,' + 'x'.repeat(600),
                name: 'image',
              },
            ],
          },
        ],
      }).success,
    ).toBe(false));
});
