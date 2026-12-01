'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requirePermission } from '@/features/access-control/server';
import { referenceModuleSchema, referenceSchema } from './reference';
import {
  supportsReferenceImage,
  referenceImageBucket,
} from './reference-image';
import { prepareReferenceImage } from './prepare-reference-image';
export async function saveReference(input: unknown, media?: FormData) {
  const parsed = z
    .object({
      module: referenceModuleSchema,
      id: z.uuid().optional(),
      data: referenceSchema,
      removeImage: z.boolean().optional().default(false),
    })
    .safeParse(input);
  if (!parsed.success) return { error: 'Check the names and parent type.' };
  const { module, id, data, removeImage } = parsed.data;
  const { client, user } = await requirePermission(
    id ? 'products.update' : 'products.create',
  );
  const file = media?.get('image');
  if (file != null && !(file instanceof File))
    return { error: 'Invalid image upload.' };
  if ((file || removeImage) && !supportsReferenceImage(module))
    return { error: 'Images are only supported for brands and product types.' };
  if (module === 'product_type_details') {
    if (!data.product_type_id)
      return { error: 'Select a parent product type.' };
    const { data: parent } = await client
      .from('product_types')
      .select('id')
      .eq('id', data.product_type_id)
      .eq('is_active', true)
      .maybeSingle();
    if (!parent) return { error: 'Select an active parent product type.' };
  }
  let uploadedPath: string | undefined;
  if (file instanceof File) {
    let bytes: Buffer;
    try {
      bytes = await prepareReferenceImage(file);
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : 'Invalid image.',
      };
    }
    uploadedPath = `${user.id}/${module}/${crypto.randomUUID()}.webp`;
    const { error } = await client.storage
      .from(referenceImageBucket)
      .upload(uploadedPath, bytes, {
        contentType: 'image/webp',
        cacheControl: '31536000',
        upsert: false,
      });
    if (error)
      return { error: 'Could not upload the image. Please try again.' };
  }
  let result;
  if (module === 'product_type_details') {
    const values = {
      name_en: data.name_en,
      name_ar: data.name_ar,
      product_type_id: data.product_type_id!,
    };
    result = id
      ? await client
          .from(module)
          .update(values)
          .eq('id', id)
          .select('id')
          .single()
      : await client.from(module).insert(values).select('id').single();
  } else if (supportsReferenceImage(module)) {
    const values = {
      name_en: data.name_en,
      name_ar: data.name_ar,
      ...(uploadedPath || removeImage
        ? { image_path: uploadedPath ?? null }
        : {}),
    };
    result = id
      ? await client
          .from(module)
          .update(values)
          .eq('id', id)
          .select('id')
          .single()
      : await client.from(module).insert(values).select('id').single();
  } else {
    const values = { name_en: data.name_en, name_ar: data.name_ar };
    result = id
      ? await client
          .from(module)
          .update(values)
          .eq('id', id)
          .select('id')
          .single()
      : await client.from(module).insert(values).select('id').single();
  }
  if (result.error) {
    // Only the new, unreferenced upload is removed; existing images remain intact.
    if (uploadedPath) {
      const cleanup = await client.storage
        .from(referenceImageBucket)
        .remove([uploadedPath]);
      if (cleanup.error)
        console.error('Reference image cleanup requires retry:', uploadedPath);
    }
    return {
      error:
        result.error.code === '23505'
          ? 'This name already exists.'
          : 'Could not save this record.',
    };
  }
  revalidatePath('/admin');
  revalidatePath('/admin/catalog');
  revalidatePath(`/admin/catalog/${module}`);
  revalidatePath('/admin/products');
  revalidatePath('/en');
  revalidatePath('/ar');
  return { success: true };
}
export async function toggleReference(input: unknown) {
  const { module, id, active } = z
    .object({
      module: referenceModuleSchema,
      id: z.uuid(),
      active: z.boolean(),
    })
    .parse(input);
  const { client } = await requirePermission('products.update');
  const { error } = await client
    .from(module)
    .update({ is_active: active })
    .eq('id', id)
    .select('id')
    .single();
  if (error) return { error: 'Unable to update status.' };
  revalidatePath('/admin/catalog');
  revalidatePath('/admin/products');
  revalidatePath('/en');
  revalidatePath('/ar');
  return { success: true };
}
