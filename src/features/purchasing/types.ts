import type { Database } from '@/types/database';
export type Purchase = Database['public']['Tables']['purchases']['Row'] & {
  vendor_name: string;
  lines: Database['public']['Tables']['purchase_lines']['Row'][];
};
export type PurchaseOption = { value: string; label: string; active: boolean };
