import 'server-only';
import type { createClient } from '@/lib/supabase/server';
import type { CatalogReferences } from './draft';
export async function getCatalogReferences(
  client: Awaited<ReturnType<typeof createClient>>,
): Promise<CatalogReferences> {
  const tables = [
    'brands',
    'product_types',
    'product_type_details',
    'hair_types',
    'skin_types',
    'sizes',
  ] as const;
  const result = await Promise.all(
    tables.map((t) => client.from(t).select('*').order('name_en').limit(1000)),
  );
  if (result.some((r) => r.error))
    throw new Error('Unable to load classification options.');
  return {
    brands: result[0].data ?? [],
    types: result[1].data ?? [],
    details: result[2].data ?? [],
    hair: result[3].data ?? [],
    skin: result[4].data ?? [],
    sizes: result[5].data ?? [],
  };
}
