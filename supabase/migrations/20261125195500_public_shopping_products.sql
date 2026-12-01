create function public.get_shopping_products(product_ids uuid[]) returns jsonb
language plpgsql stable security invoker set search_path='' as $$
begin
 if cardinality(product_ids) > 24 then raise exception 'Too many products'; end if;
 return coalesce((
 select jsonb_agg(jsonb_build_object('id',d->'id','name_en',d->'name_en','name_ar',d->'name_ar','cover_image_id',d->'cover_image_id','variants',d->'variants'))
 from (select private.get_product_detail(id) as d from (select distinct unnest(product_ids) as id) ids) details where d is not null
 ),'[]'::jsonb);
end;
$$;
revoke all on function public.get_shopping_products(uuid[]) from public;
grant execute on function public.get_shopping_products(uuid[]) to anon,authenticated;
