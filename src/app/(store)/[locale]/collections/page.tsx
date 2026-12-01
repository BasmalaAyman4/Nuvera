import Link from 'next/link';
import { StoreShell } from '@/components/layouts/store-shell';
import { FeaturedCollections } from '@/features/storefront/components/featured-collections';
export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return (
    <StoreShell locale={locale} path="/collections">
      <main className="py-10">
        <h1 className="mx-auto max-w-7xl px-[6%] text-3xl font-semibold">
          {locale === 'ar' ? 'مجموعات العناية' : 'Care collections'}
        </h1>
        <FeaturedCollections locale={locale} />
        <div className="text-center">
          <Link
            className="inline-flex min-h-11 items-center rounded-xl bg-primary px-6 text-sm text-white"
            href={`/${locale}/products`}
          >
            {locale === 'ar' ? 'كل المنتجات' : 'Shop all products'}
          </Link>
        </div>
      </main>
    </StoreShell>
  );
}
