'use client';
import { useState, useTransition } from 'react';
import { ShoppingBag, Clock, Truck, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { DataTable } from '@/components/shared/data-table';
import { PageHeader } from '@/components/shared/page-header';
import { getOrderDetails } from './actions';
export type OrderSummary = {
  id: string;
  order_number: number;
  customer_name: string;
  customer_phone: string;
  created_at: string;
  status: string;
  payment_status: string;
  payment_method: string;
  total: number | null;
};
export function OrdersManager({ orders }: { orders: OrderSummary[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [detail, setDetail] = useState<Awaited<
    ReturnType<typeof getOrderDetails>
  > | null>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState('');
  function view(id: string) {
    setSelected(id);
    setDetail(null);
    setError('');
    start(async () => {
      try {
        setDetail(await getOrderDetails(id));
      } catch {
        setError('Unable to load order details.');
      }
    });
  }
  const cards = [
    { label: 'Loaded orders', count: orders.length, icon: ShoppingBag },
    {
      label: 'Pending',
      count: orders.filter((o) => o.status === 'pending').length,
      icon: Clock,
    },
    {
      label: 'Shipped',
      count: orders.filter((o) => o.status === 'shipped').length,
      icon: Truck,
    },
    {
      label: 'Delivered',
      count: orders.filter((o) => o.status === 'delivered').length,
      icon: CheckCircle2,
    },
  ];
  return (
    <>
      <PageHeader
        title="Orders"
        description="Review customers, delivery addresses, items and payment status. Latest 200 records. Checkout, stock reservations and status/payment actions are not enabled yet."
      />
      <div className="mb-7 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-2xl border border-border bg-white p-5"
          >
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>{c.label}</span>
              <c.icon size={20} className="text-primary" />
            </div>
            <p className="mt-4 text-3xl font-semibold tabular-nums">
              {c.count}
            </p>
          </div>
        ))}
      </div>
      <DataTable
        data={orders}
        searchPlaceholder="Search order number, customer or phone…"
        emptyMessage="No orders yet. Orders will appear here when checkout is connected."
        categoryFilterKey="status"
        categoryFilterPlaceholder="Order status"
        categoryFilterOptions={[
          'pending',
          'confirmed',
          'processing',
          'shipped',
          'delivered',
          'cancelled',
        ].map((value) => ({ value, label: value.replaceAll('_', ' ') }))}
        columns={[
          {
            id: 'order_number',
            header: 'Order',
            accessorKey: 'order_number',
            sortable: true,
            cell: (o) => `#${o.order_number}`,
          },
          {
            id: 'customer',
            header: 'Customer',
            cell: (o) => (
              <div>
                <p className="font-semibold">{o.customer_name}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {o.customer_phone}
                </p>
              </div>
            ),
          },
          {
            id: 'created_at',
            header: 'Date',
            sortable: true,
            accessorKey: 'created_at',
            cell: (o) => new Date(o.created_at).toLocaleDateString('en-GB'),
          },
          {
            id: 'status',
            header: 'Order status',
            cell: (o) => (
              <span className="rounded-full bg-muted px-3 py-1 text-xs capitalize">
                {o.status}
              </span>
            ),
          },
          {
            id: 'payment_status',
            header: 'Payment',
            cell: (o) => (
              <div className="text-xs">
                <p className="uppercase">{o.payment_method}</p>
                <p className="mt-1 capitalize text-muted-foreground">
                  {o.payment_status.replaceAll('_', ' ')}
                </p>
              </div>
            ),
          },
          {
            id: 'total',
            header: 'Total (EGP)',
            cell: (o) => (o.total ?? 0).toFixed(2),
          },
          {
            id: 'actions',
            header: 'Actions',
            cell: (o) => (
              <Button variant="ghost" onClick={() => view(o.id)}>
                View details
              </Button>
            ),
          },
        ]}
      />
      <Modal
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open && !pending) setSelected(null);
        }}
        title={detail ? `Order #${detail.order_number}` : 'Order details'}
        description="Customer and order information is restricted to authorized staff."
        size="3xl"
      >
        {pending ? (
          <p role="status">Loading order…</p>
        ) : error ? (
          <p role="alert">{error}</p>
        ) : (
          detail && (
            <div className="space-y-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <h2 className="font-semibold">Customer</h2>
                  <p>{detail.customer_name}</p>
                  <p>{detail.customer_phone}</p>
                  <p>{detail.customer_email}</p>
                </div>
                <div>
                  <h2 className="font-semibold">Delivery address</h2>
                  <p className="whitespace-pre-wrap">
                    {detail.address_snapshot}
                  </p>
                </div>
              </div>
              <div>
                <h2 className="mb-3 font-semibold">Items</h2>
                {detail.order_items.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between gap-4 border-b border-border py-3 text-sm"
                  >
                    <div>
                      <p>
                        {item.product_name} · {item.size_name}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {item.sku}
                      </p>
                    </div>
                    <p>
                      {item.quantity} × {item.unit_price.toFixed(2)} EGP
                    </p>
                  </div>
                ))}
              </div>
              <dl className="grid grid-cols-2 gap-2 text-sm">
                <dt>Subtotal</dt>
                <dd>{detail.subtotal.toFixed(2)} EGP</dd>
                <dt>Discount</dt>
                <dd>{detail.discount_total.toFixed(2)} EGP</dd>
                <dt>Shipping</dt>
                <dd>{detail.shipping_fee.toFixed(2)} EGP</dd>
                <dt className="font-semibold">Total</dt>
                <dd className="font-semibold">
                  {(detail.total ?? 0).toFixed(2)} EGP
                </dd>
              </dl>
            </div>
          )
        )}
      </Modal>
    </>
  );
}
