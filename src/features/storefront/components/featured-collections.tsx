import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WaveEdge } from '@/components/shared/wave-edge';
import { getHomepageContent } from '@/features/content/queries';
import { contentImage } from '@/features/content/media';

export async function FeaturedCollections({ locale }: { locale: string }) {
  const rows = await getHomepageContent();
  const heading = rows.find((row) => row.kind === 'collection_heading');
  const ar = locale === 'ar';
  const collections = rows
    .filter((row) => row.kind === 'card')
    .flatMap((row) => {
      const image = contentImage(row.image_path);
      return image ? [{ ...row, image }] : [];
    });
  if (!heading || !collections.length) return null;
  return (
    <section
      id="care-rituals"
      aria-labelledby="featured-title"
      className="scroll-mt-24 bg-background px-[6%] pt-6 pb-16 sm:pt-10 sm:pb-24"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-[10px] font-semibold tracking-[.18em] text-primary uppercase rtl:tracking-normal">
              {ar ? heading.description_ar : heading.description_en}
            </p>
            <h2
              id="featured-title"
              className="mt-3 max-w-2xl text-2xl font-medium tracking-tight text-balance sm:text-3xl rtl:leading-relaxed"
            >
              {ar ? heading.name_ar : heading.name_en}
            </h2>
          </div>
          <Button
            asChild
            variant="outline"
            className="rounded-full border-primary/35 bg-transparent px-6 text-xs"
          >
            <Link href={`/${locale}/products`}>
              {ar ? heading.cta_ar : heading.cta_en}
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-5 min-[420px]:grid-cols-2 lg:grid-cols-4">
          {collections.map(
            ({
              id,
              image,
              name_en,
              name_ar,
              description_en,
              description_ar,
              cta_en,
              cta_ar,
            }) => (
              <Link
                key={id}
                href={`/${locale}/products?collection=${id}`}
                className="group flex flex-col overflow-hidden rounded-[1.4rem] bg-[#f0ede4] transition-shadow hover:shadow-lg focus-visible:outline-offset-4 motion-reduce:transition-none"
              >
                <div className="relative isolate aspect-[1.18] overflow-hidden bg-cream">
                  <Image
                    src={image}
                    alt=""
                    fill
                    sizes="(max-width: 419px) 88vw, (max-width: 1023px) 44vw, 22vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                  />
                  <WaveEdge className="absolute -bottom-px z-10 h-10 text-[#f0ede4] sm:h-12" />
                </div>
                <div className="flex flex-1 flex-col px-5 pt-1 pb-6">
                  <h3 className="text-lg font-semibold tracking-tight">
                    {ar ? name_ar : name_en}
                  </h3>
                  <p className="mt-2 max-w-[28ch] text-sm leading-relaxed text-foreground/80">
                    {ar ? description_ar : description_en}
                  </p>
                  <span className="mt-auto flex items-center gap-2 pt-5 text-[10px] font-semibold tracking-[.1em] text-foreground uppercase rtl:tracking-normal">
                    {ar ? cta_ar : cta_en}
                    <ArrowRight
                      aria-hidden="true"
                      size={14}
                      className="transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1 motion-reduce:transition-none"
                    />
                  </span>
                </div>
              </Link>
            ),
          )}
        </div>
      </div>
    </section>
  );
}
