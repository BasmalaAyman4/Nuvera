'use client';
import { RichTextEditor } from '@/components/forms/rich-text-editor';
import { contentFields, type ProductDraftValues } from '../../draft';
export function ProductContent({
  value,
  onChange,
}: {
  value: ProductDraftValues['content'];
  onChange: (value: ProductDraftValues['content']) => void;
}) {
  return (
    <div className="space-y-6">
      {contentFields.map((field) => (
        <section
          key={field.key}
          className="space-y-4 border-b border-border pb-6"
        >
          {(['en', 'ar'] as const).map((locale) => {
            const key = `${field.key}_${locale}` as const;
            return (
              <RichTextEditor
                key={key}
                label={`${field.label} (${locale === 'en' ? 'English' : 'Arabic'})`}
                dir={locale === 'ar' ? 'rtl' : 'ltr'}
                value={value[key]}
                onChange={(text) => onChange({ ...value, [key]: text })}
              />
            );
          })}
        </section>
      ))}
    </div>
  );
}
