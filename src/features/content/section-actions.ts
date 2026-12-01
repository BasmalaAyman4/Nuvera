'use server';
import { revalidatePath } from 'next/cache';
import { requirePermission } from '@/features/access-control/server';
import { sectionSchema } from './section-schema';

export async function saveProductSection(input: unknown) {
  const parsed = sectionSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { client } = await requirePermission('banners.manage');
  const { id, revision, ...values } = parsed.data;
  if (values.source !== 'featured') values.product_ids = [];
  if (values.is_active && values.product_ids.length) {
    const targets = await client
      .from('storefront_products')
      .select('id')
      .in('id', values.product_ids);
    if (targets.error || targets.data.length !== values.product_ids.length)
      return { error: 'Choose published products with active classification.' };
  }
  const result = id
    ? await client
        .from('homepage_product_sections')
        .update({ ...values, revision: revision + 1 })
        .eq('id', id)
        .eq('revision', revision)
        .select('id')
        .maybeSingle()
    : await client
        .from('homepage_product_sections')
        .insert(values)
        .select('id')
        .single();
  if (result.error || !result.data)
    return {
      error: result.error
        ? 'Unable to save section.'
        : 'This section changed in another session. Reload before saving.',
    };
  for (const path of ['/admin/content/sections', '/en', '/ar'])
    revalidatePath(path);
  return { success: true };
}
