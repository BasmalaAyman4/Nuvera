'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Layers3,
  ChevronDown,
  ChevronRight,
  Tag,
  Shapes,
  Sliders,
  Ruler,
  Sparkles,
  Droplets,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface AdminNavProps {
  permissions: string[];
}

export function AdminNav({ permissions }: AdminNavProps) {
  const pathname = usePathname();
  const permSet = new Set(permissions);

  const isCatalogActive = pathname.startsWith('/admin/catalog');
  const [catalogOpen, setCatalogOpen] = useState(isCatalogActive);

  const catalogSubItems = [
    {
      href: '/admin/catalog/brands',
      label: 'Brands',
      icon: Tag,
      active: pathname === '/admin/catalog/brands' || pathname === '/admin/catalog?module=brands',
    },
    {
      href: '/admin/catalog/product_types',
      label: 'Product Types',
      icon: Shapes,
      active: pathname === '/admin/catalog/product_types' || pathname === '/admin/catalog?module=product_types',
    },
    {
      href: '/admin/catalog/product_type_details',
      label: 'Type Details',
      icon: Sliders,
      active: pathname === '/admin/catalog/product_type_details' || pathname === '/admin/catalog?module=product_type_details',
    },
    {
      href: '/admin/catalog/sizes',
      label: 'Sizes',
      icon: Ruler,
      active: pathname === '/admin/catalog/sizes' || pathname === '/admin/catalog?module=sizes',
    },
    {
      href: '/admin/catalog/hair_types',
      label: 'Hair Types',
      icon: Sparkles,
      active: pathname === '/admin/catalog/hair_types' || pathname === '/admin/catalog?module=hair_types',
    },
    {
      href: '/admin/catalog/skin_types',
      label: 'Skin Types',
      icon: Droplets,
      active: pathname === '/admin/catalog/skin_types' || pathname === '/admin/catalog?module=skin_types',
    },
  ];

  return (
    <nav aria-label="Admin navigation" className="space-y-1.5">
      {/* Overview */}
      {permSet.has('dashboard.view') && (
        <Link
          href="/admin"
          className={cn(
            'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
            pathname === '/admin'
              ? 'bg-primary/10 text-primary font-semibold'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground',
          )}
        >
          <LayoutDashboard size={18} className={pathname === '/admin' ? 'text-primary' : 'text-muted-foreground'} />
          Overview
        </Link>
      )}

      {/* Products */}
      {permSet.has('products.view') && (
        <Link
          href="/admin/products"
          className={cn(
            'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
            pathname.startsWith('/admin/products')
              ? 'bg-primary/10 text-primary font-semibold'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground',
          )}
        >
          <Package size={18} className={pathname.startsWith('/admin/products') ? 'text-primary' : 'text-muted-foreground'} />
          Products
        </Link>
      )}

      {/* Catalog Setup Dropdown Accordion */}
      {permSet.has('products.view') && (
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setCatalogOpen((prev) => !prev)}
            className={cn(
              'w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors text-left',
              isCatalogActive
                ? 'text-primary font-semibold'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            <div className="flex items-center gap-3">
              <Layers3 size={18} className={isCatalogActive ? 'text-primary' : 'text-muted-foreground'} />
              <span>Catalog Setup</span>
            </div>
            <div className="text-muted-foreground">
              {catalogOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </div>
          </button>

          {/* Submenu with dedicated pages for Size, Brand, Product Type, etc. */}
          {catalogOpen && (
            <div className="pl-6 space-y-1 pt-0.5 border-l-2 border-blush ml-4">
              {catalogSubItems.map((item) => {
                const ItemIcon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors',
                      item.active
                        ? 'bg-primary/10 text-primary font-semibold'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                  >
                    <ItemIcon
                      size={14}
                      className={item.active ? 'text-primary' : 'text-muted-foreground'}
                    />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
