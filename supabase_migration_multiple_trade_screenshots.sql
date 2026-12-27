-- TradeVault: support multiple screenshots per trade.
-- Run this once in the Supabase SQL Editor before deploying the multi-screenshot feature.
alter table public.trades
    add column if not exists screenshot_urls jsonb not null default '[]'::jsonb;

-- Existing screenshot_url values remain untouched and are still displayed by the app.
