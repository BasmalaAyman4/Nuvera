'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requirePermission } from '@/features/access-control/server';
import { saveDiscountsPayloadSchema } from './schema';
import type { Database } from '@/types/database';

function refreshDiscounts() {
  for (const path of [
    '/admin/discounts',
    '/en/products',
    '/ar/products',
    '/en',
    '/ar',
  ])
    revalidatePath(path);
}

export async function saveDiscountsAction(input: unknown) {
  const parsed = saveDiscountsPayloadSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { client } = await requirePermission('discounts.manage');
  const { type, starts_at, ends_at, is_active, items } = parsed.data;
  const rows: Database['public']['Tables']['discounts']['Insert'][] = items.map(
    (item) => ({
      id: item.id ?? crypto.randomUUID(),
      name: `${item.target_name} - ${item.percent}%`,
      brand_id: type === 'brand' ? item.target_id : null,
      product_id: type === 'product' ? item.target_id : null,
      product_type_id: type === 'product_type' ? item.target_id : null,
      percent: item.percent,
      starts_at: new Date(starts_at).toISOString(),
      ends_at: new Date(ends_at).toISOString(),
      is_active,
    }),
  );
  // One statement: no partial insert/update batches or obsolete schema fallbacks.
  const { error } = await client
    .from('discounts')
    .upsert(rows, { onConflict: 'id' });
  if (error)
    return {
      error: 'Could not save discounts. Check targets and permissions.',
    };
  refreshDiscounts();
  return { success: true };
}

export async function toggleDiscountActiveAction(
  id: string,
  is_active: boolean,
) {
  const parsed = z
    .object({ id: z.uuid(), is_active: z.boolean() })
    .safeParse({ id, is_active });
  if (!parsed.success) return { error: 'Invalid discount.' };
  const { client } = await requirePermission('discounts.manage');
  const { error, data } = await client
    .from('discounts')
    .update({ is_active })
    .eq('id', id)
    .select('id')
    .maybeSingle();
  if (error || !data) return { error: 'Could not update discount status.' };
  refreshDiscounts();
  return { success: true };
}

export async function deleteDiscountAction(id: string) {
  // Preserve historical references; removing an offer deactivates it.
  return toggleDiscountActiveAction(id, false);
}
