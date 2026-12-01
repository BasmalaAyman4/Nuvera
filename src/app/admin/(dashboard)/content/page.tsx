import { requirePermission } from '@/features/access-control/server';
import { ContentManager } from '@/features/content/content-manager';
import { contentSchema } from '@/features/content/schema';
import type { Option } from '@/components/forms/searchable-select';

export default async function ContentPage() {
  const { client } = await requirePermission('banners.manage');

  const [contentRes, typesRes] = await Promise.all([
    client
      .from('homepage_content')
      .select('*')
      .order('kind')
      .order('sort_order')
      .order('id'),
    client
      .from('product_types')
      .select('id,name_en')
      .eq('is_active', true)
      .order('name_en'),
  ]);

  if (contentRes.error) throw new Error('Unable to load homepage content.');
  if (typesRes.error) throw new Error('Unable to load product types.');

  const rows = contentRes.data.map((row) => ({
    ...contentSchema.parse(row),
    id: row.id,
    image_path: row.image_path,
  }));

  const productTypes: Option[] = (typesRes.data ?? []).map((t) => ({
    value: t.id,
    label: t.name_en,
  }));

  return <ContentManager rows={rows} productTypes={productTypes} />;
}
