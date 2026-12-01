import { requirePermission } from '@/features/access-control/server';
import { RecordManager } from '@/components/shared/record-manager';
import { saveDeliveryLocation } from '@/features/delivery/actions';
export default async function AreasPage() {
  const { client } = await requirePermission('settings.manage');
  const [areas, parents] = await Promise.all([
    client.from('delivery_areas').select('*').order('name_en'),
    client.from('governorates').select('id,name_en,is_active').order('name_en'),
  ]);
  if (areas.error || parents.error)
    throw new Error('Unable to load cities and areas.');
  const names = new Map(parents.data.map((p) => [p.id, p.name_en]));
  return (
    <RecordManager
      title="Cities & areas"
      description="Each city or area belongs to one governorate and uses its delivery fee. Add governorates first; deactivate old areas instead of deleting order references."
      addLabel="Add city / area"
      rows={areas.data.map((a) => ({
        ...a,
        governorate_name: names.get(a.governorate_id) ?? '',
      }))}
      defaults={{
        name_en: '',
        name_ar: '',
        governorate_id: '',
        is_active: true,
      }}
      saveAction={saveDeliveryLocation.bind(null, 'areas')}
      extraColumns={[
        { key: 'name_ar', label: 'Arabic name' },
        { key: 'governorate_name', label: 'Governorate' },
      ]}
      fields={[
        {
          key: 'name_en',
          label: 'English name',
          required: true,
          maxLength: 120,
        },
        {
          key: 'name_ar',
          label: 'Arabic name',
          required: true,
          maxLength: 120,
        },
        {
          key: 'governorate_id',
          label: 'Governorate',
          type: 'select',
          required: true,
          options: parents.data.map((p) => ({
            value: p.id,
            label: p.name_en + (p.is_active ? '' : ' (inactive)'),
          })),
        },
        { key: 'is_active', label: 'Available for delivery', type: 'checkbox' },
      ]}
    />
  );
}
