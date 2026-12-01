revoke all on public.homepage_content from anon, authenticated;
grant select on public.homepage_content to anon,authenticated;
grant insert,update on public.homepage_content to authenticated;
