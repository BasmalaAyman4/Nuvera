import { requirePermission } from '@/features/access-control/server';
import { RecordManager } from '@/components/shared/record-manager';
import { saveProductSection } from '@/features/content/section-actions';

export default async function Page() {
  const { client } = await requirePermission('banners.manage');
  const [sections, products] = await Promise.all([
    client
      .from('homepage_product_sections')
      .select('*')
      .order('sort_order')
      .order('id'),
    client
      .from('storefront_products')
      .select('id,name_en')
      .order('name_en')
      .limit(1000),
  ]);
  if (sections.error || products.error)
    throw new Error('Unable to load product sections.');
  return (
    <RecordManager
      title="Homepage product sections"
      addLabel="Add product section"
      description="Up to 8 visible sections appear after Brands. New arrivals use first publication date; today’s offers use live discounts; Our picks use your selections; best sellers use paid, delivered order quantities. Empty sections stay hidden."
      rows={sections.data}
      saveAction={saveProductSection}
      extraColumns={[
        { key: 'source', label: 'Products from' },
        { key: 'sort_order', label: 'Order' },
      ]}
      defaults={{
        name_en: '',
        name_ar: '',
        source: 'new_arrivals',
        product_ids: [],
        item_limit: 4,
        sort_order: sections.data.length,
        is_active: false,
        revision: 1,
      }}
      fields={[
        {
          key: 'name_en',
          label: 'English title',
          required: true,
          maxLength: 100,
        },
        {
          key: 'name_ar',
          label: 'Arabic title',
          required: true,
          maxLength: 100,
        },
        {
          key: 'source',
          label: 'Products from',
          type: 'select',
          required: true,
          options: [
            { value: 'new_arrivals', label: 'New arrivals (automatic)' },
            { value: 'deals', label: 'Active offers (automatic)' },
            { value: 'featured', label: 'Our picks (choose products)' },
            {
              value: 'best_selling',
              label: 'Best sellers (paid, delivered orders)',
            },
          ],
        },
        {
          key: 'product_ids',
          label: 'Featured products (up to 12)',
          type: 'multi-select',
          showWhen: { field: 'source', value: 'featured' },
          options: products.data.map((p) => ({
            value: p.id,
            label: p.name_en,
          })),
        },
        {
          key: 'item_limit',
          label: 'Products to show (1–12)',
          type: 'number',
          step: '1',
          required: true,
        },
        {
          key: 'sort_order',
          label: 'Display order',
          type: 'number',
          step: '1',
          required: true,
        },
        { key: 'is_active', label: 'Visible on homepage', type: 'checkbox' },
      ]}
    />
  );
}
