import { StoreShell } from '@/components/layouts/store-shell';
import { ShoppingPage } from '@/features/shopping/components/shopping-page';
export const metadata = {
  title: 'Shopping bag | Nuvéra',
  robots: { index: false },
};
export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return (
    <StoreShell locale={locale} path="/cart">
      <ShoppingPage locale={locale} kind="cart" />
    </StoreShell>
  );
}
