'use server';
import { revalidatePath } from 'next/cache';
import { requirePermission } from '@/features/access-control/server';
import {
  vendorSchema,
  discountSchema,
  shippingSchema,
  pointSchema,
  purchaseSchema,
} from './schema';
import { z } from 'zod';
export async function saveManagementRecord(module: string, input: unknown) {
  const permission =
    module === 'vendors'
      ? 'purchases.create'
      : module === 'points'
        ? 'settings.manage'
        : 'discounts.manage';
  const { client } = await requirePermission(permission);
  let result;
  if (module === 'vendors') {
    const p = vendorSchema.safeParse(input);
    if (!p.success) return { error: p.error.issues[0].message };
    const { id, ...v } = p.data;
    result = id
      ? await client
          .from('vendors')
          .update(v)
          .eq('id', id)
          .select('id')
          .single()
      : await client.from('vendors').insert(v).select('id').single();
  } else if (module === 'discounts') {
    const p = discountSchema.safeParse(input);
    if (!p.success) return { error: p.error.issues[0].message };
    const { id, name, ...v } = p.data;
    const finalName = name?.trim() || 'Discount';
    const payload = { ...v, name: finalName };
    if (!payload.product_type_id) {
      delete payload.product_type_id;
    }
    result = id
      ? await client
          .from('discounts')
          .update(payload)
          .eq('id', id)
          .select('id')
          .single()
      : await client.from('discounts').insert(payload).select('id').single();
  } else if (module === 'shipping-offers') {
    const p = shippingSchema.safeParse(input);
    if (!p.success) return { error: p.error.issues[0].message };
    const { id, ...v } = p.data;
    result = id
      ? await client
          .from('shipping_offers')
          .update(v)
          .eq('id', id)
          .select('id')
          .single()
      : await client.from('shipping_offers').insert(v).select('id').single();
  } else if (module === 'points') {
    const p = pointSchema.safeParse(input);
    if (!p.success) return { error: p.error.issues[0].message };
    const { id, ...v } = p.data;
    result = id
      ? await client
          .from('point_options')
          .update(v)
          .eq('id', id)
          .select('id')
          .single()
      : await client.from('point_options').insert(v).select('id').single();
  } else return { error: 'Unknown module.' };
  if (result.error)
    return {
      error:
        result.error.code === '23505'
          ? 'This record already exists. Reload and edit the existing record.'
          : 'Could not save. Check your permissions and input.',
    };
  revalidatePath(`/admin/${module}`);
  if (module === 'discounts') {
    revalidatePath('/en/products');
    revalidatePath('/ar/products');
  }
  revalidatePath('/admin/purchases');
  return { success: true };
}
export async function savePurchase(input: unknown) {
  const p = purchaseSchema.safeParse(input);
  if (!p.success) return { error: p.error.issues[0].message };
  const { client } = await requirePermission('purchases.create');
  const { error } = await client.rpc('save_purchase', { payload: p.data });
  if (error)
    return {
      error:
        error.code === '23505'
          ? 'This vendor invoice number already exists.'
          : error.code === 'P0001'
            ? error.message
            : 'Could not save invoice.',
    };
  revalidatePath('/admin/purchases');
  return { success: true };
}
export async function receivePurchase(input: unknown) {
  const p = z
    .object({ id: z.uuid(), revision: z.number().int().positive() })
    .safeParse(input);
  if (!p.success) return { error: 'Invalid invoice.' };
  const { client } = await requirePermission('purchases.receive');
  const { error } = await client.rpc('receive_purchase', {
    purchase: p.data.id,
    expected_revision: p.data.revision,
  });
  if (error)
    return {
      error:
        error.code === 'P0001' ? error.message : 'Could not receive invoice.',
    };
  for (const route of [
    '/admin/purchases',
    '/admin/inventory',
    '/admin/products',
  ])
    revalidatePath(route);
  return { success: true };
}
