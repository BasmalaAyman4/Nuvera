import { BrandSection } from '@/features/storefront/components/brand-section';
import { HomeProductSections } from '@/features/storefront/components/home-product-sections';
import { setRequestLocale } from 'next-intl/server';
import { FeaturedCollections } from '@/features/storefront/components/featured-collections';
import { StoreShell } from '@/components/layouts/store-shell';
import { StoreHero } from '@/features/storefront/components/store-hero';
export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <StoreShell locale={locale}>
      <main>
        <StoreHero locale={locale} />
        <FeaturedCollections locale={locale} />
        <BrandSection locale={locale} />
        <HomeProductSections locale={locale} />
      </main>
    </StoreShell>
  );
}
