create or replace function private.validate_product_section() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 perform pg_advisory_xact_lock(720187);
 if new.is_active and (select count(*) from public.homepage_product_sections where is_active and id<>new.id)>=8 then raise exception 'At most 8 visible product sections'; end if;
 if cardinality(new.product_ids)<>(select count(distinct x) from unnest(new.product_ids) x)
 or (new.source='featured' and new.is_active and cardinality(new.product_ids)=0)
 or (new.source<>'featured' and cardinality(new.product_ids)>0)
 then raise exception 'Invalid section selections'; end if;
 if new.is_active and exists(select 1 from unnest(new.product_ids) as u(pid) where not exists(select 1 from public.storefront_products s where s.id=u.pid))
 then raise exception 'Choose published products'; end if;
 return new;
end $$;
