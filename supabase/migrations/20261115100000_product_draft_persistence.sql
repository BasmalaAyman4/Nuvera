create table public.products (
 id uuid primary key,
 brand_id uuid not null references public.brands(id),
 product_type_id uuid not null references public.product_types(id),
 product_type_detail_id uuid not null references public.product_type_details(id),
 data jsonb not null check(jsonb_typeof(data)='object'),
 status text not null default 'draft' check(status='draft'),
 created_at timestamptz not null default now()
);
create table public.product_variants (
 id uuid primary key,
 product_id uuid not null references public.products(id),
 size_id uuid not null references public.sizes(id),
 sku text not null check(sku ~ '^[A-Za-z0-9_-]{1,80}$'),
 price numeric(12,2) not null check(price>0),
 compare_at numeric(12,2) check(compare_at>price),
 is_active boolean not null default true,
 unique(product_id,size_id)
);
create unique index product_variants_sku_unique on public.product_variants(lower(sku));
create index products_brand_idx on public.products(brand_id);
create index products_type_idx on public.products(product_type_id);
create index products_detail_idx on public.products(product_type_detail_id);
create index product_variants_size_idx on public.product_variants(size_id);
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
revoke all on public.products,public.product_variants from anon,authenticated;
grant select,insert on public.products,public.product_variants to authenticated;
create policy "Staff read products" on public.products for select to authenticated using((select public.has_permission('products.view')) or (select public.has_permission('products.create')));
create policy "Staff create products" on public.products for insert to authenticated with check((select public.has_permission('products.create')));
create policy "Staff read variants" on public.product_variants for select to authenticated using((select public.has_permission('products.view')) or (select public.has_permission('products.create')));
create policy "Staff create variants" on public.product_variants for insert to authenticated with check((select public.has_permission('products.create')));
create trigger audit_change after insert on public.products for each row execute function private.audit_reference_change();
create function public.create_product_draft(payload jsonb) returns uuid language plpgsql security invoker set search_path='' as $$
declare pid uuid := (payload->>'id')::uuid; v jsonb; target uuid;
begin
 if not public.has_permission('products.create') then raise exception 'Permission denied'; end if;
 perform pg_advisory_xact_lock(hashtextextended(pid::text,0));
 if exists(select 1 from public.products where id=pid) then return pid; end if;
 if jsonb_array_length(payload->'variants') not between 1 and 50 then raise exception 'Add 1 to 50 variants'; end if;
 if not exists(select 1 from public.brands where id=(payload->>'brand_id')::uuid and is_active) or not exists(select 1 from public.product_types where id=(payload->>'product_type_id')::uuid and is_active) or not exists(select 1 from public.product_type_details where id=(payload->>'product_type_detail_id')::uuid and product_type_id=(payload->>'product_type_id')::uuid and is_active) then raise exception 'Invalid classification'; end if;
 if payload->>'suitability' not in ('none','hair','skin') then raise exception 'Invalid suitability'; end if;
 if (payload->>'suitability'<>'hair' and jsonb_array_length(payload->'hair_type_ids')>0) or (payload->>'suitability'<>'skin' and jsonb_array_length(payload->'skin_type_ids')>0) then raise exception 'Incompatible suitability'; end if;
 if payload->>'suitability'='hair' then
  if jsonb_array_length(payload->'hair_type_ids')=0 then raise exception 'Select hair types'; end if;
  for target in select value::uuid from jsonb_array_elements_text(payload->'hair_type_ids') loop
   if not exists(select 1 from public.hair_types where id=target and is_active) then raise exception 'Invalid hair type'; end if;
  end loop;
 end if;
 if payload->>'suitability'='skin' then
  if jsonb_array_length(payload->'skin_type_ids')=0 then raise exception 'Select skin types'; end if;
  for target in select value::uuid from jsonb_array_elements_text(payload->'skin_type_ids') loop
   if not exists(select 1 from public.skin_types where id=target and is_active) then raise exception 'Invalid skin type'; end if;
  end loop;
 end if;
 insert into public.products(id,brand_id,product_type_id,product_type_detail_id,data) values(pid,(payload->>'brand_id')::uuid,(payload->>'product_type_id')::uuid,(payload->>'product_type_detail_id')::uuid,payload);
 for v in select value from jsonb_array_elements(payload->'variants') loop
  if not exists(select 1 from public.sizes where id=(v->>'sizeId')::uuid and is_active) then raise exception 'Invalid size'; end if;
  insert into public.product_variants(id,product_id,size_id,sku,price,compare_at,is_active) values((v->>'id')::uuid,pid,(v->>'sizeId')::uuid,v->>'sku',(v->>'price')::numeric,(v->>'compareAt')::numeric,(v->>'active')::boolean);
 end loop;
 return pid;
end; $$;
revoke all on function public.create_product_draft(jsonb) from public,anon;
grant execute on function public.create_product_draft(jsonb) to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('product-images','product-images',false,2097152,array['image/webp']);
create policy "Staff product image upload" on storage.objects for insert to authenticated with check(bucket_id='product-images' and (storage.foldername(name))[1]=(select auth.uid())::text and (select public.has_permission('products.create')));
create policy "Staff product image read" on storage.objects for select to authenticated using(bucket_id='product-images' and ((select public.has_permission('products.view')) or (select public.has_permission('products.create'))));
