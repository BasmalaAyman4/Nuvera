do $$
declare definition text;
begin
 definition:=pg_get_functiondef('private.set_product_publication(uuid,boolean)'::regprocedure);
 definition:=replace(definition,'order by coalesce((img->>''isPrimary'')::boolean,false) desc',
 'order by coalesce(img->>''id''=p.data->>''cover_image_id'',false) desc,coalesce((img->>''isPrimary'')::boolean,false) desc');
 execute definition;
end $$;
create function private.validate_product_payload() returns trigger language plpgsql security invoker set search_path='' as $$
declare field text;
begin
 if new.data->>'suitability' is null or new.data->>'suitability' not in ('none','hair','skin')
 or jsonb_typeof(new.data->'variants') is distinct from 'array'
 or jsonb_typeof(new.data->'hair_type_ids') is distinct from 'array'
 or jsonb_typeof(new.data->'skin_type_ids') is distinct from 'array'
 then raise exception 'Invalid product data'; end if;
 foreach field in array array['description_en','description_ar','ingredients_en','ingredients_ar','how_to_use_en','how_to_use_ar'] loop
  if length(new.data->>field)>50000 then raise exception 'Product text is too long'; end if;
 end loop;
 return new;
end $$;
revoke all on function private.validate_product_payload() from public,anon,authenticated;
create trigger validate_product_payload before insert or update on public.products for each row execute function private.validate_product_payload();
