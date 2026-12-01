import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowUpRight,
  Layers3,
  Tag,
  Ruler,
  Package,
  Plus,
  Sparkles,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { requirePermission } from '@/features/access-control/server';
import { Button } from '@/components/ui/button';
import iconLogoImg from '@/assets/iconlogo.png';

export default async function Page() {
  const { client, staff } = await requirePermission('dashboard.view');

  const results = await Promise.all(
    ['brands', 'product_types', 'sizes'].map((table) =>
      client
        .from(table as 'brands' | 'product_types' | 'sizes')
        .select('*', { count: 'exact', head: true }),
    ),
  );

  if (results.some((r) => r.error))
    throw new Error('Cannot load catalog counts.');

  const brandCount = results[0].count ?? 0;
  const typeCount = results[1].count ?? 0;
  const sizeCount = results[2].count ?? 0;

  const statCards = [
    {
      name: 'Active Brands',
      count: brandCount,
      icon: Tag,
      href: '/admin/catalog/brands',
      color: 'bg-primary/10 text-primary border-primary/20',
    },
    {
      name: 'Product Types',
      count: typeCount,
      icon: Layers3,
      href: '/admin/catalog/product_types',
      color: 'bg-blush/35 text-foreground border-blush',
    },
    {
      name: 'Standard Sizes',
      count: sizeCount,
      icon: Ruler,
      href: '/admin/catalog/sizes',
      color: 'bg-peach/30 text-foreground border-peach/50',
    },
    {
      name: 'Catalog Products',
      count: 0,
      icon: Package,
      href: '/admin/products',
      color: 'bg-cream text-primary border-border',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <span className="text-[11px] font-semibold tracking-wider text-primary uppercase">
            Store Studio Overview
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-foreground font-sans mt-1">
            Welcome back, {staff.display_name}.
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Here is what&apos;s shaping up in your Golura store workspace today.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link href="/admin/products">
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-xs text-xs font-semibold px-4 py-2.5">
              <Plus size={15} /> Add Product
            </Button>
          </Link>
          <Link href="/en" target="_blank">
            <Button
              variant="outline"
              className="rounded-xl border-border text-xs font-semibold text-foreground hover:bg-muted px-4 py-2.5"
            >
              Storefront{' '}
              <ExternalLink size={14} className="ml-1 text-muted-foreground" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const CardIcon = card.icon;
          return (
            <Link
              key={card.name}
              href={card.href}
              className="group rounded-2xl border border-border bg-white p-5 shadow-2xs hover:shadow-md hover:border-primary/40 transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  {card.name}
                </span>
                <div
                  className={`h-9 w-9 rounded-xl border flex items-center justify-center transition-transform group-hover:scale-105 ${card.color}`}
                >
                  <CardIcon size={17} />
                </div>
              </div>

              <div className="mt-4">
                <p className="text-3xl font-bold text-foreground tracking-tight">
                  {card.count}
                </p>
                <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                  <span>In your catalog</span>
                  <span className="text-primary font-semibold group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                    Manage <ArrowUpRight size={13} />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Two Column Feature Cards */}
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Left Hero Card */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-[#4e604a] to-[#3a4937] p-8 text-cream shadow-lg">
          <div className="relative z-10 max-w-lg">
            <div className="flex items-center gap-2">
              <Image
                src={iconLogoImg}
                alt="Golura Icon"
                width={28}
                height={28}
                className="h-7 w-7 rounded-full object-contain bg-white/20 p-0.5"
              />
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-xs px-3 py-1 text-xs font-semibold tracking-wider text-cream uppercase">
                <Sparkles size={13} className="text-peach" /> Golura Product
                Studio
              </span>
            </div>

            <h2 className="mt-5 text-3xl sm:text-4xl font-sans font-medium leading-tight text-cream">
              A premium, curated collection starts with clean foundations.
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-cream/80">
              Configure your brands, product types, and size variations. Manage
              bilingual Arabic and English descriptions, active ingredients, and
              per-size image galleries.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/admin/products"
                className="inline-flex items-center gap-2 rounded-xl bg-cream px-5 py-3 text-xs font-bold text-primary hover:bg-white transition-colors shadow-xs"
              >
                Browse Products Table <ArrowUpRight size={15} />
              </Link>
              <Link
                href="/admin/catalog/brands"
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 px-5 py-3 text-xs font-semibold text-cream transition-colors"
              >
                Catalog Setup
              </Link>
            </div>
          </div>
        </section>

        {/* Right Checklist Card */}
        <section className="rounded-3xl border border-border bg-white p-7 shadow-2xs flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-foreground tracking-tight font-sans">
              Storefront & System Readiness
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Active configuration status for Golura production.
            </p>

            <div className="mt-6 space-y-4">
              {[
                {
                  label: 'Arabic (Cairo) & English bilingual typography',
                  active: true,
                },
                {
                  label: 'Catalog & size image galleries',
                  active: true,
                },
                {
                  label: 'Staff authentication & permissions RBAC',
                  active: true,
                },
                {
                  label: 'Interactive product data table with filters',
                  active: true,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-3 text-xs"
                >
                  <span className="rounded-full bg-primary/10 text-primary p-1 border border-primary/20">
                    <CheckCircle2 size={14} />
                  </span>
                  <span className="font-medium text-foreground">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-6 border-t border-border pt-4 text-[11px] leading-5 text-muted-foreground">
            Purchases, inventory movements and customer orders will connect in
            their dedicated phased modules as planned.
          </p>
        </section>
      </div>
    </div>
  );
}
