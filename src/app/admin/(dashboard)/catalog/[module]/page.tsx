import { redirect } from 'next/navigation';
import { PageHeader } from '@/components/shared/page-header';
import {
  requirePermission,
  getPermissions,
} from '@/features/access-control/server';
import {
  referenceModules,
  referenceModuleSchema,
  type ReferenceModule,
} from '@/features/catalog/reference';
import { ReferenceManager } from '@/features/catalog/components/reference-manager';

export default async function Page({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module } = await params;
  const parsed = referenceModuleSchema.safeParse(module);
  if (!parsed.success) {
    redirect('/admin/catalog/brands');
  }

  const selectedModule: ReferenceModule = parsed.data;
  const { client } = await requirePermission('products.view');
  const permissions = await getPermissions();

  const [{ data, error }, { data: parents, error: parentError }] =
    await Promise.all([
      client.from(selectedModule).select('*').order('name_en'),
      client.from('product_types').select('*').order('name_en').limit(1000),
    ]);

  if (error || parentError) throw new Error('Unable to load reference data.');

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`CATALOG SETUP / ${referenceModules[selectedModule].toUpperCase()}`}
        title={referenceModules[selectedModule]}
        description={`Manage ${referenceModules[selectedModule].toLowerCase()} individually in dedicated views.`}
      />

      <ReferenceManager
        key={selectedModule}
        module={selectedModule}
        rows={data ?? []}
        parents={parents ?? []}
        canCreate={permissions.has('products.create')}
        canUpdate={permissions.has('products.update')}
      />
    </div>
  );
}
