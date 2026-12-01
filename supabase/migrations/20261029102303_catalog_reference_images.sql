alter table public.brands add column image_path text
  check (image_path is null or image_path ~ '^[0-9a-f-]{36}/brands/[0-9a-f-]{36}[.]webp$');
alter table public.product_types add column image_path text
  check (image_path is null or image_path ~ '^[0-9a-f-]{36}/product_types/[0-9a-f-]{36}[.]webp$');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('catalog-reference-images', 'catalog-reference-images', true, 2097152, array['image/webp']);

create policy "Staff insert reference images" on storage.objects for insert to authenticated
with check (
  bucket_id = 'catalog-reference-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and (storage.foldername(name))[2] in ('brands', 'product_types')
  and storage.extension(name) = 'webp'
  and (public.has_permission('products.create') or public.has_permission('products.update'))
);
create policy "Staff read own reference image objects" on storage.objects for select to authenticated
using (
  bucket_id = 'catalog-reference-images' and owner_id = (select auth.uid())::text
  and (public.has_permission('products.create') or public.has_permission('products.update'))
);
create policy "Staff remove unattached own reference images" on storage.objects for delete to authenticated
using (
  bucket_id = 'catalog-reference-images' and owner_id = (select auth.uid())::text
  and public.has_permission('products.view')
  and (public.has_permission('products.create') or public.has_permission('products.update'))
  and not exists (select 1 from public.brands where image_path = storage.objects.name)
  and not exists (select 1 from public.product_types where image_path = storage.objects.name)
);
create index brands_image_path_idx on public.brands(image_path) where image_path is not null;
create index product_types_image_path_idx on public.product_types(image_path) where image_path is not null;
