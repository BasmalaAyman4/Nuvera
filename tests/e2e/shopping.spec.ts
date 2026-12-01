import { test, expect } from '@playwright/test';

test('guest bag and wishlist persist, reject excess stock and work on mobile', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/en/products');
  const product = page.locator('main a[href*="/en/products/"]').first();
  await expect(product).toBeVisible();
  await product.click();
  await expect(
    page.getByRole('button', { name: 'Add to bag', exact: true }),
  ).toBeEnabled();
  await page
    .getByRole('button', { name: 'Add to wishlist', exact: true })
    .click();
  await page.getByRole('button', { name: 'Add to bag', exact: true }).click();
  await expect(page.locator('[data-cart-flight]')).toBeVisible();
  await expect(page.locator('[data-shopping-bag]')).toHaveAttribute(
    'aria-label',
    'Bag',
  );
  await expect(page.locator('p[role="status"]')).toHaveText(
    'Added to your bag',
    {
      timeout: 20000,
    },
  );
  await expect(page.locator('[data-cart-flight]')).toHaveCount(0);
  const increase = page.getByRole('button', {
    name: 'Increase Quantity',
    exact: true,
  });
  while (await increase.isEnabled()) await increase.click();
  await page.getByRole('button', { name: 'Add to bag', exact: true }).click();
  await expect(page.locator('p[role="status"]')).toContainText(
    'quantity is unavailable',
    { timeout: 20000 },
  );
  await page.getByRole('link', { name: 'Bag (1)', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Bag summary' })).toBeVisible({
    timeout: 20000,
  });
  await expect(page.locator('output')).toHaveText('1');
  await page.getByRole('button', { name: /^Increase Quantity for/ }).click();
  await expect(page.locator('output')).toHaveText('2');
  await page.getByRole('button', { name: /^Decrease Quantity for/ }).click();
  await expect(page.locator('output')).toHaveText('1');
  await page.reload();
  await expect(page.locator('output')).toHaveText('1', {
    timeout: 20000,
  });
  await page.getByRole('link', { name: 'Wishlist (1)', exact: true }).click();
  await expect(page.locator('main article')).toHaveCount(1);
  await page.getByRole('button', { name: 'Remove', exact: true }).click();
  await expect(page.locator('main article')).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/ar/cart');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('main article')).toHaveCount(1);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: 'outputs/shopping-mobile.png',
    fullPage: true,
  });
  await page.getByRole('button', { name: 'إزالة', exact: true }).click();
  await expect(page.locator('main article')).toHaveCount(0);
  await page.goto('/en/signin');
  await expect(page.getByLabel('Email address')).toBeVisible();
  await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute(
    'type',
    'password',
  );
  await page.goto('/en/collections');
  await expect(
    page.getByRole('heading', { name: 'Care collections', exact: true }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test('reduced motion adds to the bag without a flight', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/products');
  await page.locator('main a[href*="/en/products/"]').first().click();
  await expect(
    page.getByRole('button', { name: 'Decrease Quantity', exact: true }),
  ).toBeDisabled();
  await page.getByRole('button', { name: 'Add to bag', exact: true }).click();
  await expect(page.locator('[data-shopping-bag]')).toHaveAttribute(
    'aria-label',
    'Bag (1)',
    { timeout: 20000 },
  );
  await expect(page.locator('[data-cart-flight]')).toHaveCount(0);
});
