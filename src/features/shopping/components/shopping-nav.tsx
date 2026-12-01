'use client';
import Link from 'next/link';
import { Heart, ShoppingBag, UserRound, Layers } from 'lucide-react';
import { useShopping } from '../store';

export function ShoppingNav({ locale }: { locale: string }) {
  const ar = locale === 'ar';
  const { cart, wishlist } = useShopping();
  const links = [
    {
      href: '/collections',
      label: ar ? 'المجموعات' : 'Collections',
      icon: Layers,
      count: 0,
    },
    {
      href: '/wishlist',
      label: ar ? 'المفضلة' : 'Wishlist',
      icon: Heart,
      count: wishlist.length,
    },
    {
      href: '/cart',
      label: ar ? 'السلة' : 'Bag',
      icon: ShoppingBag,
      count: cart.reduce((sum, r) => sum + r.quantity, 0),
    },
    {
      href: '/signin',
      label: ar ? 'تسجيل الدخول' : 'Sign in',
      icon: UserRound,
      count: 0,
    },
  ];
  return (
    <div className="flex items-center gap-1 sm:gap-4">
      {links.map(({ href, label, icon: Icon, count }) => (
        <Link
          key={href}
          href={`/${locale}${href}`}
          data-shopping-bag={href === '/cart' ? '' : undefined}
          aria-label={`${label}${count ? ` (${count})` : ''}`}
          className="relative inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl px-2 transition-colors hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-primary"
        >
          <Icon size={19} aria-hidden="true" />
          <span className="hidden lg:inline">{label}</span>
          {count > 0 && (
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -end-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] text-white"
            >
              {count > 99 ? '99+' : count}
            </span>
          )}
        </Link>
      ))}
    </div>
  );
}
