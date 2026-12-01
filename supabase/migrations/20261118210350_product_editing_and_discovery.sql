alter table public.products add column revision integer not null default 1;
alter table public.products add column last_edit_id uuid;
create trigger audit_product_update after update on public.products for each row execute function private.audit_reference_change();

create function private.update_product(payload jsonb, expected_revision integer, mutation_id uuid)
returns integer language plpgsql security definer set search_path='' as $$
declare old public.products; pid uuid := (payload->>'id')::uuid; v jsonb; img jsonb; ref uuid; existing public.product_variants; current_published boolean;
begin
 if auth.uid() is null or not public.has_permission('products.update') then raise exception 'Permission denied'; end if;
 if mutation_id is null then raise exception 'Missing mutation ID'; end if;
 select * into old from public.products where id=pid for update;
 if not found then raise exception 'Product not found'; end if;
 if old.last_edit_id=mutation_id then
  if old.data=payload then return old.revision; end if;
  raise exception 'This save already completed. Reload the product.';
 end if;
 if old.revision<>expected_revision then raise exception 'Product changed in another session. Reload before saving.'; end if;
 if jsonb_typeof(payload->'variants')<>'array' or jsonb_array_length(payload->'variants') not between 1 and 50
 or coalesce(length(trim(payload->>'name_en')),0) not between 1 and 200
 or coalesce(length(trim(payload->>'name_ar')),0) not between 1 and 200
 or coalesce((payload->>'total_qty')::numeric,0)<>0 then raise exception 'Invalid product'; end if;
 if not exists(select 1 from public.brands where id=(payload->>'brand_id')::uuid and (is_active or id=old.brand_id))
 or not exists(select 1 from public.product_types where id=(payload->>'product_type_id')::uuid and (is_active or id=old.product_type_id))
 or not exists(select 1 from public.product_type_details where id=(payload->>'product_type_detail_id')::uuid and product_type_id=(payload->>'product_type_id')::uuid and (is_active or id=old.product_type_detail_id))
 then raise exception 'Invalid classification'; end if;
 if payload->>'suitability' not in ('none','hair','skin')
 or jsonb_typeof(payload->'hair_type_ids')<>'array' or jsonb_typeof(payload->'skin_type_ids')<>'array'
 or (payload->>'suitability'<>'hair' and jsonb_array_length(payload->'hair_type_ids')>0)
 or (payload->>'suitability'<>'skin' and jsonb_array_length(payload->'skin_type_ids')>0)
 then raise exception 'Invalid suitability'; end if;
 if payload->>'suitability'='hair' then
  if jsonb_array_length(payload->'hair_type_ids')=0 then raise exception 'Select hair types'; end if;
  for ref in select value::uuid from jsonb_array_elements_text(payload->'hair_type_ids') loop
   if not exists(select 1 from public.hair_types where id=ref and (is_active or old.data->'hair_type_ids' ? ref::text)) then raise exception 'Invalid hair type'; end if;
  end loop;
 end if;
 if payload->>'suitability'='skin' then
  if jsonb_array_length(payload->'skin_type_ids')=0 then raise exception 'Select skin types'; end if;
  for ref in select value::uuid from jsonb_array_elements_text(payload->'skin_type_ids') loop
   if not exists(select 1 from public.skin_types where id=ref and (is_active or old.data->'skin_type_ids' ? ref::text)) then raise exception 'Invalid skin type'; end if;
  end loop;
 end if;
 if (select count(*)<>count(distinct v->>'id') from jsonb_array_elements(payload->'variants') v) then raise exception 'Duplicate variant'; end if;
 if exists(select 1 from public.product_variants pv where pv.product_id=pid and not exists(select 1 from jsonb_array_elements(payload->'variants') v where (v->>'id')::uuid=pv.id))
 then raise exception 'Keep existing variants; deactivate them instead of deleting.'; end if;
 for v in select value from jsonb_array_elements(payload->'variants') loop
  select * into existing from public.product_variants where id=(v->>'id')::uuid;
  if found and (existing.product_id<>pid or existing.size_id<>(v->>'sizeId')::uuid) then raise exception 'Existing variant identity cannot change'; end if;
  if not exists(select 1 from public.sizes where id=(v->>'sizeId')::uuid and (is_active or id=existing.size_id))
  or coalesce((v->>'stock')::numeric,0)<>0 or jsonb_typeof(v->'images')<>'array' or jsonb_array_length(v->'images')>10 then raise exception 'Invalid variant'; end if;
  for img in select value from jsonb_array_elements(v->'images') loop
   if not exists(select 1 from storage.objects o where o.bucket_id='product-images' and o.name=img->>'url')
   or not ((img->>'url') like auth.uid()::text || '/%' or exists(
    select 1 from jsonb_array_elements(old.data->'variants') ov cross join lateral jsonb_array_elements(ov->'images') oi where oi->>'url'=img->>'url'))
   then raise exception 'Invalid product image'; end if;
  end loop;
  insert into public.product_variants(id,product_id,size_id,sku,price,compare_at,is_active)
  values((v->>'id')::uuid,pid,(v->>'sizeId')::uuid,v->>'sku',(v->>'price')::numeric,(v->>'compareAt')::numeric,(v->>'active')::boolean)
  on conflict(id) do update set sku=excluded.sku,price=excluded.price,compare_at=excluded.compare_at,is_active=excluded.is_active;
 end loop;
 if payload->>'cover_image_id' is not null and not exists(
  select 1 from jsonb_array_elements(payload->'variants') v cross join lateral jsonb_array_elements(v->'images') i
  where (v->>'active')::boolean and i->>'id'=payload->>'cover_image_id') then raise exception 'Choose a cover from active variants'; end if;
 update public.products set brand_id=(payload->>'brand_id')::uuid,product_type_id=(payload->>'product_type_id')::uuid,
 product_type_detail_id=(payload->>'product_type_detail_id')::uuid,data=payload,revision=revision+1,last_edit_id=mutation_id where id=pid;
 select is_published into current_published from public.storefront_products where id=pid;
 if current_published then
  -- Deactivated historical classifications may be edited; the public RLS still hides them.
  if exists(select 1 from public.brands where id=(payload->>'brand_id')::uuid and is_active)
  and exists(select 1 from public.product_types where id=(payload->>'product_type_id')::uuid and is_active)
  and exists(select 1 from public.product_type_details where id=(payload->>'product_type_detail_id')::uuid and is_active)
  and exists(select 1 from public.product_variants where product_id=pid and is_active)
  then perform private.set_product_publication(pid,true);
  else update public.storefront_products set is_published=false where id=pid;
  end if;
 end if;
 return old.revision+1;
