import { redirect } from 'next/navigation';
import { referenceModuleSchema } from '@/features/catalog/reference';

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ module?: string }>;
}) {
  const params = await searchParams;
  const parsed = referenceModuleSchema.safeParse(params.module);
  const targetModule = parsed.success ? parsed.data : 'brands';
  redirect(`/admin/catalog/${targetModule}`);
}
