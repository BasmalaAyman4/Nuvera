alter table public.point_options add constraint points_integration_pending check(not is_active);
create function public.get_stock_quantities() returns table(variant_id uuid,on_hand bigint,reserved bigint) language plpgsql stable security definer set search_path='' as $$ begin if auth.uid() is null or not public.has_permission('products.view') then raise exception 'Permission denied'; end if; return query select b.variant_id,b.on_hand,b.reserved from public.inventory_balances b; end; $$;
revoke all on function public.get_stock_quantities() from public,anon;
grant execute on function public.get_stock_quantities() to authenticated;
