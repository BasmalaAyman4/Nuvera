create table public.homepage_content (
 id uuid primary key default gen_random_uuid(),
 kind text not null check (kind in ('hero','card','collection_heading','brands_heading')),
 name_en text not null check (char_length(name_en) between 1 and 140),
 name_ar text not null check (char_length(name_ar) between 1 and 140),
 description_en text not null default '' check (char_length(description_en)<=600),
 description_ar text not null default '' check (char_length(description_ar)<=600),
 cta_en text not null default '' check (char_length(cta_en)<=80),
 cta_ar text not null default '' check (char_length(cta_ar)<=80),
 image_path text check (char_length(image_path)<=500),
 sort_order integer not null default 0 check (sort_order between 0 and 1000),
 is_active boolean not null default true,
 revision integer not null default 1,
 created_at timestamptz not null default now()
);
create index homepage_content_display_idx on public.homepage_content(kind,sort_order,id) where is_active;
alter table public.homepage_content enable row level security;
grant select on public.homepage_content to anon,authenticated;
grant insert,update on public.homepage_content to authenticated;
create policy "Published homepage content" on public.homepage_content for select to anon,authenticated using (is_active);
create policy "Manage homepage read" on public.homepage_content for select to authenticated using ((select public.has_permission('banners.manage')));
create policy "Manage homepage insert" on public.homepage_content for insert to authenticated with check ((select public.has_permission('banners.manage')));
create policy "Manage homepage update" on public.homepage_content for update to authenticated using ((select public.has_permission('banners.manage'))) with check ((select public.has_permission('banners.manage')));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('homepage-images','homepage-images',true,2097152,array['image/webp']);
create policy "Homepage images upload" on storage.objects for insert to authenticated with check (bucket_id='homepage-images' and (storage.foldername(name))[1]=(select auth.uid())::text and (select public.has_permission('banners.manage')));
create policy "Homepage images cleanup" on storage.objects for delete to authenticated using (bucket_id='homepage-images' and (storage.foldername(name))[1]=(select auth.uid())::text and (select public.has_permission('banners.manage')));
create policy "Homepage images staff read" on storage.objects for select to authenticated using (bucket_id='homepage-images' and (select public.has_permission('banners.manage')));

insert into public.homepage_content(kind,name_en,name_ar,description_en,description_ar,cta_en,cta_ar,image_path,sort_order) values
('hero','Niacinamide 10% + Zinc 1%','نياسيناميد ١٠٪ + زنك ١٪','A serum with niacinamide and zinc, in a simple dropper bottle for your everyday skincare ritual.','سيروم بالنياسيناميد والزنك، في عبوة بقطّارة لخطوة بسيطة ضمن روتين العناية اليومي.','Explore the collection','اكتشفي المجموعة','builtin:ordinary',0),
('hero','Hyaluronic Acid 2% + B5','حمض الهيالورونيك ٢٪ + B5','Hyaluronic acid and vitamin B5 in a serum. A dedicated step in your daily skincare collection.','حمض الهيالورونيك وفيتامين B5 في سيروم، لخطوة مخصصة ضمن مجموعة العناية اليومية ببشرتك.','Explore the collection','اكتشفي المجموعة','builtin:hyaluronic',1),
('hero','Natural Moisturizing Factors + HA','عوامل الترطيب الطبيعية + HA','A facial moisturizer with natural moisturizing factors and hyaluronic acid. Complete your ritual with a layer of moisture.','مرطب للوجه بعوامل الترطيب الطبيعية وحمض الهيالورونيك. أكملي روتينك بلمسة من الترطيب.','Explore the collection','اكتشفي المجموعة','builtin:moisturizer',2),
('card','Purify & Balance','نقاء وتوازن','Clarify and refresh your skin with botanical actives.','نقّي بشرتك وأنعشيها بمكونات نباتية فعّالة.','Shop cleansers','تسوّقي المنظفات','builtin:cleansers',0),
('card','Hydrate & Glow','ترطيب وإشراقة','Deep hydration for a plump, radiant complexion.','ترطيب عميق لبشرة ممتلئة ومشرقة.','Shop serums','تسوّقي السيروم','builtin:serums',1),
('card','Nourish & Repair','تغذية وتجديد','Restore and strengthen for healthy, glowing skin.','جدّدي بشرتك وقوّيها لمظهر صحي ومشرق.','Shop moisturizers','تسوّقي المرطبات','builtin:moisturizers',2),
('card','Treat & Transform','عناية وتغيير','Target concerns and reveal your best skin.','عناية موجهة لاحتياجات بشرتك لتظهر بأفضل حال.','Shop treatments','تسوّقي العناية المركّزة','builtin:treatments',3),
('collection_heading','Gentle by Nature, Effective by Science','لطيفة بطبيعتها، فعّالة بالعلم','Featured collection','المجموعة المختارة','View all','عرض الكل',null,0),
('brands_heading','Your favourite brands, all in one place.','علاماتك المفضلة، في مكان واحد.','Brands we bring together','علامات نختارها لكِ','','',null,0);

create trigger audit_change after insert or update on public.homepage_content for each row execute function private.audit_reference_change();
