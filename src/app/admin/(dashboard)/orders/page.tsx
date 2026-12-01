import { requirePermission } from '@/features/access-control/server';
import { OrdersManager } from '@/features/orders/orders-manager';
export default async function OrdersPage() {
  const { client } = await requirePermission('orders.view');
  const { data, error } = await client
    .from('orders')
    .select(
      'id,order_number,customer_name,customer_phone,created_at,status,payment_method,payment_status,total',
    )
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw new Error('Unable to load orders.');
  return <OrdersManager orders={data} />;
}
