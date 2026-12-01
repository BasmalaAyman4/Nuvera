alter table public.discounts add column if not exists product_type_id uuid references public.product_types(id);
create index if not exists discounts_product_type_idx on public.discounts(product_type_id);
alter table public.discounts alter column name drop not null;
alter table public.discounts alter column name set default '';
alter table public.discounts drop constraint if exists discounts_check;
alter table public.discounts drop constraint if exists discounts_check1;
alter table public.discounts drop constraint if exists discounts_target_check;
alter table public.discounts add constraint discounts_target_check check(num_nonnulls(brand_id, product_id, product_type_id) = 1);
