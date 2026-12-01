'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Modal } from '@/components/ui/modal';
import { FormField } from '@/components/forms/form-field';
import {
  SearchableSelect,
  MultiSelect,
  type Option,
} from '@/components/forms/searchable-select';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable } from '@/components/shared/data-table';
export type RecordField = {
  key: string;
  label: string;
  type?:
    | 'text'
    | 'number'
    | 'checkbox'
    | 'datetime-local'
    | 'select'
    | 'email'
    | 'multi-select';
  showWhen?: { field: string; value: string };
  hint?: string;
  step?: string;
  options?: Option[];
  required?: boolean;
  maxLength?: number;
};
export type ManagedRow = {
  id: string;
  [key: string]: string | number | boolean | string[] | null;
};
export function RecordManager({
  saveAction,
  addLabel,
  extraColumns = [],
  title,
  description,
  fields,
  rows,
  defaults,
  canEdit = true,
  singleton = false,
}: {
  saveAction: (
    input: unknown,
  ) => Promise<{ error?: string; success?: boolean }>;
  addLabel?: string;
  extraColumns?: { key: string; label: string }[];
  title: string;
  description: string;
  fields: RecordField[];
  rows: ManagedRow[];
  defaults: Omit<ManagedRow, 'id'>;
  canEdit?: boolean;
  singleton?: boolean;
}) {
  const [editing, setEditing] = useState<Record<
    string,
    string | number | boolean | string[] | null
  > | null>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState('');
  const router = useRouter();
  function open(
    row: Record<string, string | number | boolean | string[] | null>,
  ) {
    const values = { ...row };
    for (const f of fields)
      if (f.type === 'datetime-local' && values[f.key]) {
        const date = new Date(String(values[f.key]));
        values[f.key] = new Date(
          date.getTime() - date.getTimezoneOffset() * 60000,
        )
          .toISOString()
          .slice(0, 16);
      }
    setEditing(values);
    setError('');
  }
  return (
    <>
      <PageHeader
        title={title}
        description={description}
        action={
          canEdit && (!singleton || !rows.length) ? (
            <Button onClick={() => open(defaults)}>
              {addLabel ??
                (singleton
                  ? 'Add settings'
                  : title === 'Vendors'
                    ? 'Add vendor'
                    : title === 'Discounts'
                      ? 'Add discount'
                      : 'Add shipping offer')}
            </Button>
          ) : undefined
        }
      />
      <DataTable
        data={rows}
        searchPlaceholder={`Search ${title.toLowerCase()}…`}
        columns={[
          {
            id: 'name',
            header: singleton ? 'Settings' : 'Name',
            cell: (row) =>
              String(row.name ?? row.name_en ?? 'Loyalty point options'),
          },
          ...extraColumns.map((column) => ({
            id: column.key,
            header: column.label,
            cell: (row: ManagedRow) => String(row[column.key] ?? '—'),
          })),
          {
            id: 'status',
            header: 'Status',
            cell: (row) => (row.is_active ? 'Active' : 'Inactive'),
          },
          {
            id: 'actions',
            header: 'Actions',
            cell: (row) =>
              canEdit ? (
                <Button variant="ghost" onClick={() => open(row)}>
                  Edit
                </Button>
              ) : null,
          },
        ]}
      />
      <Modal
        open={editing !== null}
        onOpenChange={(open) => {
          if (!pending && !open) setEditing(null);
        }}
        title={`Edit ${title.toLowerCase()}`}
        description={description}
        size="3xl"
      >
        {editing && (
          <form
            className="space-y-5"
            onSubmit={(event) => {
              event.preventDefault();
              const values = { ...editing };
              for (const f of fields) {
                if (f.type === 'datetime-local')
                  values[f.key] = new Date(String(values[f.key])).toISOString();
                if (f.type === 'select' && !values[f.key]) values[f.key] = null;
              }
              start(async () => {
                try {
                  const result = await saveAction(values);
                  if (result.error) {
                    setError(result.error);
                    return;
                  }
                  setEditing(null);
                  router.refresh();
                } catch {
                  setError('Could not save. Please try again.');
                }
              });
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              {fields
                .filter(
                  (f) =>
                    !f.showWhen ||
                    editing[f.showWhen.field] === f.showWhen.value,
                )
                .map((f) =>
                  f.type === 'checkbox' ? (
                    <label
                      key={f.key}
                      className="flex items-center gap-2 text-sm"
                    >
                      <Checkbox
                        disabled={pending}
                        checked={Boolean(editing[f.key])}
                        onChange={(e) =>
                          setEditing({ ...editing, [f.key]: e.target.checked })
                        }
                      />
                      {f.label}
                    </label>
                  ) : f.type === 'multi-select' ? (
                    <MultiSelect
                      key={f.key}
                      label={f.label}
                      options={f.options ?? []}
                      values={
                        Array.isArray(editing[f.key])
                          ? (editing[f.key] as string[])
                          : []
                      }
                      onChange={(value) =>
                        setEditing({ ...editing, [f.key]: value })
                      }
                      disabled={pending}
                    />
                  ) : f.type === 'select' ? (
                    <SearchableSelect
                      key={f.key}
                      label={f.label}
                      options={f.options ?? []}
                      value={String(editing[f.key] ?? '')}
                      onChange={(value) =>
                        setEditing({ ...editing, [f.key]: value })
                      }
                      disabled={pending}
                      required={f.required}
                    />
                  ) : (
                    <FormField
                      key={f.key}
                      label={f.label}
                      hint={f.hint}
                      required={f.required}
                    >
                      {(props) => (
                        <Input
                          {...props}
                          disabled={pending}
                          required={f.required}
                          maxLength={f.maxLength}
                          type={f.type ?? 'text'}
                          dir={f.key.endsWith('_ar') ? 'rtl' : undefined}
                          min={f.type === 'number' ? 0 : undefined}
                          step={f.step ?? '0.01'}
                          value={String(editing[f.key] ?? '')}
                          onChange={(e) =>
                            setEditing({ ...editing, [f.key]: e.target.value })
                          }
                        />
                      )}
                    </FormField>
                  ),
                )}
            </div>
            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={() => setEditing(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? 'Saving…' : 'Save'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
