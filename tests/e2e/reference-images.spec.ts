import { test, expect } from '@playwright/test';
import sharp from 'sharp';

test('brand and product type forms share image upload, preview and bilingual names', async ({
  page,
}) => {
  test.skip(
    !process.env.GOLURA_TEST_STAFF_CODE ||
      !process.env.GOLURA_TEST_STAFF_PASSWORD,
    'Requires an explicitly configured staff test account.',
  );
  await page.goto('/admin/login');
  await page
    .getByRole('textbox', { name: 'User code', exact: true })
    .fill(process.env.GOLURA_TEST_STAFF_CODE!);
  await page
    .getByLabel(/^Password/)
    .fill(process.env.GOLURA_TEST_STAFF_PASSWORD!);
  await page.getByRole('button', { name: 'Sign in to Studio' }).click();
  await expect(page).toHaveURL(/\/admin$/);
  const buffer = await sharp({
    create: { width: 48, height: 48, channels: 4, background: '#5b6f57' },
  })
    .png()
    .toBuffer();
  for (const [module, addLabel, imageLabel] of [
    ['brands', 'Add Brand', 'Brand image'],
    ['product_types', 'Add Product type', 'Product type image'],
  ]) {
    await page.goto(`/admin/catalog/${module}`);
    await page.getByRole('button', { name: addLabel, exact: true }).click();
    await expect(
      page.getByRole('textbox', { name: 'English name', exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole('textbox', { name: 'Arabic name', exact: true }),
    ).toHaveAttribute('dir', 'rtl');
    await page
      .getByLabel(imageLabel, { exact: true })
      .setInputFiles({ name: 'preview.png', mimeType: 'image/png', buffer });
    await expect(page.getByAltText(`${imageLabel} preview`)).toBeVisible();
    await page
      .getByRole('button', { name: 'Remove image', exact: true })
      .click();
    await expect(page.getByAltText(`${imageLabel} preview`)).toHaveCount(0);
    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  }
});
