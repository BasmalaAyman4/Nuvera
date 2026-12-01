-- Public read-only price quote: only published products and public selling prices.
-- No direct access to private discount configuration or product drafts is granted.
create function private.get_storefront_prices(product_ids uuid[])
returns table(product_id uuid, original_price numeric, sale_price numeric, discount_percent numeric)
language sql stable security definer set search_path='' as $$
 select p.id,p.price,round(p.price*(100-coalesce(d.percent,0))/100,2),coalesce(d.percent,0)
 from public.storefront_products p
 join public.brands b on b.id=p.brand_id and b.is_active
 join public.product_types t on t.id=p.product_type_id and t.is_active
 left join lateral (
  select max(x.percent) as percent from public.discounts x
  where x.is_active and x.starts_at<=now() and x.ends_at>now()
  and (x.product_id=p.id or x.brand_id=p.brand_id or x.product_type_id=p.product_type_id)
 ) d on true
 where p.is_published and p.id=any(product_ids) and cardinality(product_ids)<=24;
$$;
revoke all on function private.get_storefront_prices(uuid[]) from public,anon,authenticated;
grant usage on schema private to anon;
grant execute on function private.get_storefront_prices(uuid[]) to anon,authenticated;
create function public.get_storefront_prices(product_ids uuid[])
returns table(product_id uuid, original_price numeric, sale_price numeric, discount_percent numeric)
language sql stable security invoker set search_path='' as $$
 select * from private.get_storefront_prices(product_ids);
$$;
revoke all on function public.get_storefront_prices(uuid[]) from public;
grant execute on function public.get_storefront_prices(uuid[]) to anon,authenticated;
