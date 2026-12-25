-- Additive TradeVault migration: does not delete or rewrite existing data.
alter table public.profiles add column if not exists full_name text;
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('trade-screenshots','trade-screenshots',false,12582912,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
do $$
begin
 if not exists(select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='trade_screenshots_read_own') then
  create policy trade_screenshots_read_own on storage.objects for select to authenticated using(bucket_id='trade-screenshots' and (storage.foldername(name))[1]=auth.uid()::text);
 end if;
 if not exists(select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='trade_screenshots_insert_own') then
  create policy trade_screenshots_insert_own on storage.objects for insert to authenticated with check(bucket_id='trade-screenshots' and (storage.foldername(name))[1]=auth.uid()::text);
 end if;
 if not exists(select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='trade_screenshots_update_own') then
  create policy trade_screenshots_update_own on storage.objects for update to authenticated using(bucket_id='trade-screenshots' and (storage.foldername(name))[1]=auth.uid()::text) with check(bucket_id='trade-screenshots' and (storage.foldername(name))[1]=auth.uid()::text);
 end if;
 if not exists(select 1 from pg_policies where schemaname='storage' and tablename='objects' and policyname='trade_screenshots_delete_own') then
  create policy trade_screenshots_delete_own on storage.objects for delete to authenticated using(bucket_id='trade-screenshots' and (storage.foldername(name))[1]=auth.uid()::text);
 end if;
end $$;
