import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { getHomepageContent } from '@/features/content/queries';
import { getStoreBrands } from '../data/brands';
import { BrandCarousel } from './brand-carousel';
import { BrandTopWave, BrandBottomWave, BrandSilkOverlay } from './brand-waves';

export async function BrandSection({ locale }: { locale: string }) {
  const [brands, content] = await Promise.all([
    getStoreBrands(),
    getHomepageContent(),
  ]);
  const heading = content.find((row) => row.kind === 'brands_heading');
  if (!brands.length || !heading) return null;
  const ar = locale === 'ar';

  const eyebrow = ar
    ? heading.description_ar?.trim() || 'مستوحى من الطبيعة'
    : heading.description_en?.trim() || 'POWERED BY NATURE';

  const title = ar ? heading.name_ar : heading.name_en;

  const ctaText = ar
    ? heading.cta_ar?.trim() || 'استكشف المكونات'
    : heading.cta_en?.trim() || 'Explore Ingredients';

  return (
    <section
      aria-labelledby="brands-title"
      className="relative isolate overflow-hidden bg-gradient-to-r from-[#656a4c] via-[#777b5c] to-[#696e4f] px-[6%] py-10 sm:py-12 md:py-14"
    >
      {/* Top multi-layer organic wave */}
      <BrandTopWave />

      {/* Ambient lighting overlays */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_55%_42%,rgba(165,175,145,0.22),transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_70%_at_10%_50%,rgba(38,44,28,0.2),transparent_70%)]"
      />

      {/* Left side silk / contour ribbon overlay */}
      <BrandSilkOverlay />

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-6 lg:grid-cols-[0.8fr_1.5fr] lg:gap-8">
        <div className="max-w-md">
          <p className="text-[10px] font-semibold tracking-[0.18em] text-[#d8decb] uppercase sm:text-xs rtl:tracking-normal">
            {eyebrow}
          </p>
          <h2
            id="brands-title"
            className="mt-2 text-xl font-medium leading-snug tracking-tight text-[#fdfaf5] sm:text-2xl lg:text-[28px] font-serif rtl:font-arabic rtl:font-bold"
          >
            {title}
          </h2>
          <div className="mt-3.5 sm:mt-4">
            <Link
              href={`/${locale}/products`}
              className="group inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-medium text-[#2d3928] shadow-[0_2px_10px_rgba(0,0,0,0.1)] transition-all duration-300 hover:bg-[#f6f2e8] hover:shadow-[0_4px_16px_rgba(0,0,0,0.15)] active:scale-[0.98]"
            >
              <span>{ctaText}</span>
              {ar ? (
                <ArrowLeft
                  aria-hidden="true"
                  className="size-3.5 transition-transform duration-300 group-hover:-translate-x-0.5"
                />
              ) : (
                <ArrowRight
                  aria-hidden="true"
                  className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                />
              )}
            </Link>
          </div>
        </div>

        <BrandCarousel brands={brands} locale={locale} />
      </div>

      {/* Bottom organic wave */}
      <BrandBottomWave />
    </section>
  );
}
