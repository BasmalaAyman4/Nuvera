import Link from 'next/link';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { ArrowRight, Check, Leaf } from 'lucide-react';
import { StoreShell } from '@/components/layouts/store-shell';
import { getProductDetail } from '@/features/storefront/product-detail';
import { ProductGallery } from '@/features/storefront/components/product-gallery';
import { PurchaseControls } from '@/features/shopping/components/purchase-controls';

type Props = {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ variant?: string }>;
};
export async function generateMetadata({ params }: Props) {
  const { id, locale } = await params;
  const product = await getProductDetail(id);
  return {
    title: product
      ? `${locale === 'ar' ? product.name_ar : product.name_en} | Nuvéra`
      : 'Nuvéra',
  };
}
export default async function ProductPage({ params, searchParams }: Props) {
  const { id, locale } = await params;
  setRequestLocale(locale);
  const product = await getProductDetail(id);
  if (!product || !product.variants.length) notFound();
  const { variant: variantId } = await searchParams;
  const variant = variantId
    ? product.variants.find((v) => v.id === variantId)
    : (product.variants.find((v) =>
        v.images.some((i) => i.id === product.cover_image_id),
      ) ?? product.variants[0]);
  if (!variant) notFound();
  const ar = locale === 'ar';
  const name = ar ? product.name_ar : product.name_en;
  const money = new Intl.NumberFormat(ar ? 'ar-EG' : 'en-EG', {
    style: 'currency',
    currency: 'EGP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  const content = [
    {
      label: ar ? 'عن المنتج' : 'About this product',
      html: ar ? product.description_ar : product.description_en,
    },
    {
      label: ar ? 'المكونات' : 'Ingredients',
      html: ar ? product.ingredients_ar : product.ingredients_en,
    },
    {
      label: ar ? 'طريقة الاستخدام' : 'How to use',
      html: ar ? product.how_to_use_ar : product.how_to_use_en,
    },
  ].filter((item) => item.html.replace(/<[^>]*>/g, '').trim());
  return (
    <StoreShell
      locale={locale}
      path={`/products/${id}${variantId ? `?variant=${variant.id}` : ''}`}
    >
      <main className="mx-auto max-w-7xl px-5 py-7 sm:px-8 sm:py-12">
        <nav
          aria-label={ar ? 'مسار الصفحة' : 'Breadcrumb'}
          className="mb-7 flex flex-wrap items-center gap-2 text-xs text-foreground/75"
        >
          <Link href={`/${locale}`}>{ar ? 'الرئيسية' : 'Home'}</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/${locale}/products`}>{ar ? 'المنتجات' : 'Shop'}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{name}</span>
        </nav>
        <div className="grid items-start gap-8 md:grid-cols-2 lg:gap-16">
          <ProductGallery
            key={variant.id}
            images={variant.images}
            name={name}
            locale={locale}
          />
          <section className="py-1 lg:py-6">
            <p className="text-xs font-semibold tracking-widest text-primary uppercase">
              {ar ? product.brand_ar : product.brand_en}
            </p>
            <h1 className="mt-4 text-3xl leading-tight font-semibold tracking-tight text-balance lg:text-4xl">
              {name}
            </h1>
            <p className="mt-4 flex items-center gap-2 text-sm text-foreground/75">
              <Leaf size={16} aria-hidden="true" />
              {ar ? product.type_ar : product.type_en}
            </p>
            <div className="mt-7 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-semibold tabular-nums">
                {money.format(variant.sale_price)}
              </span>
              {variant.discount_percent > 0 && (
                <>
                  <del className="text-base text-foreground/75">
                    {money.format(variant.price)}
                  </del>
                  <span className="rounded-full bg-primary px-3 py-1 text-xs text-white">
                    {ar
                      ? `خصم ${variant.discount_percent}٪`
                      : `${variant.discount_percent}% off`}
                  </span>
                </>
              )}
            </div>
            <div className="mt-8 border-y border-primary/15 py-6">
              <h2 className="text-sm font-semibold">
                {ar ? 'اختاري المقاس' : 'Choose your size'}
              </h2>
              <div className="mt-3 flex flex-wrap gap-3">
                {product.variants.map((v) => (
                  <Link
                    key={v.id}
                    href={`/${locale}/products/${id}?variant=${v.id}`}
                    scroll={false}
                    aria-current={v.id === variant.id ? 'true' : undefined}
                    className={`flex min-h-11 items-center gap-2 rounded-xl border px-5 text-sm ${v.id === variant.id ? 'border-primary bg-primary text-white' : 'border-primary/25 bg-white/50 hover:border-primary'}`}
                  >
                    {v.id === variant.id && (
                      <Check size={14} aria-hidden="true" />
                    )}
                    {ar ? v.size_ar : v.size_en}
                  </Link>
                ))}
              </div>
              <p className="mt-4 text-xs text-foreground/80">
                {variant.available
                  ? ar
                    ? 'متوفر في المخزون'
                    : 'In stock'
                  : ar
                    ? 'غير متوفر حاليًا'
                    : 'Currently out of stock'}
              </p>
            </div>
            <PurchaseControls
              key={variant.id}
              productId={product.id}
              variantId={variant.id}
              available={variant.available_quantity}
              locale={locale}
            />
            <div className="mt-3">
              {content.map((item, index) => (
                <details
                  key={item.label}
                  open={index === 0}
                  className="border-b border-primary/15 py-4"
                >
                  <summary className="cursor-pointer py-2 text-sm font-semibold">
                    {item.label}
                  </summary>
                  <div
                    className="mt-3 space-y-3 text-sm leading-7 text-foreground/85 [&_li]:ms-5 [&_ol]:list-decimal [&_p]:my-2 [&_ul]:list-disc"
                    dangerouslySetInnerHTML={{ __html: item.html }}
                  />
                </details>
              ))}
            </div>
            <Link
              href={`/${locale}/products`}
              className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary"
            >
              {ar ? 'اكتشفي المزيد من المنتجات' : 'Explore more products'}
              <ArrowRight
                aria-hidden="true"
                size={16}
                className="rtl:rotate-180"
              />
            </Link>
          </section>
        </div>
      </main>
    </StoreShell>
  );
}
