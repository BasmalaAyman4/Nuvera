'use client';
import { useState } from 'react';
import Image from 'next/image';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import type { ImagePreview } from '@/types/media';
import { FormField } from './form-field';
export function ImagePicker({
  images,
  onChange,
}: {
  images: ImagePreview[];
  onChange: (images: ImagePreview[]) => void;
}) {
  const [loading, setLoading] = useState(false);
  async function select(files: File[]) {
    if (files.length + images.length > 10) {
      toast.error('Choose up to 10 images per variant.');
      return;
    }
    if (
      files.some(
        (f) =>
          !['image/jpeg', 'image/png', 'image/webp'].includes(f.type) ||
          f.size > 2 * 1024 * 1024,
      )
    ) {
      toast.error('Choose JPEG, PNG or WebP images, up to 2 MB each.');
      return;
    }
    setLoading(true);
    try {
      const next = await Promise.all(
        files.map(
          (file) =>
            new Promise<ImagePreview>((resolve, reject) => {
              const reader = new FileReader();
              reader.onerror = () => reject(new Error('Unable to read image.'));
              reader.onload = () =>
                resolve({
                  id: crypto.randomUUID(),
                  url: String(reader.result),
                  name: file.name,
                  isPrimary: false,
                });
              reader.readAsDataURL(file);
            }),
        ),
      );
      onChange(
        [...images, ...next].map((image, index) => ({
          ...image,
          isPrimary: images.length === 0 ? index === 0 : image.isPrimary,
        })),
      );
    } catch {
      toast.error('Could not read the selected images.');
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="space-y-4">
      <FormField
        label="Variant images"
        hint="Uploaded when the product is saved · JPEG, PNG or WebP · up to 10 images, 2 MB each"
      >
        {(props) => (
          <input
            {...props}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={loading}
            className="block w-full text-sm file:me-3 file:rounded-lg file:border-0 file:bg-muted file:px-3 file:py-2"
            onChange={(e) => {
              void select(Array.from(e.target.files ?? []));
              e.target.value = '';
            }}
          />
        )}
      </FormField>
      <div className="grid grid-cols-2 gap-3">
        {images.map((image, index) => (
          <div key={image.id} className="rounded-xl border border-border p-3">
            <Image
              src={image.url}
              alt={image.name}
              width={160}
              height={120}
              unoptimized
              className="h-28 w-full rounded-lg object-contain"
            />
            <p className="my-2 truncate text-xs">{image.name}</p>
            <div className="flex flex-wrap gap-1">
              <Button
                variant="ghost"
                className="p-1 text-xs"
                onClick={() =>
                  onChange(
                    images.map((i) => ({ ...i, isPrimary: i.id === image.id })),
                  )
                }
              >
                {image.isPrimary ? 'Primary' : 'Set primary'}
              </Button>
              <Button
                variant="ghost"
                className="p-1 text-xs"
                disabled={index === 0}
                aria-label={`Move ${image.name} earlier`}
                onClick={() => {
                  const next = [...images];
                  [next[index - 1], next[index]] = [
                    next[index],
                    next[index - 1],
                  ];
                  onChange(next);
                }}
              >
                ←
              </Button>
              <Button
                variant="ghost"
                className="p-1 text-xs"
                onClick={() => {
                  const next = images.filter((i) => i.id !== image.id);
                  onChange(
                    next.map((i, n) => ({
                      ...i,
                      isPrimary: image.isPrimary ? n === 0 : i.isPrimary,
                    })),
                  );
                }}
              >
                Remove
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
