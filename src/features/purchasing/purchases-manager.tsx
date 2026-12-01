'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable } from '@/components/shared/data-table';
import { FormField } from '@/components/forms/form-field';
import { SearchableSelect } from '@/components/forms/searchable-select';
import { savePurchase, receivePurchase } from './actions';
import type { Purchase, PurchaseOption } from './types';
type Draft = {
  id: string;
  revision: number;
  vendor_id: string;
  invoice_number: string;
  invoice_date: string;
  notes: string;
  lines: { variant_id: string; quantity: number; unit_cost: number }[];
};
export function PurchasesManager({
  rows,
  vendors,
  variants,
  canCreate,
  canReceive,
}: {
  rows: Purchase[];
  vendors: PurchaseOption[];
  variants: PurchaseOption[];
  canCreate: boolean;
  canReceive: boolean;
}) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [receiving, setReceiving] = useState<Purchase | null>(null);
  const [viewing, setViewing] = useState<Purchase | null>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState('');
  const router = useRouter();
  function total(lines: Draft['lines']) {
    return (
      lines.reduce(
        (sum, l) => sum + Math.round(l.unit_cost * 100) * l.quantity,
        0,
      ) / 100
    );
  }
  function edit(row?: Purchase) {
    setError('');
    setDraft(
      row
        ? {
            ...row,
            lines: row.lines.map((l) => ({
              variant_id: l.variant_id,
              quantity: l.quantity,
              unit_cost: l.unit_cost,
            })),
          }
        : {
            id: crypto.randomUUID(),
            revision: 0,
            vendor_id: '',
            invoice_number: '',
            invoice_date: new Date().toLocaleDateString('en-CA'),
            notes: '',
            lines: [{ variant_id: '', quantity: 1, unit_cost: 0 }],
          },
    );
  }
  return (
    <>
      <PageHeader
        title="Purchases"
        description="Save supplier invoices as drafts, then receive them to add stock and update weighted-average cost. Received invoices are locked."
        action={
          canCreate ? (
            <Button onClick={() => edit()}>Add purchase</Button>
          ) : undefined
        }
      />
      <DataTable
        data={rows}
        searchPlaceholder="Search invoices…"
        columns={[
          {
            id: 'invoice_number',
            header: 'Invoice',
            accessorKey: 'invoice_number',
          },
          { id: 'vendor_name', header: 'Vendor', accessorKey: 'vendor_name' },
          { id: 'invoice_date', header: 'Date', accessorKey: 'invoice_date' },
          {
            id: 'total',
            header: 'Total (EGP)',
            cell: (r) => total(r.lines).toFixed(2),
          },
          { id: 'status', header: 'Status', accessorKey: 'status' },
          {
            id: 'actions',
            header: 'Actions',
            cell: (r) => (
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setViewing(r)}>
                  Details
                </Button>
                {r.status === 'draft' && canCreate && (
                  <Button variant="ghost" onClick={() => edit(r)}>
                    Edit
                  </Button>
                )}
                {r.status === 'draft' && canReceive && (
                  <Button
                    onClick={() => {
                      setError('');
                      setReceiving(r);
                    }}
                  >
                    Receive
                  </Button>
                )}
              </div>
            ),
          },
        ]}
      />
      <Modal
        open={draft !== null}
        onOpenChange={(open) => {
          if (!pending && !open) setDraft(null);
        }}
        title="Purchase invoice"
        description="Quantities and unit purchase costs. This does not change selling prices."
        size="4xl"
      >
        {draft && (
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              start(async () => {
                try {
                  const result = await savePurchase(draft);
                  if (result.error) {
                    setError(result.error);
                    return;
                  }
                  setDraft(null);
                  router.refresh();
                } catch {
                  setError('Could not save invoice.');
                }
              });
            }}
          >
            <SearchableSelect
              label="Vendor"
              required
              options={vendors.filter(
                (v) => v.active || v.value === draft.vendor_id,
              )}
              value={draft.vendor_id}
              onChange={(vendor_id) => setDraft({ ...draft, vendor_id })}
              disabled={pending}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Supplier invoice number" required>
                {(p) => (
                  <Input
                    {...p}
                    required
                    maxLength={100}
                    disabled={pending}
                    value={draft.invoice_number}
                    onChange={(e) =>
                      setDraft({ ...draft, invoice_number: e.target.value })
                    }
                  />
                )}
              </FormField>
              <FormField label="Invoice date" required>
                {(p) => (
                  <Input
                    {...p}
                    required
                    type="date"
                    disabled={pending}
                    value={draft.invoice_date}
                    onChange={(e) =>
                      setDraft({ ...draft, invoice_date: e.target.value })
                    }
                  />
                )}
              </FormField>
            </div>
            {draft.lines.map((line, index) => (
              <div
                key={index}
                className="grid items-end gap-3 rounded-xl border border-border p-4 sm:grid-cols-[2fr_1fr_1fr_auto]"
              >
                <SearchableSelect
                  label="Product / size / SKU"
                  required
                  options={variants.filter(
                    (v) => v.active || v.value === line.variant_id,
                  )}
                  disabled={pending}
                  value={line.variant_id}
                  onChange={(variant_id) =>
                    setDraft({
                      ...draft,
                      lines: draft.lines.map((l, i) =>
                        i === index ? { ...l, variant_id } : l,
                      ),
                    })
                  }
                />
                <FormField label="Quantity" required>
                  {(p) => (
                    <Input
                      {...p}
                      type="number"
                      min={1}
                      max={1000000}
                      step={1}
                      required
                      disabled={pending}
                      value={line.quantity}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          lines: draft.lines.map((l, i) =>
                            i === index
                              ? { ...l, quantity: Number(e.target.value) }
                              : l,
                          ),
                        })
                      }
                    />
                  )}
                </FormField>
                <FormField label="Unit cost (EGP)" required>
                  {(p) => (
                    <Input
                      {...p}
                      type="number"
                      min={0}
                      max={100000000}
                      step="0.01"
                      required
                      disabled={pending}
                      value={line.unit_cost}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          lines: draft.lines.map((l, i) =>
                            i === index
                              ? { ...l, unit_cost: Number(e.target.value) }
                              : l,
                          ),
                        })
                      }
                    />
                  )}
                </FormField>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={pending || draft.lines.length === 1}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      lines: draft.lines.filter((_, i) => i !== index),
                    })
                  }
                >
                  Remove
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              disabled={pending || draft.lines.length >= 100}
              onClick={() =>
                setDraft({
                  ...draft,
                  lines: [
                    ...draft.lines,
                    { variant_id: '', quantity: 1, unit_cost: 0 },
                  ],
                })
              }
            >
              Add line
            </Button>
            <FormField label="Notes">
              {(p) => (
                <Input
                  {...p}
                  disabled={pending}
                  maxLength={1000}
                  value={draft.notes}
                  onChange={(e) =>
                    setDraft({ ...draft, notes: e.target.value })
                  }
                />
              )}
            </FormField>
            <p className="font-semibold">
              Total: {total(draft.lines).toFixed(2)} EGP
            </p>
            {error && (
              <p role="alert" className="text-red-700">
                {error}
              </p>
            )}
            <Button type="submit" disabled={pending}>
              {pending ? 'Saving…' : 'Save draft'}
            </Button>
          </form>
        )}
      </Modal>
      <Modal
        open={receiving !== null}
        onOpenChange={(open) => {
          if (!pending && !open) setReceiving(null);
        }}
        title="Confirm receipt"
        description="Receive the goods only after checking the delivered quantities. This invoice will become read-only."
      >
        {receiving && (
          <div className="space-y-4">
            <p>
              {receiving.vendor_name} · {receiving.invoice_number} ·{' '}
              {total(receiving.lines).toFixed(2)} EGP
            </p>
            <ul className="space-y-2">
              {receiving.lines.map((l) => (
                <li key={l.id}>
                  {variants.find((v) => v.value === l.variant_id)?.label ??
                    l.variant_id}{' '}
                  — {l.quantity} × {l.unit_cost.toFixed(2)} EGP
                </li>
              ))}
            </ul>
            {error && (
              <p role="alert" className="text-red-700">
                {error}
              </p>
            )}
            <Button
              disabled={pending}
              onClick={() =>
                start(async () => {
                  try {
                    const result = await receivePurchase({
                      id: receiving.id,
                      revision: receiving.revision,
                    });
                    if (result.error) {
                      setError(result.error);
                      return;
                    }
                    setReceiving(null);
                    router.refresh();
                  } catch {
                    setError('Could not receive invoice.');
                  }
                })
              }
            >
              {pending ? 'Receiving…' : 'Confirm receipt & update stock'}
            </Button>
          </div>
        )}
      </Modal>
      <Modal
        open={viewing !== null}
        onOpenChange={(open) => {
          if (!open) setViewing(null);
        }}
        title={viewing?.invoice_number ?? 'Invoice'}
        description={
          viewing ? `${viewing.vendor_name} · ${viewing.status}` : ''
        }
      >
        {viewing && (
          <div className="space-y-3">
            {viewing.lines.map((l) => (
              <p key={l.id}>
                {variants.find((v) => v.value === l.variant_id)?.label ??
                  l.variant_id}{' '}
                — {l.quantity} × {l.unit_cost.toFixed(2)} EGP
              </p>
            ))}
            <p>Total: {total(viewing.lines).toFixed(2)} EGP</p>
            <p>{viewing.notes}</p>
            {viewing.received_at && (
              <p>Received: {new Date(viewing.received_at).toLocaleString()}</p>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
