import 'server-only';
import { createPublicClient } from '@/lib/supabase/public';
import { referenceImageUrl } from '@/features/catalog/reference-image';

export async function getStoreBrands() {
  const client = createPublicClient();
  const { data, error } = await client
    .from('brands')
    .select('id,name_en,name_ar,image_path')
    .eq('is_active', true)
    .order('name_en')
    .limit(100);
  if (error) {
    console.error('Unable to load public brands:', error.code);
    return [];
  }
  return data.map((brand) => ({
    id: brand.id,
    name_en: brand.name_en,
    name_ar: brand.name_ar,
    image: referenceImageUrl(brand.image_path) ?? null,
  }));
}
