create or replace function private.update_product(payload jsonb, expected_revision integer, mutation_id uuid)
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
 if (select count(*)<>count(distinct e.item->>'id') from jsonb_array_elements(payload->'variants') as e(item)) then raise exception 'Duplicate variant'; end if;
 if exists(select 1 from public.product_variants pv where pv.product_id=pid and not exists(select 1 from jsonb_array_elements(payload->'variants') as e(item) where (e.item->>'id')::uuid=pv.id))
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
  on conflict(id) do update set sku=excluded.sku,price=excluded.price,compare_at=excluded.compare_at,is_active=excluded.is_active where product_variants.product_id=pid and product_variants.size_id=excluded.size_id;
  if not found then raise exception 'Variant identity changed. Reload the product.'; end if;
 end loop;
 if payload->>'cover_image_id' is not null and not exists(
  select 1 from jsonb_array_elements(payload->'variants') as e(item) cross join lateral jsonb_array_elements(e.item->'images') i
  where (e.item->>'active')::boolean and i->>'id'=payload->>'cover_image_id') then raise exception 'Choose a cover from active variants'; end if;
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

create function private.validate_product_section() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 perform pg_advisory_xact_lock(720187);
 if new.is_active and (select count(*) from public.homepage_product_sections where is_active and id<>new.id)>=8 then raise exception 'At most 8 visible product sections'; end if;
 if cardinality(new.product_ids)<>(select count(distinct x) from unnest(new.product_ids) x)
 or (new.source='featured' and new.is_active and cardinality(new.product_ids)=0)
 or (new.source<>'featured' and cardinality(new.product_ids)>0)
 then raise exception 'Invalid section selections'; end if;
 if exists(select 1 from unnest(new.product_ids) as u(pid) where not exists(select 1 from public.storefront_products s where s.id=u.pid))
 then raise exception 'Choose published products'; end if;
 return new;
end $$;
revoke all on function private.validate_product_section() from public,anon,authenticated;
create trigger validate_product_section before insert or update on public.homepage_product_sections for each row execute function private.validate_product_section();
