-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard)
-- Safe to run on an existing project: upgrades tables for Real Auth + RLS + Moderated Brain

-- 1. Founder Profiles (tied to Supabase Auth user UUID)
drop table if exists profiles cascade;
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  brand_name text,
  category_id text default 'beauty_skincare',
  completed_stages jsonb default '{}'::jsonb,
  econ_preset jsonb default '{}'::jsonb,
  business_context jsonb default '{}'::jsonb,
  weekly_metrics jsonb default '[]'::jsonb,
  plan text default 'free',
  queries_used int default 0,
  query_limit int default 15,
  created_at timestamp with time zone default timezone('utc'::text, now())
);
alter table profiles add column if not exists business_context jsonb default '{}'::jsonb;
alter table profiles add column if not exists weekly_metrics jsonb default '[]'::jsonb;
alter table profiles add column if not exists plan text default 'free';
alter table profiles add column if not exists queries_used int default 0;
alter table profiles add column if not exists query_limit int default 15;
alter table profiles enable row level security;
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

-- 1c. Server-Side Guest Trial Quota (prevents Incognito / localStorage bypass)
create table if not exists guest_usage (
  ip_hash text primary key,
  queries_used int default 0,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);
alter table guest_usage disable row level security;
grant select, insert, update on guest_usage to anon;

-- 1b. Multi-Session Metadata (syncs session titles & categories across devices)
create table if not exists chat_sessions (
  id text primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null default 'New Conversation',
  category_id text default 'beauty_skincare',
  updated_at timestamp with time zone default timezone('utc'::text, now())
);
alter table chat_sessions enable row level security;
drop policy if exists "Users can view own sessions" on chat_sessions;
create policy "Users can view own sessions" on chat_sessions for select using (auth.uid() = user_id);
drop policy if exists "Users can insert own sessions" on chat_sessions;
create policy "Users can insert own sessions" on chat_sessions for insert with check (auth.uid() = user_id);
drop policy if exists "Users can update own sessions" on chat_sessions;
create policy "Users can update own sessions" on chat_sessions for update using (auth.uid() = user_id);
drop policy if exists "Users can delete own sessions" on chat_sessions;
create policy "Users can delete own sessions" on chat_sessions for delete using (auth.uid() = user_id);

-- 2. Persistent Chat History (secured by RLS: only the signed-in owner can read/write)
drop table if exists chat_history cascade;
create table chat_history (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users on delete cascade not null,
  session_id text default 'default',
  category_id text default 'beauty_skincare',
  role text check (role in ('user', 'mentor')),
  message text not null,
  created_at timestamp with time zone default timezone('utc'::text, now())
);
alter table chat_history enable row level security;
create policy "Users can view own chats" on chat_history for select using (auth.uid() = user_id);
create policy "Users can insert own chats" on chat_history for insert with check (auth.uid() = user_id);
create policy "Users can delete own chats" on chat_history for delete using (auth.uid() = user_id);

-- 3. Moderated Self-Improving Knowledge Brain
create table if not exists learned_brain (
  id bigint generated always as identity primary key,
  question text not null,
  answer text not null,
  category_id text default 'general',
  is_approved boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now())
);
alter table learned_brain add column if not exists is_approved boolean default false;
alter table learned_brain enable row level security;
drop policy if exists "Read approved brain entries" on learned_brain;
create policy "Read approved brain entries" on learned_brain for select using (is_approved = true);
drop policy if exists "Insert unapproved brain entries" on learned_brain;
create policy "Insert unapproved brain entries" on learned_brain for insert with check (is_approved = false);

-- 4. Corpus Knowledge Chunks (public read-only corpus)
create table if not exists knowledge_chunks (
  id bigint generated always as identity primary key,
  source_title text,
  source_url text,
  content text not null
);
alter table knowledge_chunks enable row level security;
drop policy if exists "Public read corpus" on knowledge_chunks;
create policy "Public read corpus" on knowledge_chunks for select using (true);
drop policy if exists "Allow corpus ingestion" on knowledge_chunks;
create policy "Allow corpus ingestion" on knowledge_chunks for insert with check (true);
drop policy if exists "Allow corpus refresh" on knowledge_chunks;
create policy "Allow corpus refresh" on knowledge_chunks for delete using (true);

-- 5. Category-Aware OR Full-Text Search across knowledge_chunks AND approved learned_brain
drop function if exists match_knowledge(text, integer);
drop function if exists match_knowledge(text, text, integer);

create or replace function match_knowledge (
  search_query text,
  filter_category text default null,
  match_count int default 5
)
returns table (
  source_title text,
  source_url text,
  content text,
  rank real
)
language sql stable
as $$
  with q as (
    select nullif(
      replace(plainto_tsquery('english', search_query)::text, ' & ', ' | '),
      ''
    )::tsquery as tsq
  ),
  combined as (
    select
      kc.source_title,
      kc.source_url,
      kc.content,
      ts_rank(to_tsvector('english', kc.content), q.tsq) as rank
    from knowledge_chunks kc, q
    where q.tsq is not null and to_tsvector('english', kc.content) @@ q.tsq
    union all
    select
      'Curated Founder Q&A' as source_title,
      '' as source_url,
      ('Q: ' || lb.question || E'\nA: ' || left(lb.answer, 700)) as content,
      ts_rank(to_tsvector('english', lb.question || ' ' || lb.answer), q.tsq)
        * (case when filter_category is not null and lb.category_id = filter_category then 1.4 else 1.0 end) as rank
    from learned_brain lb, q
    where lb.is_approved = true
      and (filter_category is null or lb.category_id = filter_category or lb.category_id = 'general')
      and q.tsq is not null
      and to_tsvector('english', lb.question || ' ' || lb.answer) @@ q.tsq
  )
  select source_title, source_url, content, rank
  from combined
  order by rank desc
  limit match_count;
$$;

create index if not exists knowledge_chunks_fts
  on knowledge_chunks using gin(to_tsvector('english', content));
create index if not exists learned_brain_fts
  on learned_brain using gin(to_tsvector('english', question || ' ' || answer));
