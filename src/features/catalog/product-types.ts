import type { ImagePreview } from '@/types/media';
export type ProductImage = ImagePreview;

export interface ProductVariantItem {
  id: string;
  sizeId: string;
  sizeName: string;
  sku: string;
  price: number;
  compareAt?: number;
  stock: number;
  images: ProductImage[];
  active: boolean;
}

export interface ProductItem {
  revision?: number;
  cover_image_id?: string;
  published?: boolean;
  id: number | string;
  name_en: string;
  name_ar: string;
  brand_id: string;
  brand_name: string;
  product_type_id: string;
  category: string;
  product_type_detail_id?: string;
  product_type_detail_name?: string;
  suitability: 'none' | 'hair' | 'skin';
  hair_type_ids?: string[];
  skin_type_ids?: string[];
  description_en: string;
  description_ar: string;
  ingredients_en: string;
  ingredients_ar: string;
  how_to_use_en: string;
  how_to_use_ar: string;
  price_display: string;
  total_qty: number;
  variants: ProductVariantItem[];
  created_at?: string;
}
