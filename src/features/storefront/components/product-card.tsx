import Image from 'next/image';
import { Sprout } from 'lucide-react';
import Link from 'next/link';
import type { getStoreProducts } from '../product-listing';

type Product = Awaited<ReturnType<typeof getStoreProducts>>['products'][number];

/** Shared server-rendered card used in listings and homepage sections. */
export function ProductCard({
  product,
  locale,
  priority = false,
}: {
  product: Product;
  locale: string;
  priority?: boolean;
}) {
  const ar = locale === 'ar';
  const name = ar ? product.name_ar : product.name_en;
  const category = ar
    ? product.product_types?.name_ar
    : product.product_types?.name_en;

  const currency = new Intl.NumberFormat(ar ? 'ar-EG' : 'en-EG', {
    style: 'currency',
    currency: 'EGP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  return (
    <Link
      href={`/${locale}/products/${product.id}`}
      className="group relative block min-w-0 rounded-2xl bg-[#f4efe6] p-2 outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary sm:p-3"
    >
      <div className="relative aspect-[4/4.3] overflow-hidden rounded-xl bg-[#e9e2d5]">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={name}
            fill
            sizes="(max-width: 359px) 90vw, (max-width: 639px) 46vw, (max-width: 1023px) 30vw, 280px"
            preload={priority}
            className="object-contain p-3 transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none sm:p-5"
          />
        ) : (
          <Sprout
            aria-hidden="true"
            className="absolute inset-0 m-auto text-primary"
            size={40}
            strokeWidth={1}
          />
        )}
        {product.discountPercent > 0 && (
          <span className="absolute start-2 top-2 rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold text-white sm:text-xs">
            {ar
              ? `خصم ${product.discountPercent}٪`
              : `${product.discountPercent}% off`}
          </span>
        )}
      </div>
      <div className="px-1 pt-3 pb-1">
        <h2
          title={name}
          className="line-clamp-2 min-h-10 text-sm leading-5 font-semibold text-foreground [overflow-wrap:anywhere] sm:min-h-12 sm:text-base sm:leading-6"
        >
          {name}
        </h2>
        {category && (
          <p className="mt-1 line-clamp-2 text-xs leading-5 text-foreground/75">
            {category}
          </p>
        )}
        <div className="mt-3 flex min-h-11 flex-wrap items-center gap-x-2 gap-y-1">
          <span className="sr-only">{ar ? 'السعر يبدأ من' : 'Price from'}</span>
          <span className="text-sm font-bold tabular-nums sm:text-base">
            {currency.format(product.salePrice)}
          </span>
          {product.discountPercent > 0 && (
            <>
              <span className="sr-only">{ar ? 'بدلًا من' : 'Previously'}</span>
              <del className="text-xs text-foreground/80 tabular-nums">
                {currency.format(product.originalPrice)}
              </del>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}
