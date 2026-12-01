'use server';
import { revalidatePath } from 'next/cache';
import { requirePermission } from '@/features/access-control/server';
import { prepareReferenceImage } from '@/features/catalog/prepare-reference-image';
import { contentSchema } from './schema';
import type { Database } from '@/types/database';

export async function saveHomepageContent(input: unknown, media: FormData) {
  const parsed = contentSchema.safeParse(input);
  if (!parsed.success)
    return { error: 'Check the required names, text lengths and sort order.' };

  const { client, user } = await requirePermission('banners.manage');
  const { id, revision, product_type_ids, ...coreValues } = parsed.data;
  if (product_type_ids.length) {
    const types = await client
      .from('product_types')
      .select('id')
      .in('id', product_type_ids)
      .eq('is_active', true);
    if (types.error || types.data.length !== product_type_ids.length)
      return { error: 'Select valid active product types.' };
  }

  const file = media.get('image');
  if (file !== null && !(file instanceof File))
    return { error: 'Invalid image.' };

  let path: string | undefined;
  if (file instanceof File && file.size) {
    let bytes: Buffer;
    try {
      bytes = await prepareReferenceImage(file);
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : 'Invalid image.',
      };
    }
    path = `${user.id}/${crypto.randomUUID()}.webp`;
    const upload = await client.storage
      .from('homepage-images')
      .upload(path, bytes, {
        contentType: 'image/webp',
        cacheControl: '31536000',
      });
    if (upload.error)
      return { error: 'Image upload failed. Please try again.' };
  }

  const nextRevision = revision + 1;

  /** Try to persist `payload`. Returns the saved row id or an error object. */
  async function persist(
    payload: Database['public']['Tables']['homepage_content']['Insert'],
  ) {
    if (id) {
      return client
        .from('homepage_content')
        .update(payload)
        .eq('id', id)
        .eq('revision', revision)
        .select('id')
        .maybeSingle();
    }
    return client
      .from('homepage_content')
      .insert({ ...payload, revision: 1 })
      .select('id')
      .single();
  }

  // Build the full payload (including product_type_ids).
  const fullPayload: Database['public']['Tables']['homepage_content']['Insert'] =
    {
      ...coreValues,
      ...(path ? { image_path: path } : {}),
      product_type_ids,
      revision: nextRevision,
    };

  const result = await persist(fullPayload);

  if (result.error || !result.data) {
    if (path) await client.storage.from('homepage-images').remove([path]);
    return {
      error: result.error
        ? 'Unable to save content.'
        : 'This item changed in another session. Reload before saving.',
    };
  }

  revalidatePath('/admin/content');
  revalidatePath('/en');
  revalidatePath('/ar');
  revalidatePath('/en/products');
  revalidatePath('/ar/products');
  return { success: true };
}
