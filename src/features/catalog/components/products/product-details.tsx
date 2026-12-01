'use client';
import { useState } from 'react';
import Image from 'next/image';
import { ChoiceGroup } from '@/components/forms/choice-group';
import { RichText } from '@/components/shared/rich-text';
import { contentFields } from '../../draft';
import type { ProductItem } from '../../product-types';
export function ProductDetails({ product }: { product: ProductItem }) {
  const [locale, setLocale] = useState<'en' | 'ar'>('en');
  return (
    <div className="space-y-6">
      <ChoiceGroup
        label="Content language"
        value={locale}
        onChange={setLocale}
        options={[
          { value: 'en', label: 'English' },
          { value: 'ar', label: 'العربية' },
        ]}
      />
      <p className="text-sm text-muted-foreground">
        {product.brand_name} · {product.category} · {product.price_display} EGP
      </p>
      {contentFields.map((field) => (
        <section key={field.key} className="space-y-3">
          <h3 className="font-semibold">{field.label}</h3>
          {product[`${field.key}_${locale}`] ? (
            <RichText
              html={product[`${field.key}_${locale}`]}
              dir={locale === 'ar' ? 'rtl' : 'ltr'}
            />
          ) : (
            <p className="text-sm text-muted-foreground">No content yet.</p>
          )}
        </section>
      ))}
      <section>
        <h3 className="mb-4 font-semibold">Sizes & images</h3>
        {product.variants.map((variant) => (
          <div
            key={variant.id}
            className="mb-4 rounded-xl border border-border p-4"
          >
            <p className="text-sm font-medium">
              {variant.sizeName} · {variant.sku} · {variant.price.toFixed(2)}{' '}
              EGP
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              {variant.images.map((image) => (
                <Image
                  key={image.id}
                  src={image.url}
                  alt={image.name}
                  width={96}
                  height={96}
                  unoptimized
                  className="h-24 w-24 rounded-xl border border-border object-contain"
                />
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