end $$;
revoke all on function private.update_product(jsonb,integer,uuid) from public,anon,authenticated;
grant execute on function private.update_product(jsonb,integer,uuid) to authenticated;
create function public.update_product(payload jsonb,expected_revision integer,mutation_id uuid)
returns integer language sql security invoker set search_path='' as $$ select private.update_product(payload,expected_revision,mutation_id); $$;
revoke all on function public.update_product(jsonb,integer,uuid) from public,anon;
grant execute on function public.update_product(jsonb,integer,uuid) to authenticated;

drop policy "Staff product image upload" on storage.objects;
create policy "Staff product image upload" on storage.objects for insert to authenticated with check(
 bucket_id='product-images' and (storage.foldername(name))[1]=(select auth.uid())::text
 and ((select public.has_permission('products.create')) or (select public.has_permission('products.update'))));
create policy "Product editors read images" on storage.objects for select to authenticated using(bucket_id='product-images' and (select public.has_permission('products.update')));

-- A bounded, read-only public projection; never returns the draft object, costs or orders.
create function private.get_product_detail(target uuid) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object(
 'id',p.id,'name_en',s.name_en,'name_ar',s.name_ar,'brand_en',b.name_en,'brand_ar',b.name_ar,
 'type_en',t.name_en,'type_ar',t.name_ar,'cover_image_id',p.data->>'cover_image_id',
 'description_en',p.data->>'description_en','description_ar',p.data->>'description_ar',
 'ingredients_en',p.data->>'ingredients_en','ingredients_ar',p.data->>'ingredients_ar',
 'how_to_use_en',p.data->>'how_to_use_en','how_to_use_ar',p.data->>'how_to_use_ar',
 'variants',coalesce((select jsonb_agg(jsonb_build_object(
  'id',pv.id,'size_en',sz.name_en,'size_ar',sz.name_ar,'price',pv.price,
  'sale_price',round(pv.price*(100-q.discount_percent)/100,2),'discount_percent',q.discount_percent,
  'available',coalesce(ib.on_hand-ib.reserved,0)>0,
  'images',coalesce((select jsonb_agg(jsonb_build_object('id',img->>'id','path',img->>'url','primary',coalesce((img->>'isPrimary')::boolean,false)) order by n)
    from jsonb_array_elements(v.value->'images') with ordinality as x(img,n)), '[]'::jsonb)
 ) order by v.n)
 from jsonb_array_elements(p.data->'variants') with ordinality v(value,n)
 join public.product_variants pv on pv.id=(v.value->>'id')::uuid and pv.product_id=p.id and pv.is_active
 join public.sizes sz on sz.id=pv.size_id
 left join public.inventory_balances ib on ib.variant_id=pv.id
 ),'[]'::jsonb))
 from public.products p join public.storefront_products s on s.id=p.id and s.is_published
 join public.brands b on b.id=s.brand_id and b.is_active
 join public.product_types t on t.id=s.product_type_id and t.is_active
 cross join lateral private.get_storefront_prices(array[p.id]) q
 where p.id=target;
