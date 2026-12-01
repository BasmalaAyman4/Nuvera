import { describe, it, expect } from 'vitest';
import {
  emptyProductDraft,
  buildProductDraft,
  validateProductDraft,
  productToDraft,
  referencesForEdit,
  type CatalogReferences,
} from './draft';
const ref = (id: string) => ({ id, name_en: id, name_ar: id, is_active: true });
const refs: CatalogReferences = {
  brands: [ref('brand')],
  types: [ref('type')],
  details: [{ ...ref('detail'), product_type_id: 'type' }],
  sizes: [ref('size')],
  hair: [],
  skin: [],
};
function draft() {
  return {
    ...emptyProductDraft(),
    name_en: 'Cleanser',
    name_ar: 'غسول',
    brandId: 'brand',
    productTypeId: 'type',
    detailId: 'detail',
    variants: [
      {
        id: 'v',
        sizeId: 'size',
        sizeName: 'size',
        sku: 'TEST-1',
        price: 12.5,
        stock: 0,
        images: [],
        active: true,
      },
    ],
  };
}
describe('Product draft orchestration', () => {
  it('loads an independent editable copy without replacing variant identities', () => {
    const original = buildProductDraft(draft(), refs);
    const editing = productToDraft(original);
    editing.variants[0].sku = 'EDITED';
    expect(original.variants[0].sku).toBe('TEST-1');
    expect(editing.variants[0].id).toBe(original.variants[0].id);
    expect(editing.brandId).toBe(original.brand_id);
  });
  it('retains only historical inactive references while editing', () => {
    const original = buildProductDraft(draft(), refs);
    const options = referencesForEdit(
      {
        ...refs,
        brands: [
          { ...ref('brand'), is_active: false },
          { ...ref('other'), is_active: false },
        ],
      },
      original,
    );
    expect(options.brands[0].is_active).toBe(true);
    expect(options.brands[1].is_active).toBe(false);
  });
  it('validates classification at the final save boundary', () =>
    expect(validateProductDraft({ ...draft(), detailId: '' }, refs)).toContain(
      'detail',
    ));
  it('rejects inactive sizes', () =>
    expect(
      validateProductDraft(draft(), {
        ...refs,
        sizes: [{ ...ref('size'), is_active: false }],
      }),
    ).toContain('active sizes'));
  it('uses collision-resistant IDs and does not invent stock', () => {
    const a = buildProductDraft(draft(), refs);
    const b = buildProductDraft(draft(), refs);
    expect(a.id).not.toBe(b.id);
    expect(a.total_qty).toBe(0);
    expect(a.price_display).toBe('12.50');
  });
  it('returns independent defaults', () => {
    const a = emptyProductDraft(),
      b = emptyProductDraft();
    a.hairIds.push('x');
    expect(b.hairIds).toEqual([]);
  });
});
