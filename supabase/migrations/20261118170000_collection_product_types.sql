-- Add product_type_ids to homepage_content so collection cards can link to
-- a filtered products listing page.
alter table public.homepage_content
  add column if not exists product_type_ids uuid[] not null default '{}';

comment on column public.homepage_content.product_type_ids is
  'For collection-card rows: the product-type UUIDs whose products should be shown when a visitor clicks the card.';
