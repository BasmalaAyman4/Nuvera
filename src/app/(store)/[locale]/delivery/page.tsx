import { setRequestLocale } from 'next-intl/server';
import { createPublicClient } from '@/lib/supabase/public';
import { StoreShell } from '@/components/layouts/store-shell';
import { DeliverySelector } from '@/features/delivery/delivery-selector';
export default async function DeliveryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const ar = locale === 'ar';
  const client = createPublicClient();
  const [parents, areas] = await Promise.all([
    client
      .from('governorates')
      .select('id,name_en,name_ar')
      .eq('is_active', true)
      .order('name_en'),
    client
      .from('delivery_areas')
      .select('id,name_en,name_ar,governorate_id')
      .eq('is_active', true)
      .order('name_en'),
  ]);
  if (parents.error || areas.error)
    throw new Error('Unable to load delivery locations.');
  const ids = new Set(parents.data.map((p) => p.id));
  return (
    <StoreShell locale={locale} path="/delivery">
      <main className="mx-auto max-w-2xl px-5 py-12">
        <h1 className="mb-3 text-3xl font-semibold">
          {ar ? 'التوصيل لمنطقتك' : 'Delivery to your area'}
        </h1>
        <p className="mb-8 text-sm leading-relaxed text-muted-foreground">
          {ar
            ? 'اختاري محافظتك، وبعدها المدينة أو المنطقة التابعة لها.'
            : 'Select your governorate, then choose one of its cities or areas.'}
        </p>
        <DeliverySelector
          locale={locale}
          governorates={parents.data}
          areas={areas.data.filter((a) => ids.has(a.governorate_id))}
        />
      </main>
    </StoreShell>
  );
}
