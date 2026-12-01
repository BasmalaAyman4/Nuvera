'use client';

import { useState, useTransition } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Plus, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/status-badge';
import { FormField } from '@/components/forms/form-field';
import { SingleImageField } from '@/components/forms/single-image-field';
import {
  supportsReferenceImage,
  referenceImageUrl,
  referenceImageMaxBytes,
  referenceImageTypes,
} from '../reference-image';
import { Input } from '@/components/ui/input';
import { SearchableSelect } from '@/components/forms/searchable-select';
import { DataTable, type ColumnDef } from '@/components/shared/data-table';
import { PageHeader } from '@/components/shared/page-header';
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
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const hasImage = supportsReferenceImage(module);
  const [pending, startTransition] = useTransition();

  function edit(row?: Reference) {
    setEditing(row);
    setParent(row?.product_type_id ?? '');
    setImageFile(null);
    setRemoveImage(false);
    setOpen(true);
  }

  // Parent map for product type details
  const parentMap = new Map(parents.map((p) => [p.id, p.name_en]));

  // Table columns definition for DataTable
  const columns: ColumnDef<Reference>[] = [
    ...(hasImage
      ? [
          {
            id: 'image',
            header: 'Image',
            cell: (row: Reference) => {
              const url = referenceImageUrl(row.image_path);
              return url ? (
                <Image
                  src={url}
                  alt={row.name_en}
                  width={48}
                  height={48}
                  unoptimized
                  className="h-12 w-12 rounded-lg border border-border bg-white object-contain"
                />
              ) : (
                <span className="text-xs text-muted-foreground">No image</span>
              );
            },
          },
        ]
      : []),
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
        <span
          className="text-foreground font-medium font-arabic"
          lang="ar"
          dir="rtl"
        >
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
      cell: (row) => <StatusBadge active={row.is_active} />,
    },
    {
      id: 'actions',
      header: 'Actions',
      align: 'right',
      cell: (row) => {
        if (!canUpdate) return null;
        return (
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="unstyled"
              type="button"
              onClick={() => edit(row)}
              className="rounded-lg p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              title={`Edit ${row.name_en}`}
            >
              <Pencil size={15} />
            </Button>
            <Button
              variant="unstyled"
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
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={`CATALOG SETUP / ${referenceModules[module].toUpperCase()}`}
        title={referenceModules[module]}
        description={`Manage ${referenceModules[module].toLowerCase()} individually in dedicated views.`}
        action={
          canCreate ? (
            <Button
              onClick={() => edit()}
              className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-xs"
            >
              <Plus size={16} />
              Add {referenceModules[module].slice(0, -1)}
            </Button>
          ) : undefined
        }
      />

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
                const media = new FormData();
                if (imageFile) media.set('image', imageFile);
                const result = await saveReference(
                  {
                    module,
                    id: editing?.id,
                    removeImage,
                    data: {
                      name_en: form.get('name_en'),
                      name_ar: form.get('name_ar'),
                      ...(module === 'product_type_details'
                        ? { product_type_id: parent }
                        : {}),
                    },
                  },
                  media,
                );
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
          {hasImage && (
            <SingleImageField
              label={module === 'brands' ? 'Brand image' : 'Product type image'}
              currentUrl={referenceImageUrl(editing?.image_path)}
              file={imageFile}
              removed={removeImage}
              onChange={(file, removed) => {
                setImageFile(file);
                setRemoveImage(removed);
              }}
              disabled={pending}
              maxBytes={referenceImageMaxBytes}
              accept={referenceImageTypes}
            />
          )}
          {(['en', 'ar'] as const).map((locale) => (
            <FormField
              key={locale}
              label={locale === 'en' ? 'English name' : 'Arabic name'}
              required
            >
              {(props) => (
                <Input
                  {...props}
                  name={`name_${locale}`}
                  defaultValue={editing?.[`name_${locale}`]}
                  required
                  maxLength={120}
                  lang={locale}
                  dir={locale === 'ar' ? 'rtl' : 'ltr'}
                />
              )}
            </FormField>
          ))}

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
