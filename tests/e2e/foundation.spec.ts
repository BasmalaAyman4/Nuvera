import { test, expect } from '@playwright/test';
test('storefront locale and direction', async ({ page }) => {
  await page.goto('/en');
  await expect(
    page.getByRole('heading', { name: 'Find your kind of glow.' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'العربية' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(
    page.getByRole('heading', { name: 'اكتشفي إشراقتك بطريقتك.' }),
  ).toBeVisible();
});
test('admin is protected', async ({ page }) => {
  await page.goto('/admin/catalog');
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(page.getByLabel('User code')).toBeVisible();
  await expect(page.getByLabel('Password', { exact: true })).toBeVisible();
});
test('unknown locale is rejected', async ({ page }) => {
  const response = await page.goto('/fr');
  expect(response?.status()).toBe(404);
});
