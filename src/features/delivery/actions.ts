'use server';
import { revalidatePath } from 'next/cache';
import { createPublicClient } from '@/lib/supabase/public';
import { requirePermission } from '@/features/access-control/server';
import {
  governorateSchema,
  areaSchema,
  deliverySelectionSchema,
} from './schema';
export async function saveDeliveryLocation(
  kind: 'governorates' | 'areas',
  input: unknown,
) {
  const { client } = await requirePermission('settings.manage');
  let result;
  if (kind === 'governorates') {
    const parsed = governorateSchema.safeParse(input);
    if (!parsed.success)
      return { error: 'Enter both names and a valid delivery fee.' };
    const { id, ...values } = parsed.data;
    result = id
      ? await client
          .from('governorates')
          .update(values)
          .eq('id', id)
          .select('id')
          .single()
      : await client.from('governorates').insert(values).select('id').single();
  } else {
    const parsed = areaSchema.safeParse(input);
    if (!parsed.success)
      return { error: 'Enter both names and select a governorate.' };
    const { id, ...values } = parsed.data;
    const parent = await client
      .from('governorates')
      .select('id,is_active')
      .eq('id', values.governorate_id)
      .maybeSingle();
    if (!parent.data || parent.error)
      return { error: 'Select an existing governorate.' };
    if (values.is_active && !parent.data.is_active)
      return { error: 'Activate the governorate before activating its area.' };
    result = id
      ? await client
          .from('delivery_areas')
          .update(values)
          .eq('id', id)
          .select('id')
          .single()
      : await client
          .from('delivery_areas')
          .insert(values)
          .select('id')
          .single();
  }
  if (result.error)
    return {
      error:
        result.error.code === '23505'
          ? 'This name already exists in this location.'
          : result.error.code === '23503'
            ? 'This area is used by an order and cannot be moved to another governorate.'
            : 'Could not save this location.',
    };
  for (const path of [
    '/admin/governorates',
    '/admin/areas',
    '/en/delivery',
    '/ar/delivery',
  ])
    revalidatePath(path);
  return { success: true };
}
export async function quoteDelivery(input: unknown) {
  const parsed = deliverySelectionSchema.safeParse(input);
  if (!parsed.success) return { error: true as const };
  const client = createPublicClient();
  const { data, error } = await client.rpc('get_delivery_fee', {
    governorate: parsed.data.governorate_id,
    area: parsed.data.area_id,
  });
  if (error || data === null) return { error: true as const };
  return { fee: data };
}
