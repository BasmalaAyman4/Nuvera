import { WaveEdge } from '@/components/shared/wave-edge';
import { getTranslations } from 'next-intl/server';
import { getHomepageContent } from '@/features/content/queries';
import { contentImage } from '@/features/content/media';
import { ProductShowcase } from './product-showcase';

export async function StoreHero({ locale }: { locale: string }) {
  const rows = await getHomepageContent();
  const products = rows
    .filter((row) => row.kind === 'hero')
    .flatMap((row) => {
      const image = contentImage(row.image_path);
      return image
        ? [
            {
              id: row.id,
              name: row.name_en,
              ar: row.name_ar,
              description: row.description_en,
              descriptionAr: row.description_ar,
              cta: row.cta_en,
              ctaAr: row.cta_ar,
              image,
            },
          ]
        : [];
    });
  if (!products.length) return null;
  const t = await getTranslations({ locale, namespace: 'store' });
  return (
    <section
      className="relative isolate mx-auto overflow-hidden bg-cream px-[6%] pt-7 pb-[130px] lg:pt-11 lg:pb-[132px]"
      aria-labelledby="store-hero-title"
    >
      <ProductShowcase locale={locale} products={products} />

      <div className="absolute inset-x-[6%] bottom-[80px] flex justify-between gap-4 text-[8px] tracking-[.08em] text-primary uppercase sm:text-[9px] sm:tracking-[.18em]">
        <span>{t('heroCollection')}</span>
        <span>{t('tagline')}</span>
      </div>
      <WaveEdge className="absolute inset-x-0 -bottom-px h-14 text-background sm:h-20" />
    </section>
  );
}
