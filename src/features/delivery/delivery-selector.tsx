'use client';
import { useRef, useState, useTransition } from 'react';
import { SearchableSelect } from '@/components/forms/searchable-select';
import { quoteDelivery } from './actions';
export type DeliveryLocation = {
  id: string;
  name_en: string;
  name_ar: string;
  governorate_id?: string;
};
export function DeliverySelector({
  locale,
  governorates,
  areas,
}: {
  locale: string;
  governorates: DeliveryLocation[];
  areas: DeliveryLocation[];
}) {
  const ar = locale === 'ar';
  const [parent, setParent] = useState('');
  const [area, setArea] = useState('');
  const [fee, setFee] = useState<number | null>(null);
  const [error, setError] = useState(false);
  const [pending, start] = useTransition();
  const request = useRef(0);
  return (
    <div className="space-y-5 rounded-2xl border border-border bg-white p-6 sm:p-8">
      {!governorates.length && (
        <p className="text-sm text-muted-foreground">
          {ar
            ? 'مناطق التوصيل غير متاحة حاليًا.'
            : 'Delivery locations are not available yet.'}
        </p>
      )}
      <SearchableSelect
        label={ar ? 'المحافظة' : 'Governorate'}
        options={governorates.map((g) => ({
          value: g.id,
          label: ar ? g.name_ar : g.name_en,
        }))}
        value={parent}
        onChange={(value) => {
          request.current++;
          setParent(value);
          setArea('');
          setFee(null);
          setError(false);
        }}
      />
      <SearchableSelect
        label={ar ? 'المدينة / المنطقة' : 'City / area'}
        disabled={!parent}
        options={areas
          .filter((a) => a.governorate_id === parent)
          .map((a) => ({ value: a.id, label: ar ? a.name_ar : a.name_en }))}
        value={area}
        onChange={(value) => {
          setArea(value);
          setFee(null);
          setError(false);
          const current = ++request.current;
          start(async () => {
            try {
              const result = await quoteDelivery({
                governorate_id: parent,
                area_id: value,
              });
              if (request.current !== current) return;
              if (result.error) {
                setError(true);
                return;
              }
              setFee(result.fee ?? null);
            } catch {
              if (request.current === current) setError(true);
            }
          });
        }}
      />
      <div
        aria-live="polite"
        className="min-h-16 rounded-xl bg-muted p-4 text-sm"
      >
        {pending ? (
          ar ? (
            'جاري حساب التوصيل…'
          ) : (
            'Checking delivery…'
          )
        ) : error ? (
          ar ? (
            'المنطقة غير متاحة حاليًا، اختاري مرة أخرى.'
          ) : (
            'This location is currently unavailable. Please select again.'
          )
        ) : fee !== null ? (
          <>
            <p className="font-semibold">
              {ar ? 'سعر التوصيل الأساسي: ' : 'Base delivery fee: '}
              {new Intl.NumberFormat(ar ? 'ar-EG' : 'en-EG', {
                style: 'currency',
                currency: 'EGP',
              }).format(fee)}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              {ar
                ? 'عروض الشحن تُحتسب عند إتمام الطلب. اختيار المنطقة هنا لا ينشئ طلبًا.'
                : 'Shipping offers are calculated during checkout. Selecting a location here does not place an order.'}
            </p>
          </>
        ) : ar ? (
          'اختاري المحافظة والمنطقة لعرض سعر التوصيل.'
        ) : (
          'Choose your governorate and area to see the delivery fee.'
        )}
      </div>
    </div>
  );
}
