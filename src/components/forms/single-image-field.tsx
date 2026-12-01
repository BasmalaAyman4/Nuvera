'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from './form-field';

export function SingleImageField({
  label,
  currentUrl,
  file,
  removed,
  onChange,
  disabled,
  maxBytes,
  accept,
}: {
  label: string;
  currentUrl?: string;
  file: File | null;
  removed: boolean;
  onChange: (file: File | null, removed: boolean) => void;
  disabled?: boolean;
  maxBytes: number;
  accept: readonly string[];
}) {
  const [preview, setPreview] = useState<string>();
  const [error, setError] = useState<string>();
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);
  const src = file ? preview : removed ? undefined : currentUrl;
  return (
    <div className="space-y-3 rounded-xl border border-border p-4">
      {src && (
        <Image
          src={src}
          alt={`${label} preview`}
          width={120}
          height={120}
          unoptimized
          className="h-28 w-28 rounded-lg border border-border bg-white object-contain"
        />
      )}
      <FormField
        label={label}
        error={error}
        hint={`Optional · JPEG, PNG or WebP · up to ${maxBytes / 1024 / 1024} MB. Saved when you save the record.`}
      >
        {(props) => (
          <Input
            {...props}
            type="file"
            accept={accept.join(',')}
            disabled={disabled}
            onChange={(event) => {
              const selected = event.target.files?.[0];
              event.target.value = '';
              if (!selected) return;
              if (
                !accept.includes(selected.type) ||
                selected.size === 0 ||
                selected.size > maxBytes
              ) {
                setError('Choose a supported image within the size limit.');
                return;
              }
              setError(undefined);
              setPreview(URL.createObjectURL(selected));
              onChange(selected, false);
            }}
          />
        )}
      </FormField>
      {(file || (!removed && currentUrl)) && (
        <Button
          variant="outline"
          disabled={disabled}
          onClick={() => {
            setError(undefined);
            onChange(null, true);
          }}
        >
          Remove image
        </Button>
      )}
      {(file || removed) && currentUrl && (
        <Button
          variant="ghost"
          disabled={disabled}
          onClick={() => {
            setError(undefined);
            onChange(null, false);
          }}
        >
          Keep current image
        </Button>
      )}
    </div>
  );
}
