export type Selection = {
  productId: string;
  variantId: string;
  quantity: number;
};
export type ShoppingState = { cart: Selection[]; wishlist: string[] };
export const emptyShopping: ShoppingState = { cart: [], wishlist: [] };
const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const isId = (value: unknown): value is string =>
  typeof value === 'string' && uuid.test(value);

/** Small client validator: storage contains selections, never prices or stock. */
export function normalizeShopping(input: unknown): ShoppingState | null {
  if (
    !input ||
    typeof input !== 'object' ||
    !('cart' in input) ||
    !('wishlist' in input)
  )
    return null;
  const { cart, wishlist } = input;
  if (
    !Array.isArray(cart) ||
    !Array.isArray(wishlist) ||
    cart.length > 24 ||
    wishlist.length > 24
  )
    return null;
  if (!wishlist.every(isId) || new Set(wishlist).size !== wishlist.length)
    return null;
  const rows: Selection[] = [];
  for (const row of cart) {
    if (
      !row ||
      typeof row !== 'object' ||
      !isId(row.productId) ||
      !isId(row.variantId) ||
      !Number.isInteger(row.quantity) ||
      row.quantity < 1 ||
      row.quantity > 99
    )
      return null;
    rows.push({
      productId: row.productId,
      variantId: row.variantId,
      quantity: row.quantity,
    });
  }
  if (new Set(rows.map((r) => r.variantId)).size !== rows.length) return null;
  return { cart: rows, wishlist: [...wishlist] };
}
export function parseShopping(raw: string | null): ShoppingState {
  try {
    return normalizeShopping(JSON.parse(raw ?? '{}')) ?? emptyShopping;
  } catch {
    return emptyShopping;
  }
}
export function lowStockQuantity(quantity: number) {
  return Number.isInteger(quantity) && quantity > 0 && quantity <= 3
    ? quantity
    : null;
}
