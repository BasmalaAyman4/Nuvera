'use client';
import { useEffect, useRef, useState, useTransition } from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { QuantityStepper } from '@/components/shared/quantity-stepper';
import { flyToBag } from '../fly-to-bag';
import { readShopping, updateShopping, useShopping } from '../store';
import { lowStockQuantity } from '../model';
import { validateCartAddition } from '../actions';

export function PurchaseControls({
  productId,
  variantId,
  available,
  locale,
}: {
  productId: string;
  variantId: string;
  available: number;
  locale: string;
}) {
  const ar = locale === 'ar';
  const { wishlist } = useShopping();
  const saved = wishlist.includes(productId);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');
  const [added, setAdded] = useState(false);
  const [pending, startTransition] = useTransition();
  const low = lowStockQuantity(available);
  const button = useRef<HTMLButtonElement>(null);
  const flight = useRef<AbortController | null>(null);
  useEffect(() => () => flight.current?.abort(), []);
  function add() {
    setMessage('');
    setAdded(false);
    startTransition(async () => {
      const previous =
        readShopping().cart.find((r) => r.variantId === variantId)?.quantity ??
        0;
      const desired = previous + quantity;
      try {
        const result = await validateCartAddition({
          productId,
          variantId,
          quantity: desired,
        });
        if (result.error) {
          setMessage(
            result.error === 'stock'
              ? ar
                ? 'الكمية المطلوبة غير متاحة، بما فيها الموجودة في سلتك. حدّثي الصفحة.'
                : 'This quantity is unavailable, including items already in your bag. Refresh the page.'
              : ar
                ? 'تعذر الإضافة الآن. حاولي مرة أخرى.'
                : 'Unable to add right now. Please try again.',
          );
          return;
        }
        if (readShopping().cart.length >= 24 && previous === 0) {
          setMessage(
            ar
              ? 'السلة ممتلئة. راجعيها أولًا.'
              : 'Your bag is full. Please review it first.',
          );
          return;
        }
        flight.current = new AbortController();
        await flyToBag(button.current, flight.current.signal);
        let changed = false;
        const ok = updateShopping((state) => {
          const current =
            state.cart.find((r) => r.variantId === variantId)?.quantity ?? 0;
          if (current !== previous) return state;
          changed = true;
          return {
            ...state,
            cart: [
              ...state.cart.filter((r) => r.variantId !== variantId),
              { productId, variantId, quantity: desired },
            ],
          };
        });
        setAdded(ok && changed);
        setMessage(
          ok && changed
            ? ar
              ? 'تمت الإضافة إلى السلة'
              : 'Added to your bag'
            : ar
              ? 'السلة ممتلئة أو اتغيرت. راجعيها وحاولي تاني.'
              : 'Your bag is full or has changed. Review it and try again.',
        );
      } catch {
        setMessage(
          ar
            ? 'تعذر الاتصال. حاولي مرة أخرى.'
            : 'Connection failed. Please try again.',
        );
      }
    });
  }
  return (
    <div className="mt-6 space-y-4">
      {low !== null && (
        <div className="rounded-2xl border border-amber-800/15 bg-amber-50 p-4 text-amber-950">
          <p className="text-sm font-medium">
            {ar
              ? `الحقيها! باقي ${low} قطع فقط`
              : `Hurry! Only ${low} left in stock`}
          </p>
          <div
            role="meter"
            aria-label={
              ar
                ? 'الكمية المتبقية من آخر 3 قطع'
                : 'Remaining from the last 3 items'
            }
            aria-valuemin={0}
            aria-valuemax={3}
            aria-valuenow={low}
            className="mt-3 h-1.5 overflow-hidden rounded-full bg-amber-900/10"
          >
            <div
              style={{ width: `${(low / 3) * 100}%` }}
              className="h-full rounded-full bg-amber-700 motion-safe:animate-pulse motion-safe:[animation-iteration-count:2]"
            />
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <QuantityStepper
          value={quantity}
          max={available}
          locale={locale}
          disabled={!available || pending}
          onChange={setQuantity}
        />
        <Button
          ref={button}
          className="min-h-12 flex-1"
          onClick={add}
          disabled={!available || pending}
        >
          <ShoppingBag size={18} aria-hidden="true" />
          {pending
            ? ar
              ? 'جاري الإضافة…'
              : 'Adding…'
            : !available
              ? ar
                ? 'نفدت الكمية'
                : 'Sold out'
              : ar
                ? 'أضيفي للسلة'
                : 'Add to bag'}
        </Button>
        <Button
          variant="outline"
          className="min-h-12 px-4"
          aria-label={
            saved
              ? ar
                ? 'إزالة من المفضلة'
                : 'Remove from wishlist'
              : ar
                ? 'إضافة للمفضلة'
                : 'Add to wishlist'
          }
          aria-pressed={saved}
          onClick={() => {
            const ok = updateShopping((s) => ({
              ...s,
              wishlist: saved
                ? s.wishlist.filter((id) => id !== productId)
                : [...s.wishlist, productId],
            }));
            if (!ok)
              setMessage(
                ar
                  ? 'المفضلة ممتلئة (24 منتج).'
                  : 'Wishlist is full (24 products).',
              );
          }}
        >
          <Heart
            size={20}
            fill={saved ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </Button>
      </div>
      <p role="status" className={added ? 'sr-only' : 'text-sm text-primary'}>
        {message}
      </p>
    </div>
  );
}
