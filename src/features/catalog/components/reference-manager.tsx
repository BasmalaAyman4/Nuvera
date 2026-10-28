'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Pencil, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/forms/searchable-select';
import { DataTable, type ColumnDef } from '@/components/shared/data-table';
import { saveReference, toggleReference } from '../actions';
import {
  referenceModules,
  type Reference,
  type ReferenceModule,
} from '../reference';

export function ReferenceManager({
  module,
  rows,
  parents,
  canCreate,
  canUpdate,
}: {
  module: ReferenceModule;
  rows: Reference[];
  parents: Reference[];
  canCreate: boolean;
  canUpdate: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Reference | undefined>();
  const [parent, setParent] = useState('');
  const [pending, startTransition] = useTransition();

  function edit(row?: Reference) {
    setEditing(row);
    setParent(row?.product_type_id ?? '');
    setOpen(true);
  }

  // Parent map for product type details
  const parentMap = new Map(parents.map((p) => [p.id, p.name_en]));

  // Table columns definition for DataTable
  const columns: ColumnDef<Reference>[] = [
    {
      id: 'name_en',
      header: 'English Name',
      accessorKey: 'name_en',
      sortable: true,
      cell: (row) => (
        <span className="font-semibold text-foreground">{row.name_en}</span>
      ),
    },
    {
      id: 'name_ar',
      header: 'Arabic Name',
      accessorKey: 'name_ar',
      sortable: true,
      cell: (row) => (
        <span className="text-foreground font-medium font-arabic" lang="ar" dir="rtl">
          {row.name_ar}
        </span>
      ),
    },
    ...(module === 'product_type_details'
      ? [
          {
            id: 'product_type_id',
            header: 'Parent Type',
            cell: (row: Reference) => (
              <span className="inline-flex items-center rounded-lg bg-muted px-2 py-0.5 text-xs text-foreground font-medium">
                {row.product_type_id
                  ? parentMap.get(row.product_type_id) || 'None'
                  : 'None'}
              </span>
            ),
          },
        ]
      : []),
    {
      id: 'is_active',
      header: 'Status',
      accessorKey: 'is_active',
      sortable: true,
      cell: (row) => (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            row.is_active
              ? 'bg-primary/10 text-primary border border-primary/20'
              : 'bg-muted text-muted-foreground'
          }`}
        >
          {row.is_active ? (
            <>
              <CheckCircle2 size={12} /> Active
            </>
          ) : (
            <>
              <XCircle size={12} /> Inactive
            </>
          )}
        </span>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      align: 'right',
      cell: (row) => {
        if (!canUpdate) return null;
        return (
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => edit(row)}
              className="rounded-lg p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              title={`Edit ${row.name_en}`}
            >
              <Pencil size={15} />
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  try {
                    const result = await toggleReference({
                      module,
                      id: row.id,
                      active: !row.is_active,
                    });
                    if (result.error) toast.error(result.error);
                    else {
                      toast.success(
                        `${row.name_en} ${row.is_active ? 'deactivated' : 'activated'}`,
                      );
                      router.refresh();
                    }
                  } catch {
                    toast.error('Unable to change this record.');
                  }
                })
              }
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                row.is_active
                  ? 'text-red-600 hover:bg-red-50'
                  : 'text-primary hover:bg-primary/10'
              }`}
            >
              {row.is_active ? 'Deactivate' : 'Activate'}
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            {referenceModules[module]}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Manage your store&apos;s {referenceModules[module].toLowerCase()}.
          </p>
        </div>
        {canCreate && (
          <Button
            onClick={() => edit()}
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-xs"
          >
            <Plus size={16} />
            Add {referenceModules[module].slice(0, -1)}
          </Button>
        )}
      </div>

      {/* Shared DataTable component */}
      <DataTable
        data={rows}
        columns={columns}
        searchPlaceholder={`Search ${referenceModules[module].toLowerCase()}...`}
        emptyMessage={`No ${referenceModules[module].toLowerCase()} found.`}
      />

      {/* Popup Modal replacing Drawer */}
      <Modal
        open={open}
        onOpenChange={setOpen}
        title={
          editing
            ? `Edit ${referenceModules[module].slice(0, -1)}`
            : `Add ${referenceModules[module].slice(0, -1)}`
        }
        description="Names are presented to customers in English and Arabic."
        size="md"
      >
        <form
          key={editing?.id ?? 'new'}
          className="space-y-4 pt-1"
          action={(form) =>
            startTransition(async () => {
              try {
                const result = await saveReference({
                  module,
                  id: editing?.id,
                  data: {
                    name_en: form.get('name_en'),
                    name_ar: form.get('name_ar'),
                    ...(module === 'product_type_details'
                      ? { product_type_id: parent }
                      : {}),
                  },
                });
                if (result.error) toast.error(result.error);
                else {
                  toast.success('Record saved successfully.');
                  setOpen(false);
                  router.refresh();
                }
              } catch {
                toast.error(
                  'Unable to save. Check your permissions and connection.',
                );
              }
            })
          }
        >
          <label className="block space-y-1.5 text-sm font-medium text-foreground">
            <span>
              English Name <span className="text-primary">*</span>
            </span>
            <Input
              name="name_en"
              defaultValue={editing?.name_en}
              required
              maxLength={120}
              placeholder="e.g. Starville, 100ml, Hair Serum"
              className="rounded-xl border-border focus:border-primary focus:ring-primary/20"
            />
          </label>

          <label className="block space-y-1.5 text-sm font-medium text-foreground font-arabic">
            <span>
              Arabic Name <span className="text-primary">*</span>
            </span>
            <Input
              name="name_ar"
              defaultValue={editing?.name_ar}
              required
              maxLength={120}
              dir="rtl"
              lang="ar"
              placeholder="مثال: ستارفيل، 100 مل، سيروم شعر"
              className="rounded-xl border-border focus:border-primary focus:ring-primary/20 font-arabic"
            />
          </label>

          {module === 'product_type_details' && (
            <SearchableSelect
              label="Parent Product Type"
              required
              placeholder="Select parent product type"
              value={parent}
              onChange={setParent}
              options={parents
                .filter((p) => p.is_active || p.id === parent)
                .map((p) => ({
                  value: p.id,
                  label: p.name_en + (p.is_active ? '' : ' (inactive)'),
                }))}
            />
          )}

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-border mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="rounded-xl border-border"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={pending}
              className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-xs"
            >
              {pending ? 'Saving…' : 'Save Record'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
