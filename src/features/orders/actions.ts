'use server';
import { z } from 'zod';
import { requirePermission } from '@/features/access-control/server';
export async function getOrderDetails(input: unknown) {
  const id = z.uuid().parse(input);
  const { client } = await requirePermission('orders.view');
  const { data, error } = await client
    .from('orders')
    .select('*,order_items(id,product_name,sku,size_name,quantity,unit_price)')
    .eq('id', id)
    .single();
  if (error) throw new Error('Unable to load order details.');
  return data;
}
