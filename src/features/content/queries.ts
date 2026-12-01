import 'server-only';
import { cache } from 'react';
import { createPublicClient } from '@/lib/supabase/public';
import { contentSchema, type HomeContent } from './schema';

export const getHomepageContent = cache(async (): Promise<HomeContent[]> => {
  const client = createPublicClient();
  const { data, error } = await client
    .from('homepage_content')
    .select('*')
    .eq('is_active', true)
    .order('sort_order')
    .order('id');
  if (error) {
    console.error('Homepage content unavailable:', error.code);
    return [];
  }
  return data.flatMap((row) => {
    const parsed = contentSchema.safeParse(row);
    return parsed.success
      ? [{ ...parsed.data, id: row.id, image_path: row.image_path }]
      : [];
  });
});
