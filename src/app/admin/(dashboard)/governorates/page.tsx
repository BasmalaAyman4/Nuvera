import { requirePermission } from '@/features/access-control/server';
import { RecordManager } from '@/components/shared/record-manager';
import { saveDeliveryLocation } from '@/features/delivery/actions';
export default async function GovernoratesPage() {
  const { client } = await requirePermission('settings.manage');
  const { data, error } = await client
    .from('governorates')
    .select('*')
    .order('name_en');
  if (error) throw new Error('Unable to load governorates.');
  return (
    <RecordManager
      title="Governorates"
      description="Set the base delivery fee for each governorate. Its cities and areas inherit this fee. Deactivating a governorate hides all its areas from customers."
      addLabel="Add governorate"
      rows={data}
      defaults={{ name_en: '', name_ar: '', delivery_fee: '', is_active: true }}
      saveAction={saveDeliveryLocation.bind(null, 'governorates')}
      extraColumns={[
        { key: 'name_ar', label: 'Arabic name' },
        { key: 'delivery_fee', label: 'Delivery fee (EGP)' },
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
          key: 'delivery_fee',
          label: 'Delivery fee (EGP)',
          type: 'number',
          required: true,
          hint: '0 means free base delivery for this governorate.',
        },
        { key: 'is_active', label: 'Available for delivery', type: 'checkbox' },
      ]}
    />
  );
}
