import { saveManagementRecord } from '@/features/purchasing/actions';
import { notFound } from 'next/navigation';
import {
  requirePermission,
  getPermissions,
} from '@/features/access-control/server';
import {
  RecordManager,
  type RecordField,
  type ManagedRow,
} from '@/components/shared/record-manager';
export default async function ManagementPage({
  params,
}: {
  params: Promise<{ management: string }>;
}) {
  const { management } = await params;
  if (!['vendors', 'shipping-offers', 'points'].includes(management))
    notFound();
  const permission =
    management === 'vendors'
      ? 'purchases.view'
      : management === 'points'
        ? 'settings.manage'
        : 'discounts.manage';
  const { client } = await requirePermission(permission);
  const permissions = await getPermissions();
  const common: RecordField[] = [
    { key: 'name', label: 'Name', required: true, maxLength: 160 },
  ];
  const dates: RecordField[] = [
    {
      key: 'starts_at',
      label: 'Starts at (local time)',
      type: 'datetime-local',
      required: true,
    },
    {
      key: 'ends_at',
      label: 'Ends at (local time)',
      type: 'datetime-local',
      required: true,
    },
    { key: 'is_active', label: 'Active', type: 'checkbox' },
  ];
  let fields: RecordField[] = [],
    rows: ManagedRow[] = [],
    defaults: Record<string, string | number | boolean | null> = {},
    title = '',
    description = '';
  if (management === 'vendors') {
    const result = await client.from('vendors').select('*').order('name');
    if (result.error) throw new Error('Unable to load vendors.');
    rows = result.data;
    title = 'Vendors';
    description =
      'Supplier contact details. Deactivate old vendors to preserve invoice history.';
    fields = [
      ...common,
      { key: 'phone', label: 'Phone', maxLength: 40 },
      { key: 'email', label: 'Email', type: 'email' },
      { key: 'address', label: 'Address', maxLength: 500 },
      { key: 'is_active', label: 'Active', type: 'checkbox' },
    ];
    defaults = { name: '', phone: '', email: '', address: '', is_active: true };
  } else if (management === 'shipping-offers') {
    const result = await client
      .from('shipping_offers')
      .select('*')
      .order('starts_at', { ascending: false });
    if (result.error) throw new Error('Unable to load shipping offers.');
    rows = result.data;
    title = 'Shipping offers';
    description =
      'Order-wide shipping offers. Minimum spend is checked after product discounts. Shipping cannot fall below zero. Delivery-zone pricing and checkout integration are pending.';
    fields = [
      ...common,
      {
        key: 'minimum_subtotal',
        label: 'Minimum discounted subtotal (EGP)',
        type: 'number',
        required: true,
      },
      {
        key: 'discount_amount',
        label: 'Shipping discount (EGP)',
        type: 'number',
        required: true,
      },
      { key: 'free_shipping', label: 'Free shipping', type: 'checkbox' },
      ...dates,
    ];
    defaults = {
      name: '',
      minimum_subtotal: 0,
      discount_amount: 0,
      free_shipping: false,
      starts_at: '',
      ends_at: '',
      is_active: false,
    };
  } else {
    const result = await client.from('point_options').select('*');
    if (result.error) throw new Error('Unable to load point options.');
    rows = result.data;
    title = 'Point options';
    description =
      'Configure customer rewards. Values are saved but earning/redemption stays disabled until customer profiles and completed-order integration are implemented.';
    fields = [
      {
        key: 'conversion_value',
        label: 'Conversion rate (EGP per 1 point)',
        type: 'number',
        step: '0.0001',
        required: true,
      },
      {
        key: 'expiration_days',
        label: 'Expiration period (days)',
        type: 'number',
        step: '1',
        required: true,
      },
      {
        key: 'max_deductible_value',
        label: 'Maximum points discount per order (EGP)',
        type: 'number',
        required: true,
      },
      {
        key: 'profile_points',
        label: 'Complete profile points (one-time)',
        type: 'number',
        step: '1',
        required: true,
      },
      {
        key: 'points_per_egp',
        label: 'Order points earned per 1 EGP spent',
        type: 'number',
        step: '0.0001',
        required: true,
      },
    ];
    defaults = {
      conversion_value: '',
      expiration_days: '',
      max_deductible_value: '',
      profile_points: '',
      points_per_egp: '',
      is_active: false,
    };
  }
  return (
    <RecordManager
      saveAction={saveManagementRecord.bind(null, management)}
      title={title}
      description={description}
      fields={fields}
      rows={rows}
      defaults={defaults}
      singleton={management === 'points'}
      canEdit={management !== 'vendors' || permissions.has('purchases.create')}
    />
  );
}