$$;
revoke all on function private.get_product_detail(uuid) from public,anon,authenticated;
grant execute on function private.get_product_detail(uuid) to anon,authenticated;
create function public.get_product_detail(target uuid) returns jsonb language sql stable security invoker set search_path='' as $$ select private.get_product_detail(target); $$;
revoke all on function public.get_product_detail(uuid) from public;
grant execute on function public.get_product_detail(uuid) to anon,authenticated;

create function private.is_public_product_image(path text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.storefront_products s
 join public.brands b on b.id=s.brand_id and b.is_active join public.product_types t on t.id=s.product_type_id and t.is_active
 join public.products p on p.id=s.id
 cross join lateral jsonb_array_elements(p.data->'variants') v
 join public.product_variants pv on pv.id=(v->>'id')::uuid and pv.product_id=p.id and pv.is_active
 cross join lateral jsonb_array_elements(v->'images') img where s.is_published and img->>'url'=path);
$$;
revoke all on function private.is_public_product_image(text) from public,anon,authenticated;
grant execute on function private.is_public_product_image(text) to anon,authenticated;
create policy "Read published product gallery" on storage.objects for select to anon,authenticated using(bucket_id='product-images' and private.is_public_product_image(name));

create table public.homepage_product_sections(
 id uuid primary key default gen_random_uuid(),
 name_en text not null check(length(name_en) between 1 and 100),name_ar text not null check(length(name_ar) between 1 and 100),
 source text not null check(source in ('new_arrivals','deals','featured','best_selling')),
 product_ids uuid[] not null default '{}' check(cardinality(product_ids)<=12),
 item_limit integer not null default 4 check(item_limit between 1 and 12),
 sort_order integer not null default 0 check(sort_order between 0 and 1000),
 is_active boolean not null default false,revision integer not null default 1
);
alter table public.homepage_product_sections enable row level security;
revoke all on public.homepage_product_sections from anon,authenticated;
grant select on public.homepage_product_sections to anon,authenticated;
grant insert,update on public.homepage_product_sections to authenticated;
create policy "Public active product sections" on public.homepage_product_sections for select to anon,authenticated using(is_active);
create policy "Staff product sections read" on public.homepage_product_sections for select to authenticated using((select public.has_permission('banners.manage')));
create policy "Staff product sections insert" on public.homepage_product_sections for insert to authenticated with check((select public.has_permission('banners.manage')));
create policy "Staff product sections update" on public.homepage_product_sections for update to authenticated using((select public.has_permission('banners.manage'))) with check((select public.has_permission('banners.manage')));
insert into public.homepage_product_sections(name_en,name_ar,source,sort_order,is_active) values
 ('New arrivals','وصل حديثًا','new_arrivals',0,true),('Today’s offers','عروض اليوم','deals',1,true),
 ('Our picks','اختياراتنا','featured',2,false),('Best sellers','الأكثر مبيعًا','best_selling',3,false);
create trigger audit_change after insert or update on public.homepage_product_sections for each row execute function private.audit_reference_change();

create function private.get_section_products(section_id uuid) returns uuid[] language plpgsql stable security definer set search_path='' as $$
declare section public.homepage_product_sections; result uuid[];
begin
 select * into section from public.homepage_product_sections where id=section_id and is_active;
 if not found then return '{}'; end if;
 select array_agg(id order by position) into result from (
  select s.id,row_number() over(order by
    case when section.source='featured' then array_position(section.product_ids,s.id) end asc,
    case when section.source='best_selling' then sales.units end desc,
    s.published_at desc,s.id) position
  from public.storefront_products s
  join public.brands b on b.id=s.brand_id and b.is_active
  join public.product_types t on t.id=s.product_type_id and t.is_active
  left join lateral (select sum(oi.quantity) units from public.order_items oi
   join public.orders o on o.id=oi.order_id and o.status='delivered' and o.payment_status='paid'
   join public.product_variants pv on pv.id=oi.variant_id where pv.product_id=s.id) sales on section.source='best_selling'
  where s.is_published and
   (section.source<>'featured' or s.id=any(section.product_ids)) and
   (section.source<>'deals' or exists(select 1 from public.discounts d where d.is_active and d.starts_at<=now() and d.ends_at>now() and (d.product_id=s.id or d.brand_id=s.brand_id or d.product_type_id=s.product_type_id))) and
   (section.source<>'best_selling' or sales.units>0)
  order by position limit section.item_limit
 ) ranked;
 return coalesce(result,'{}');
end $$;
revoke all on function private.get_section_products(uuid) from public,anon,authenticated;
grant execute on function private.get_section_products(uuid) to anon,authenticated;
create function public.get_section_products(section_id uuid) returns uuid[] language sql stable security invoker set search_path='' as $$ select private.get_section_products(section_id); $$;
revoke all on function public.get_section_products(uuid) from public;
grant execute on function public.get_section_products(uuid) to anon,authenticated;
