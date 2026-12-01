import { ProductCard } from '@/features/storefront/components/product-card';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Sprout } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { StoreShell } from '@/components/layouts/store-shell';
import { Button } from '@/components/ui/button';
import { getHomepageContent } from '@/features/content/queries';
import {
  parseCollectionId,
  parseTypeIds,
} from '@/features/storefront/collection-filter';
import { getStoreProducts } from '@/features/storefront/product-listing';

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const ar = locale === 'ar';
  const t = await getTranslations({ locale, namespace: 'store' });
  const collectionId = parseCollectionId(sp.collection);
  const collection = collectionId
    ? (await getHomepageContent()).find(
        (row) => row.id === collectionId && row.kind === 'card',
      )
    : undefined;
  if (sp.collection !== undefined && !collection) notFound();
  const typeIds = collection?.product_type_ids ?? parseTypeIds(sp.types);
  if (sp.types !== undefined && !typeIds.length) notFound();
  const rawPage = Number(sp.page ?? 1);
  const page =
    Number.isInteger(rawPage) && rawPage > 0 && rawPage <= 10000 ? rawPage : 1;
  const { products, count } = await getStoreProducts(typeIds, page);
  const title = collection
    ? ar
      ? collection.name_ar
      : collection.name_en
    : t('collection');
  const description = collection
    ? ar
      ? collection.description_ar
      : collection.description_en
    : '';
  const query = new URLSearchParams();
  if (collection) query.set('collection', collection.id);
  else if (typeIds.length) query.set('types', typeIds.join(','));
  const pageHref = (next: number) => {
    const value = new URLSearchParams(query);
    value.set('page', String(next));
    return `/${locale}/products?${value}`;
  };
  return (
    <StoreShell
      locale={locale}
      path={`/products${query.size ? `?${query}` : ''}`}
    >
      <main className="mx-auto max-w-6xl px-6 py-14">
        <p className="text-xs tracking-[.2em] text-primary uppercase">
          {t('tagline')}
        </p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-5xl">{title}</h1>
        {description && (
          <p className="mt-4 max-w-2xl text-muted-foreground">{description}</p>
        )}
        {typeIds.length > 0 && (
          <Button asChild variant="outline" className="mt-5 rounded-full">
            <Link href={`/${locale}/products`}>{t('browseAll')}</Link>
          </Button>
        )}
        {!products.length ? (
          <section className="my-12 rounded-[2rem] border border-primary/15 bg-white/50 px-6 py-20 text-center">
            <Sprout
              className="mx-auto mb-6 text-primary"
              size={40}
              strokeWidth={1}
            />
            <h2 className="text-3xl">
              {typeIds.length ? t('filterEmpty') : t('empty')}
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted-foreground">
              {typeIds.length
                ? t('filterEmptyDescription')
                : t('emptyDescription')}
            </p>
          </section>
        ) : (
          <section
            className="my-8 grid grid-cols-1 items-start gap-3 min-[360px]:grid-cols-2 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4"
            aria-label={title}
          >
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                locale={locale}
                priority={index < 2}
              />
            ))}
          </section>
        )}
        {(page > 1 || count > page * 24) && (
          <nav
            aria-label={ar ? 'صفحات المنتجات' : 'Product pages'}
            className="flex justify-center gap-4"
          >
            {page > 1 && (
              <Button asChild variant="outline">
                <Link href={pageHref(page - 1)}>
                  {ar ? 'السابق' : 'Previous'}
                </Link>
              </Button>
            )}
            {count > page * 24 && (
              <Button asChild variant="outline">
                <Link href={pageHref(page + 1)}>{ar ? 'التالي' : 'Next'}</Link>
              </Button>
            )}
          </nav>
        )}
      </main>
    </StoreShell>
  );
}
