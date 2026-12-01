'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, ShoppingBag, Trash2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { QuantityStepper } from '@/components/shared/quantity-stepper';
import { useShopping, updateShopping } from '../store';
import { loadShoppingProducts } from '../actions';
import type { ShoppingProduct } from '../types';

export function ShoppingPage({
  locale,
  kind,
}: {
  locale: string;
  kind: 'cart' | 'wishlist';
}) {
  const ar = locale === 'ar';
  const cartMode = kind === 'cart';
  const state = useShopping();
  const idsKey = JSON.stringify(
    [
      ...new Set(
        cartMode ? state.cart.map((r) => r.productId) : state.wishlist,
      ),
    ].sort(),
  );
  const [refresh, setRefresh] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    products: ShoppingProduct[];
    error?: string;
  }>();
  const requestKey = `${idsKey}:${refresh}`;
  useEffect(() => {
    let active = true;
    loadShoppingProducts(JSON.parse(idsKey))
      .then((data) => {
        if (active) setResult({ key: requestKey, ...data });
      })
      .catch(() => {
        if (active)
          setResult({ key: requestKey, products: [], error: 'unavailable' });
      });
    return () => {
      active = false;
    };
  }, [idsKey, requestKey]);
  useEffect(() => {
    const onFocus = () => setRefresh((r) => r + 1);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);
  const rows = cartMode
    ? state.cart
    : state.wishlist.map((productId) => ({
        productId,
        variantId: '',
        quantity: 1,
      }));
  const ready = result?.key === requestKey;
  const products = new Map(result?.products.map((p) => [p.id, p]));
  const money = new Intl.NumberFormat(ar ? 'ar-EG' : 'en-EG', {
    style: 'currency',
    currency: 'EGP',
  });
  const subtotal =
    state.cart.reduce((sum, row) => {
      const v = products
        .get(row.productId)
        ?.variants.find((v) => v.id === row.variantId);
      return sum + (v ? Math.round(v.sale_price * 100) * row.quantity : 0);
    }, 0) / 100;
  function remove(productId: string, variantId: string) {
    updateShopping((s) =>
      cartMode
        ? { ...s, cart: s.cart.filter((r) => r.variantId !== variantId) }
        : { ...s, wishlist: s.wishlist.filter((id) => id !== productId) },
    );
  }
  return (
    <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-16">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">
          {cartMode
            ? ar
              ? 'سلتك'
              : 'Your bag'
            : ar
              ? 'منتجاتك المفضلة'
              : 'Your wishlist'}
        </h1>
        {!!rows.length && (
          <Button
            variant="outline"
            onClick={() => setRefresh((r) => r + 1)}
            disabled={!ready}
          >
            <RefreshCw size={16} />
            {ar ? 'تحديث' : 'Refresh'}
          </Button>
        )}
      </div>
      {!rows.length ? (
        <div className="rounded-3xl border border-primary/15 bg-white/50 px-6 py-20 text-center">
          {cartMode ? (
            <ShoppingBag className="mx-auto mb-5 text-primary" size={40} />
          ) : (
            <Heart className="mx-auto mb-5 text-primary" size={40} />
          )}
          <p className="mb-6 text-lg">
            {ar
              ? 'ابدئي باكتشاف منتجاتك المفضلة'
              : 'A little care is waiting for you'}
          </p>
          <Button asChild>
            <Link href={`/${locale}/products`}>
              {ar ? 'تسوقي المنتجات' : 'Explore the collection'}
            </Link>
          </Button>
        </div>
      ) : !ready ? (
        <p role="status" className="py-12">
          {ar
            ? 'جاري تحديث المنتجات والأسعار…'
            : 'Refreshing products and prices…'}
        </p>
      ) : result.error ? (
        <p role="alert">
          {ar
            ? 'تعذر تحميل المنتجات. اختياراتك محفوظة، حاولي التحديث.'
            : 'Unable to load products. Your selections are saved; please refresh.'}
        </p>
      ) : (
        <div
          className={`grid gap-8 ${cartMode ? 'lg:grid-cols-[1fr_320px]' : ''}`}
        >
          <div className="space-y-4">
            {rows.map((row) => {
              const product = products.get(row.productId);
              const variant = cartMode
                ? product?.variants.find((v) => v.id === row.variantId)
                : product?.variants[0];
              const name = product
                ? ar
                  ? product.name_ar
                  : product.name_en
                : ar
                  ? 'المنتج غير متاح حاليًا'
                  : 'This product is no longer available';
              return (
                <article
                  key={cartMode ? row.variantId : row.productId}
                  className="flex gap-4 rounded-2xl border border-primary/15 bg-white/60 p-4 sm:gap-6 sm:p-6"
                >
                  {variant?.image && (
                    <Image
                      src={variant.image}
                      alt={name}
                      width={112}
                      height={128}
                      sizes="112px"
                      className="h-28 w-20 shrink-0 rounded-xl object-contain sm:h-32 sm:w-28"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    {product && variant ? (
                      <Link
                        href={`/${locale}/products/${product.id}?variant=${variant.id}`}
                        className="font-semibold hover:text-primary"
                      >
                        {name}
                      </Link>
                    ) : (
                      <p className="font-semibold">{name}</p>
                    )}
                    {variant && (
                      <>
                        <p className="mt-2 text-sm text-foreground/70">
                          {ar ? variant.size_ar : variant.size_en}
                        </p>
                        <p className="mt-3 font-semibold tabular-nums">
                          {money.format(variant.sale_price)}{' '}
                          {variant.sale_price < variant.price && (
                            <del className="ms-2 text-xs font-normal text-foreground/70">
                              {money.format(variant.price)}
                            </del>
                          )}
                        </p>
                        {cartMode && (
                          <div className="mt-3">
                            <QuantityStepper
                              label={`${ar ? 'كمية' : 'Quantity for'} ${name}`}
                              locale={locale}
                              value={row.quantity}
                              max={variant.available_quantity}
                              onChange={(quantity) =>
                                updateShopping((s) => ({
                                  ...s,
                                  cart: s.cart.map((r) =>
                                    r.variantId === row.variantId
                                      ? { ...r, quantity }
                                      : r,
                                  ),
                                }))
                              }
                            />
                          </div>
                        )}
                        {variant.available_quantity <
                          (cartMode ? row.quantity : 1) && (
                          <p className="mt-3 text-sm text-red-800">
                            {ar
                              ? 'الكمية المطلوبة غير متاحة حاليًا.'
                              : 'The requested quantity is currently unavailable.'}
                          </p>
                        )}
                      </>
                    )}
                    {!variant && product && (
                      <p className="mt-2 text-sm">
                        {ar
                          ? 'المقاس لم يعد متاحًا.'
                          : 'This size is no longer available.'}
                      </p>
                    )}
                    <Button
                      variant="ghost"
                      className="mt-2 px-0 text-sm"
                      onClick={() => remove(row.productId, row.variantId)}
                    >
                      <Trash2 size={15} />
                      {ar ? 'إزالة' : 'Remove'}
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
          {cartMode && (
            <aside className="h-fit rounded-3xl bg-primary/5 p-6">
              <h2 className="text-lg font-semibold">
                {ar ? 'ملخص السلة' : 'Bag summary'}
              </h2>
              <div className="mt-6 flex justify-between gap-3">
                <span>{ar ? 'قيمة المنتجات المتاحة' : 'Items subtotal'}</span>
                <strong className="tabular-nums">
                  {money.format(subtotal)}
                </strong>
              </div>
              <p className="mt-4 text-sm leading-6 text-foreground/75">
                {ar
                  ? 'السلة لا تحجز المخزون. الشحن غير مشمول، والأسعار والتوفر قابلان للتغيير.'
                  : 'Your bag does not reserve stock. Shipping is not included; prices and availability may change.'}
              </p>
              <p className="mt-4 text-sm leading-6">
                {ar
                  ? 'إتمام الطلب والدفع غير متاحين بعد.'
                  : 'Checkout and payment are not available yet.'}
              </p>
              <Button asChild className="mt-6 w-full">
                <Link href={`/${locale}/products`}>
                  {ar ? 'متابعة التسوق' : 'Continue shopping'}
                </Link>
              </Button>
            </aside>
          )}
        </div>
      )}
    </main>
  );
}
