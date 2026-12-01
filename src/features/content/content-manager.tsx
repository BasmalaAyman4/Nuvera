'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { FormField } from '@/components/forms/form-field';
import { SingleImageField } from '@/components/forms/single-image-field';
import { MultiSelect, type Option } from '@/components/forms/searchable-select';
import { PageHeader } from '@/components/shared/page-header';
import { contentImage } from './media';
import { saveHomepageContent } from './actions';
import type { ContentInput, HomeContent } from './schema';

const labels: Record<string, string> = {
  hero: 'Hero slide',
  card: 'Collection card',
  collection_heading: 'Collection heading',
  brands_heading: 'Brands heading',
};

const fields = [
  ['name_en', 'English title', 140],
  ['name_ar', 'Arabic title', 140],
  ['description_en', 'English description / eyebrow', 600],
  ['description_ar', 'Arabic description / eyebrow', 600],
  ['cta_en', 'English button label', 80],
  ['cta_ar', 'Arabic button label', 80],
] as const;

interface Props {
  rows: HomeContent[];
  productTypes: Option[];
}

export function ContentManager({ rows, productTypes }: Props) {
  const [editing, setEditing] = useState<ContentInput | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState('');
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function open(row: ContentInput, path: string | null = null) {
    setEditing(row);
    setImage(path);
    setFile(null);
    setMessage('');
  }

  function add(kind: 'hero' | 'card') {
    open({
      kind,
      name_en: '',
      name_ar: '',
      description_en: '',
      description_ar: '',
      cta_en: 'Explore collection',
      cta_ar: 'اكتشفي المجموعة',
      sort_order: rows.filter((r) => r.kind === kind).length,
      is_active: false,
      revision: 1,
      product_type_ids: [],
    });
  }

  const source = contentImage(image);

  return (
    <>
      <PageHeader
        title="Homepage content"
        description="Edit the live homepage in English and Arabic. Save publishes active items immediately. Brand logos and names are managed under Catalog → Brands."
        action={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href="/admin/content/sections">Product sections</Link>
            </Button>
            <Button onClick={() => add('hero')}>Add hero slide</Button>
            <Button variant="outline" onClick={() => add('card')}>
              Add collection card
            </Button>
          </div>
        }
      />
      {editing ? (
        <form
          className="space-y-5 rounded-2xl border border-border bg-white p-6"
          onSubmit={(event) => {
            event.preventDefault();
            const media = new FormData();
            if (file) media.set('image', file);
            startTransition(async () => {
              try {
                const result = await saveHomepageContent(editing, media);
                if (result.error) {
                  setMessage(result.error);
                  return;
                }
                setEditing(null);
                setMessage('Saved. Your storefront now uses these changes.');
                router.refresh();
              } catch {
                setMessage('Unable to save. Check your access and try again.');
              }
            });
          }}
        >
          <h2 className="text-lg font-semibold">{labels[editing.kind]}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map(([key, label, max]) => (
              <FormField
                key={key}
                label={label}
                required={key.startsWith('name_')}
              >
                {(props) => (
                  <Input
                    {...props}
                    value={editing[key]}
                    maxLength={max}
                    required={key.startsWith('name_')}
                    dir={key.endsWith('_ar') ? 'rtl' : 'ltr'}
                    disabled={pending}
                    onChange={(event) =>
                      setEditing({ ...editing, [key]: event.target.value })
                    }
                  />
                )}
              </FormField>
            ))}
          </div>

          {/* Product types multi-select — only for collection cards */}
          {editing.kind === 'card' && productTypes.length > 0 && (
            <FormField
              label="Product types"
              hint="Select the product types in this collection. Visible collections need at least one type. Only published products appear on the website."
            >
              {() => (
                <MultiSelect
                  label="Product types in this collection"
                  placeholder="Choose product types…"
                  values={editing.product_type_ids}
                  onChange={(ids) =>
                    setEditing({ ...editing, product_type_ids: ids })
                  }
                  options={productTypes}
                  disabled={pending}
                />
              )}
            </FormField>
          )}

          {(editing.kind === 'hero' || editing.kind === 'card') && (
            <SingleImageField
              label="Homepage image"
              currentUrl={typeof source === 'string' ? source : source?.src}
              file={file}
              removed={false}
              onChange={(selected) => setFile(selected)}
              disabled={pending}
              maxBytes={2 * 1024 * 1024}
              accept={['image/jpeg', 'image/png', 'image/webp']}
            />
          )}

          <FormField label="Display order" hint="Lower numbers appear first.">
            {(props) => (
              <Input
                {...props}
                type="number"
                min={0}
                max={1000}
                value={editing.sort_order}
                disabled={pending}
                onChange={(event) =>
                  setEditing({
                    ...editing,
                    sort_order: Number(event.target.value),
                  })
                }
              />
            )}
          </FormField>

          <label className="flex items-center gap-2 text-sm">
            <Checkbox
              checked={editing.is_active}
              disabled={pending}
              onChange={(event) =>
                setEditing({ ...editing, is_active: event.target.checked })
              }
            />
            Visible on storefront
          </label>

          {message && (
            <p role="alert" className="text-sm text-red-700">
              {message}
            </p>
          )}

          <div className="flex gap-3">
            <Button type="submit" disabled={pending}>
              {pending ? 'Saving…' : 'Save content'}
            </Button>
            <Button
              variant="outline"
              type="button"
              disabled={pending}
              onClick={() => setEditing(null)}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <>
          {message && (
            <p role="status" className="mb-4 text-sm text-primary">
              {message}
            </p>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            {rows.map((row) => (
              <div
                key={row.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-border bg-white p-5"
              >
                <div>
                  <p className="text-xs text-muted-foreground">
                    {labels[row.kind]} · Order {row.sort_order} ·{' '}
                    {row.is_active ? 'Visible' : 'Hidden'}
                    {row.kind === 'card' && row.product_type_ids.length > 0 && (
                      <> · {row.product_type_ids.length} product type(s)</>
                    )}
                  </p>
                  <h2 className="mt-2 font-semibold">{row.name_en}</h2>
                  {row.kind === 'card' && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {row.product_type_ids
                        .map(
                          (id) =>
                            productTypes.find((type) => type.value === id)
                              ?.label ?? 'Inactive product type',
                        )
                        .join(' · ')}
                    </p>
                  )}
                  <p className="mt-1 text-sm text-muted-foreground" dir="rtl">
                    {row.name_ar}
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => open(row, row.image_path)}
                >
                  Edit
                </Button>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
