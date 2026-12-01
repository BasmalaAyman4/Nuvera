'use server';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { requirePermission } from '@/features/access-control/server';
import { prepareReferenceImage } from './prepare-reference-image';
import { persistedProductSchema } from './persistence-schema';
import { getCatalogReferences } from './queries';
import { validateClassification, validateVariants } from './schema';
import type { Json } from '@/types/database';
import { referencesForEdit, contentFields } from './draft';
import { sanitizeProductContent } from './sanitize-content';
import type { ProductItem } from './product-types';
function refreshProduct(id: string) {
  revalidatePath('/admin/products');
  for (const locale of ['en', 'ar']) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/products`);
    revalidatePath(`/${locale}/products/${id}`);
  }
}
export async function setProductPublication(input: unknown) {
  const parsed = z
    .object({ id: z.uuid(), visible: z.boolean() })
    .safeParse(input);
  if (!parsed.success) return { error: 'Invalid publication request.' };
  const { client } = await requirePermission('products.update');
  const { error } = await client.rpc('set_product_publication', {
    target: parsed.data.id,
    visible: parsed.data.visible,
  });
  if (error)
    return {
      error:
        'Unable to publish. Check active classification, bilingual names and an active priced variant.',
    };
  refreshProduct(parsed.data.id);
  return { success: true };
}
export async function uploadProductImage(
  id: string,
  media: FormData,
  mode: 'create' | 'edit' = 'create',
) {
  const imageId = z.uuid().parse(id);
  const { client, user } = await requirePermission(
    mode === 'edit' ? 'products.update' : 'products.create',
  );
  const file = media.get('image');
  if (!(file instanceof File)) return { error: 'Choose an image.' };
  try {
    const bytes = await prepareReferenceImage(file);
    const path = `${user.id}/${imageId}.webp`;
    const { error } = await client.storage
      .from('product-images')
      .upload(path, bytes, { contentType: 'image/webp', upsert: false });
    if (error && error.message !== 'The resource already exists')
      return { error: 'Could not upload the image. Try again.' };
    return { path };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Invalid image.' };
  }
}
export async function saveProduct(
  input: unknown,
  edit?: { revision: number; mutationId: string },
) {
  const editing = edit
    ? z
        .object({ revision: z.number().int().positive(), mutationId: z.uuid() })
        .safeParse(edit)
    : null;
  if (editing && !editing.success)
    return { error: 'Invalid edit version. Reload the product.' };
  const parsed = persistedProductSchema.safeParse(input);
  if (!parsed.success)
    return { error: 'Check product names, sizes, images and prices.' };
  const { client, user } = await requirePermission(
    edit ? 'products.update' : 'products.create',
  );
  const product = parsed.data;
  const refs = await getCatalogReferences(client);
  let previous: ProductItem | undefined;
  if (edit) {
    const stored = await client
      .from('products')
      .select('data')
      .eq('id', product.id)
      .single();
    if (stored.error) return { error: 'Unable to load the saved product.' };
    previous = persistedProductSchema.parse(stored.data.data);
  }
  const allowedRefs = referencesForEdit(refs, previous);
  const error =
    validateClassification(
      {
        brandId: product.brand_id,
        productTypeId: product.product_type_id,
        detailId: product.product_type_detail_id,
        suitability: product.suitability,
        hairIds: product.hair_type_ids,
        skinIds: product.skin_type_ids,
      },
      allowedRefs,
    ) || validateVariants(product.variants);
  if (error) return { error };
  const previousPaths = new Set(
    previous?.variants.flatMap((v) => v.images.map((image) => image.url)) ?? [],
  );
  if (
    product.cover_image_id &&
    !product.variants.some(
      (v) =>
        v.active &&
        v.images.some((image) => image.id === product.cover_image_id),
    )
  )
    return { error: 'Choose a cover from an active variant.' };
  for (const variant of product.variants) {
    const size = refs.sizes.find((s) => s.id === variant.sizeId);
    if (
      !size ||
      (!size.is_active &&
        !previous?.variants.some(
          (v) => v.id === variant.id && v.sizeId === size.id,
        ))
    )
      return { error: 'Choose an active size.' };
    variant.sizeName = size.name_en;
    for (const image of variant.images)
      if (
        !previousPaths.has(image.url) &&
        !new RegExp(`^${user.id}/[0-9a-f-]{36}\\.webp$`).test(image.url)
      )
        return { error: 'Upload the product images again.' };
  }
  product.brand_name = refs.brands.find(
    (b) => b.id === product.brand_id,
  )!.name_en;
  product.category = refs.types.find(
    (b) => b.id === product.product_type_id,
  )!.name_en;
  product.product_type_detail_name = refs.details.find(
    (b) => b.id === product.product_type_detail_id,
  )!.name_en;
  const prices = product.variants.map((v) => v.price);
  const min = Math.min(...prices),
    max = Math.max(...prices);
  product.price_display =
    min === max ? min.toFixed(2) : `${min.toFixed(2)} – ${max.toFixed(2)}`;
  for (const field of contentFields)
    for (const locale of ['en', 'ar'] as const) {
      const key = `${field.key}_${locale}` as const;
      product[key] = sanitizeProductContent(product[key]);
    }
  const result = edit
    ? await client.rpc('update_product', {
        payload: product as unknown as Json,
        expected_revision: edit.revision,
        mutation_id: edit.mutationId,
      })
    : await client.rpc('create_product_draft', {
        payload: product as unknown as Json,
      });
  if (result.error)
    return {
      error:
        result.error.code === '23505'
          ? 'This SKU is already used. Choose another code.'
          : result.error.code === 'P0001'
            ? result.error.message
            : 'Could not save the product. Your form has been kept; please try again.',
    };
  refreshProduct(product.id);
  const visible = await client
    .from('storefront_products')
    .select('id')
    .eq('id', product.id)
    .maybeSingle();
  return {
    success: true,
    revision: edit ? Number(result.data) : 1,
    published: Boolean(visible.data),
  };
}
