'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Layers3,
  ChevronDown,
  Tag,
  Shapes,
  Sliders,
  Ruler,
  Sparkles,
  Droplets,
  ShoppingBag,
  Truck,
  MapPin,
  Map,
  UsersRound,
  Receipt,
  Boxes,
  BadgePercent,
  PanelTop,
  Coins,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
type Item = {
  href: string;
  label: string;
  icon: LucideIcon;
  permission: string;
};
const groups: { label: string; items: Item[] }[] = [
  {
    label: 'Overview',
    items: [
      {
        href: '/admin',
        label: 'Dashboard',
        icon: LayoutDashboard,
        permission: 'dashboard.view',
      },
    ],
  },
  {
    label: 'Sales',
    items: [
      {
        href: '/admin/orders',
        label: 'Orders',
        icon: ShoppingBag,
        permission: 'orders.view',
      },
      {
        href: '/admin/products',
        label: 'Products',
        icon: Package,
        permission: 'products.view',
      },
    ],
  },
  {
    label: 'Purchasing & stock',
    items: [
      {
        href: '/admin/vendors',
        label: 'Vendors',
        icon: UsersRound,
        permission: 'purchases.view',
      },
      {
        href: '/admin/purchases',
        label: 'Purchase invoices',
        icon: Receipt,
        permission: 'purchases.view',
      },
      {
        href: '/admin/inventory',
        label: 'Inventory',
        icon: Boxes,
        permission: 'inventory.view',
      },
    ],
  },
  {
    label: 'Marketing',
    items: [
      {
        href: '/admin/discounts',
        label: 'Discounts',
        icon: BadgePercent,
        permission: 'discounts.manage',
      },
      {
        href: '/admin/shipping-offers',
        label: 'Shipping offers',
        icon: Truck,
        permission: 'discounts.manage',
      },
      {
        href: '/admin/points',
        label: 'Loyalty points',
        icon: Coins,
        permission: 'settings.manage',
      },
      {
        href: '/admin/content',
        label: 'Homepage content',
        icon: PanelTop,
        permission: 'banners.manage',
      },
    ],
  },
  {
    label: 'Delivery settings',
    items: [
      {
        href: '/admin/governorates',
        label: 'Governorates & fees',
        icon: Map,
        permission: 'settings.manage',
      },
      {
        href: '/admin/areas',
        label: 'Cities & areas',
        icon: MapPin,
        permission: 'settings.manage',
      },
    ],
  },
];
const catalog = [
  { href: '/admin/catalog/brands', label: 'Brands', icon: Tag },
  {
    href: '/admin/catalog/product_types',
    label: 'Product types',
    icon: Shapes,
  },
  {
    href: '/admin/catalog/product_type_details',
    label: 'Type details',
    icon: Sliders,
  },
  { href: '/admin/catalog/sizes', label: 'Sizes', icon: Ruler },
  { href: '/admin/catalog/hair_types', label: 'Hair types', icon: Sparkles },
  { href: '/admin/catalog/skin_types', label: 'Skin types', icon: Droplets },
];
export interface AdminNavProps {
  permissions: string[];
}
export function AdminNav({ permissions }: AdminNavProps) {
  const pathname = usePathname();
  const allowed = new Set(permissions);
  const [expanded, setExpanded] = useState<boolean | null>(null);
  const catalogActive = pathname.startsWith('/admin/catalog');
  const open = expanded ?? catalogActive;
  function itemLink(
    item: { href: string; label: string; icon: LucideIcon },
    nested = false,
  ) {
    const active = pathname === item.href;
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
          nested && 'py-2 text-xs',
          active
            ? 'bg-primary/10 font-semibold text-primary ring-1 ring-inset ring-primary/10'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
        )}
      >
        <item.icon
          size={nested ? 16 : 18}
          strokeWidth={1.7}
          aria-hidden="true"
          className="shrink-0"
        />
        <span>{item.label}</span>
      </Link>
    );
  }
  return (
    <nav aria-label="Admin navigation" className="space-y-5 pb-3">
      {groups.map((group) => {
        const items = group.items.filter((i) => allowed.has(i.permission));
        if (!items.length) return null;
        return (
          <section key={group.label} aria-label={group.label}>
            <p className="mb-2 px-3 text-[10px] font-semibold tracking-[.14em] text-muted-foreground/80 uppercase">
              {group.label}
            </p>
            <div className="space-y-1">{items.map((i) => itemLink(i))}</div>
          </section>
        );
      })}
      {allowed.has('products.view') && (
        <section aria-label="Catalog setup">
          <p className="mb-2 px-3 text-[10px] font-semibold tracking-[.14em] text-muted-foreground/80 uppercase">
            Catalog settings
          </p>
          <Button
            variant="unstyled"
            aria-expanded={open}
            aria-controls="catalog-navigation"
            onClick={() => setExpanded(!open)}
            className={cn(
              'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium',
              catalogActive
                ? 'text-primary'
                : 'text-muted-foreground hover:bg-muted',
            )}
          >
            <Layers3 size={18} strokeWidth={1.7} aria-hidden="true" />
            <span className="flex-1">Catalog setup</span>
            <ChevronDown
              size={16}
              aria-hidden="true"
              className={cn('transition-transform', !open && '-rotate-90')}
            />
          </Button>
          {open && (
            <div
              id="catalog-navigation"
              className="ms-5 mt-1 space-y-1 border-s border-border ps-3"
            >
              {catalog.map((i) => itemLink(i, true))}
            </div>
          )}
        </section>
      )}
    </nav>
  );
}
