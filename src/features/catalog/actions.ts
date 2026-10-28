'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requirePermission } from '@/features/access-control/server';
import { referenceModuleSchema, referenceSchema } from './reference';
export async function saveReference(input: unknown) {
  const parsed = z
    .object({
      module: referenceModuleSchema,
      id: z.uuid().optional(),
      data: referenceSchema,
    })
    .safeParse(input);
  if (!parsed.success) return { error: 'Check the names and parent type.' };
  const { module, id, data } = parsed.data;
  const { client } = await requirePermission(
    id ? 'products.update' : 'products.create',
  );
  if (module === 'product_type_details') {
    if (!data.product_type_id)
      return { error: 'Select a parent product type.' };
    const { data: parent } = await client
      .from('product_types')
      .select('id')
      .eq('id', data.product_type_id)
      .eq('is_active', true)
      .maybeSingle();
    if (!parent) return { error: 'Select an active parent product type.' };
  }
  let result;
  if (module === 'product_type_details') {
    const values = {
      name_en: data.name_en,
      name_ar: data.name_ar,
      product_type_id: data.product_type_id!,
    };
    result = id
      ? await client
          .from(module)
          .update(values)
          .eq('id', id)
          .select('id')
          .single()
      : await client.from(module).insert(values).select('id').single();
  } else {
    const values = { name_en: data.name_en, name_ar: data.name_ar };
    result = id
      ? await client
          .from(module)
          .update(values)
          .eq('id', id)
          .select('id')
          .single()
      : await client.from(module).insert(values).select('id').single();
  }
  if (result.error)
    return {
      error:
        result.error.code === '23505'
          ? 'This name already exists.'
          : 'Could not save this record.',
    };
  revalidatePath('/admin');
  revalidatePath('/admin/catalog');
  revalidatePath('/admin/products');
  return { success: true };
}
export async function toggleReference(input: unknown) {
  const { module, id, active } = z
    .object({
      module: referenceModuleSchema,
      id: z.uuid(),
      active: z.boolean(),
    })
    .parse(input);
  const { client } = await requirePermission('products.update');
  const { error } = await client
    .from(module)
    .update({ is_active: active })
    .eq('id', id)
    .select('id')
    .single();
  if (error) return { error: 'Unable to update status.' };
  revalidatePath('/admin/catalog');
  revalidatePath('/admin/products');
  return { success: true };
}
