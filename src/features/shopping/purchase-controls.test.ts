import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
vi.mock('./store', () => ({
  useShopping: () => ({ cart: [], wishlist: [] }),
  readShopping: vi.fn(),
  updateShopping: vi.fn(),
}));
vi.mock('./actions', () => ({ validateCartAddition: vi.fn() }));
import { PurchaseControls } from './components/purchase-controls';

describe('purchase controls', () => {
  const render = (available: number) =>
    renderToStaticMarkup(
      createElement(PurchaseControls, {
        productId: 'product',
        variantId: 'variant',
        available,
        locale: 'en',
      }),
    );
  it('renders a truthful accessible meter with reduced-motion support', () => {
    const html = render(2);
    expect(html).toContain('Only 2 left');
    expect(html).toContain('aria-valuenow="2"');
    expect(html).toContain('motion-safe:animate-pulse');
  });
  it('disables purchase for sold-out variants without false urgency', () => {
    const html = render(0);
    expect(html).toContain('Sold out');
    expect(html).toContain('disabled=""');
    expect(html).not.toContain('role="meter"');
  });
  it('does not show a low-stock warning when four items remain', () => {
    expect(render(4)).not.toContain('role="meter"');
  });
});
