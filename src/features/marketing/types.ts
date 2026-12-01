export type DiscountType = 'brand' | 'product' | 'product_type';

export type DiscountItem = {
  id?: string;
  target_id: string;
  target_name: string;
  percent: number;
  is_new?: boolean;
};

export type DiscountRow = {
  id: string;
  name: string;
  brand_id: string | null;
  product_id: string | null;
  product_type_id: string | null;
  percent: number;
  starts_at: string;
  ends_at: string;
  is_active: boolean;
  target_type: DiscountType;
  target_name: string;
};

export type TargetOption = {
  value: string;
  label: string;
  type: DiscountType;
};

export type SaveDiscountsInput = {
  type: DiscountType;
  starts_at: string;
  ends_at: string;
  is_active?: boolean;
  items: Array<{
    id?: string;
    target_id: string;
    target_name: string;
    percent: number;
  }>;
};
