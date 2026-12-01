create or replace function private.get_product_detail(target uuid) returns jsonb language sql stable security definer set search_path='' as $$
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
  'available_quantity',greatest(coalesce(ib.on_hand-ib.reserved,0),0),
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
