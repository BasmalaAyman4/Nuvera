import { describe, expect, it } from 'vitest';
import { lowStockQuantity, parseShopping } from './model';
import { selectionsSchema } from './schema';
const id = 'ab3d814c-e9d9-46f3-8a48-e0f4c5e98b84';
const variantId = 'acb63ff1-8745-4b80-9995-4a94635eed65';
describe('shopping selections', () => {
  it('recovers from corrupt or tampered local storage', () => {
    for (const raw of [
      '{bad',
      'null',
      JSON.stringify({
        cart: [{ productId: id, variantId, quantity: -2 }],
        wishlist: [],
      }),
    ]) {
      expect(parseShopping(raw)).toEqual({ cart: [], wishlist: [] });
    }
  });
  it('rejects duplicate variants, fractions, excessive quantities and oversized carts', () => {
    const row = { productId: id, variantId, quantity: 1 };
    expect(selectionsSchema.safeParse([row, row]).success).toBe(false);
    expect(
      selectionsSchema.safeParse([{ ...row, quantity: 1.5 }]).success,
    ).toBe(false);
    expect(
      selectionsSchema.safeParse([{ ...row, quantity: 100 }]).success,
    ).toBe(false);
    expect(selectionsSchema.safeParse(Array(25).fill(row)).success).toBe(false);
  });
  it('persists only selections, never a client-supplied price', () => {
    const state = parseShopping(
      JSON.stringify({
        cart: [{ productId: id, variantId, quantity: 2, price: 1 }],
        wishlist: [id],
      }),
    );
    expect(state.cart).toEqual([{ productId: id, variantId, quantity: 2 }]);
  });
  it('shows truthful urgency only for one to three available items', () => {
    for (const stock of [0, -1, 4, 100, NaN, 1.5])
      expect(lowStockQuantity(stock)).toBeNull();
    for (const stock of [1, 2, 3]) expect(lowStockQuantity(stock)).toBe(stock);
  });
});
