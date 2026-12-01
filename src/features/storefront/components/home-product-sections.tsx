import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { createPublicClient } from '@/lib/supabase/public';
import { getStoreProducts } from '../product-listing';
import { ProductCard } from './product-card';

async function loadSections() {
  const client = createPublicClient();
  const sections = await client
    .from('homepage_product_sections')
    .select('*')
    .eq('is_active', true)
    .order('sort_order')
    .order('id')
    .limit(8);
  if (sections.error)
    throw new Error('Unable to load homepage product sections.');
  const ranked = await Promise.all(
    sections.data.map(async (section) => {
      const result = await client.rpc('get_section_products', {
        section_id: section.id,
      });
      if (result.error) throw new Error('Unable to load section products.');
      return { ...section, ids: result.data };
    }),
  );
  const ids = [...new Set(ranked.flatMap((s) => s.ids))];
  const chunks = Array.from(
    { length: Math.ceil(ids.length / 24) },
    (_, index) => ids.slice(index * 24, index * 24 + 24),
  );
  const batches = await Promise.all(
    chunks.map((batch) => getStoreProducts([], 1, batch)),
  );
  const products = new Map(
    batches.flatMap((batch) => batch.products).map((p) => [p.id, p]),
  );
  return { ranked, products };
}

export async function HomeProductSections({ locale }: { locale: string }) {
  const data = await loadSections().catch((error: unknown) => {
    console.error(
      'Homepage product sections unavailable:',
      error instanceof Error ? error.message : 'Unknown failure',
    );
    return null;
  });
  if (!data) {
    return (
      <p
        role="status"
        className="mx-auto max-w-7xl px-5 py-10 text-center text-sm text-muted-foreground sm:px-8"
      >
        {locale === 'ar'
          ? 'المنتجات غير متاحة مؤقتًا. يرجى إعادة تحميل الصفحة بعد قليل.'
          : 'Products are temporarily unavailable. Please refresh the page shortly.'}
      </p>
    );
  }
  const { ranked, products } = data;
  const ar = locale === 'ar';
  return ranked.map((section) => {
    const items = section.ids.flatMap((id) =>
      products.has(id) ? [products.get(id)!] : [],
    );
    if (!items.length) return null;
    return (
      <section
        key={section.id}
        aria-labelledby={`section-${section.id}`}
        className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14"
      >
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-widest text-primary uppercase">
              {ar ? 'اكتشفي نوفيرا' : 'Discover Nuvéra'}
            </p>
            <h2
              id={`section-${section.id}`}
              className="text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              {ar ? section.name_ar : section.name_en}
            </h2>
          </div>
          <Link
            href={`/${locale}/products`}
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary"
          >
            {ar ? 'تسوقي المجموعة' : 'Explore the collection'}
            <ArrowRight
              size={16}
              aria-hidden="true"
              className="rtl:rotate-180"
            />
          </Link>
        </div>
        <div className="grid grid-cols-1 items-start gap-3 min-[360px]:grid-cols-2 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} locale={locale} />
          ))}
        </div>
      </section>
    );
  });
}
