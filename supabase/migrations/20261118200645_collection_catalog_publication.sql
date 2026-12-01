-- Public listing is a deliberately small projection, never the private draft JSON.
create table public.storefront_products (
 id uuid primary key references public.products(id),
 product_type_id uuid not null references public.product_types(id),
 brand_id uuid not null references public.brands(id),
 name_en text not null,
 name_ar text not null,
 price numeric(12,2) not null check(price > 0),
 image_path text,
 published_at timestamptz not null default now()
);
alter table public.storefront_products enable row level security;
revoke all on public.storefront_products from anon,authenticated;
grant select on public.storefront_products to anon,authenticated;
create policy "Read visible products" on public.storefront_products for select to anon,authenticated
using (
 exists(select 1 from public.product_types t where t.id=product_type_id and t.is_active)
 and exists(select 1 from public.brands b where b.id=brand_id and b.is_active)
);
create index storefront_products_type_idx on public.storefront_products(product_type_id,published_at desc,id);
create index storefront_products_brand_idx on public.storefront_products(brand_id);
create index storefront_products_image_idx on public.storefront_products(image_path);
create trigger audit_change after insert or update or delete on public.storefront_products
for each row execute function private.audit_reference_change();

create function private.set_product_publication(target uuid, visible boolean)
returns void language plpgsql security definer set search_path='' as $$
declare p public.products; amount numeric; photo text;
begin
 if auth.uid() is null or not public.has_permission('products.update') then raise exception 'Permission denied'; end if;
 select * into p from public.products where id=target for update;
 if not found then raise exception 'Product not found'; end if;
 if not visible then delete from public.storefront_products where id=target; return; end if;
 if not exists(select 1 from public.product_types where id=p.product_type_id and is_active)
 or not exists(select 1 from public.brands where id=p.brand_id and is_active)
 or not exists(select 1 from public.product_type_details where id=p.product_type_detail_id and is_active)
 then raise exception 'Activate the product classification before publishing'; end if;
 select min(price) into amount from public.product_variants where product_id=target and is_active;
 if amount is null or nullif(trim(p.data->>'name_en'),'') is null or nullif(trim(p.data->>'name_ar'),'') is null
 then raise exception 'Add both names and an active priced variant'; end if;
 select img->>'url' into photo
 from jsonb_array_elements(p.data->'variants') v
 join public.product_variants pv on pv.id=(v->>'id')::uuid and pv.product_id=target and pv.is_active
 cross join lateral jsonb_array_elements(v->'images') img
 where exists(select 1 from storage.objects o where o.bucket_id='product-images' and o.name=img->>'url')
 order by coalesce((img->>'isPrimary')::boolean,false) desc, v->>'id', img->>'id' limit 1;
 insert into public.storefront_products(id,product_type_id,brand_id,name_en,name_ar,price,image_path)
 values(target,p.product_type_id,p.brand_id,p.data->>'name_en',p.data->>'name_ar',amount,photo)
 on conflict(id) do update set product_type_id=excluded.product_type_id,brand_id=excluded.brand_id,
 name_en=excluded.name_en,name_ar=excluded.name_ar,price=excluded.price,image_path=excluded.image_path;
end $$;
revoke all on function private.set_product_publication(uuid,boolean) from public,anon,authenticated;
grant execute on function private.set_product_publication(uuid,boolean) to authenticated;
create function public.set_product_publication(target uuid,visible boolean)
returns void language sql security invoker set search_path='' as $$
 select private.set_product_publication(target,visible);
$$;
revoke all on function public.set_product_publication(uuid,boolean) from public,anon;
grant execute on function public.set_product_publication(uuid,boolean) to authenticated;
create policy "Read published product cover" on storage.objects for select to anon,authenticated
using(bucket_id='product-images' and exists(select 1 from public.storefront_products p where p.image_path=name));

-- Validate at the database boundary too; keep deactivated historical links editable.
create function private.validate_collection_types() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if cardinality(new.product_type_ids)>100
 or cardinality(new.product_type_ids)<>(select count(distinct id) from unnest(new.product_type_ids) id)
 or (new.kind<>'card' and cardinality(new.product_type_ids)>0)
 or (new.kind='card' and new.is_active and cardinality(new.product_type_ids)=0)
 then raise exception 'Invalid collection product types'; end if;
 if exists(select 1 from unnest(new.product_type_ids) id where not exists(select 1 from public.product_types t where t.id=id))
 then raise exception 'Unknown product type'; end if;
 return new;
end $$;
revoke all on function private.validate_collection_types() from public,anon,authenticated;
create trigger validate_collection_types before insert or update on public.homepage_content
for each row execute function private.validate_collection_types();
