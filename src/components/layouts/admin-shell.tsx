import Link from 'next/link';
import Image from 'next/image';
import { ShoppingBag, ArrowUpRight, LogOut, User } from 'lucide-react';
import { logout } from '@/features/auth/actions';
import { Button } from '@/components/ui/button';
import { AdminNav } from './admin-nav';
import logoImg from '@/assets/logo.png';
import iconLogoImg from '@/assets/iconlogo.png';

export function AdminShell({
  children,
  name,
  permissions,
}: {
  children: React.ReactNode;
  name: string;
  permissions: Set<string>;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[260px_1fr]">
      {/* Sidebar */}
      <aside className="border-b border-border bg-white p-6 lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r lg:flex lg:flex-col lg:justify-between shadow-2xs">
        <div>
          {/* Brand Logo from src/assets/logo.png */}
          <Link href="/admin" className=" flex justify-center transition-opacity hover:opacity-95">
            <Image
              src={logoImg}
              alt="Golura — Your Daily Glow"
              width={200}
              height={70}
              className="h-20 w-auto object-contain"
              priority
            />
          </Link>
       

          {/* Navigation Links */}
          <div className="mt-8">
            <AdminNav permissions={Array.from(permissions)} />
          </div>
        </div>

        {/* Bottom Storefront Widget using brand tokens */}
        <div className="mt-8 hidden rounded-2xl bg-gradient-to-br from-cream via-cream to-peach/20 border border-border p-4 lg:block">
          <div className="flex items-center gap-2 text-primary font-semibold">
            <ShoppingBag size={18} />
            <span className="text-xs uppercase tracking-wider">Live Storefront</span>
          </div>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            Preview your catalog, products and pricing in the customer view.
          </p>
          <Link
            href="/en"
            target="_blank"
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary/80 transition-colors"
          >
            Open Storefront <ArrowUpRight size={13} />
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-white/90 backdrop-blur-md px-6 py-3.5 lg:px-10">
          <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
            <Image
              src={iconLogoImg}
              alt="Golura Icon"
              width={24}
              height={24}
              className="h-6 w-6 rounded-full object-contain"
            />
            <span>Workspace</span>
            <span className="text-border">/</span>
            <span className="font-semibold text-foreground">Golura Dashboard</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-full bg-muted/60 border border-border px-3 py-1">
              <div className="h-6 w-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold">
                {name ? name.slice(0, 1).toUpperCase() : <User size={13} />}
              </div>
              <span className="text-xs font-medium text-foreground hidden sm:inline">
                {name}
              </span>
            </div>

            <form action={logout}>
              <Button
                variant="ghost"
                type="submit"
                aria-label="Sign out"
                className="p-2 text-muted-foreground hover:text-primary hover:bg-muted rounded-xl"
              >
                <LogOut size={17} />
              </Button>
            </form>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-6 lg:p-10">
          {children}
        </main>
      </div>
    </div>
  );
}
