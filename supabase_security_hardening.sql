-- TradeVault security hardening migration.
-- Safe for existing data: this changes access policies and bucket settings only.
-- Run in Supabase SQL Editor after deploying the matching application code.

alter table public.profiles enable row level security;
alter table public.trades enable row level security;
alter table storage.objects enable row level security;

-- These are TradeVault-owned tables. Replace their policies with explicit owner-only rules.
do $$
declare p record;
begin
    for p in
        select policyname, tablename
        from pg_policies
        where schemaname = 'public' and tablename in ('profiles', 'trades')
    loop
        execute format('drop policy %I on public.%I', p.policyname, p.tablename);
    end loop;
end $$;

create policy profiles_select_own
    on public.profiles for select to authenticated
    using (auth.uid() = id);

create policy profiles_insert_own
    on public.profiles for insert to authenticated
    with check (auth.uid() = id);

create policy profiles_update_own
    on public.profiles for update to authenticated
    using (auth.uid() = id)
    with check (auth.uid() = id);

create policy trades_select_own
    on public.trades for select to authenticated
    using (auth.uid() = user_id);

create policy trades_insert_own
    on public.trades for insert to authenticated
    with check (auth.uid() = user_id);

create policy trades_update_own
    on public.trades for update to authenticated
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

create policy trades_delete_own
    on public.trades for delete to authenticated
    using (auth.uid() = user_id);

-- Harden the auth trigger against search_path manipulation.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.profiles (id, email)
    values (new.id, new.email)
    on conflict (id) do nothing;
    return new;
end;
$$;

-- Force screenshots to remain private even if the bucket was previously created as public.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
    'trade-screenshots',
    'trade-screenshots',
    false,
    12582912,
    array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = false,
    file_size_limit = 12582912,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- Remove any existing policy that references this bucket, then install per-user rules.
do $$
declare p record;
begin
    for p in
        select policyname
        from pg_policies
        where schemaname = 'storage'
          and tablename = 'objects'
          and (
              coalesce(qual, '') ilike '%trade-screenshots%'
              or coalesce(with_check, '') ilike '%trade-screenshots%'
          )
    loop
        execute format('drop policy %I on storage.objects', p.policyname);
    end loop;
end $$;

create policy trade_screenshots_read_own
    on storage.objects for select to authenticated
    using (
        bucket_id = 'trade-screenshots'
        and (storage.foldername(name))[1] = auth.uid()::text
    );

create policy trade_screenshots_insert_own
    on storage.objects for insert to authenticated
    with check (
        bucket_id = 'trade-screenshots'
        and (storage.foldername(name))[1] = auth.uid()::text
    );

create policy trade_screenshots_update_own
    on storage.objects for update to authenticated
    using (
        bucket_id = 'trade-screenshots'
        and (storage.foldername(name))[1] = auth.uid()::text
    )
    with check (
        bucket_id = 'trade-screenshots'
        and (storage.foldername(name))[1] = auth.uid()::text
    );

create policy trade_screenshots_delete_own
    on storage.objects for delete to authenticated
    using (
        bucket_id = 'trade-screenshots'
        and (storage.foldername(name))[1] = auth.uid()::text
    );
