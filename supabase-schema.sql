-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard)

-- 1. Founder Profiles
create table if not exists profiles (
  id text primary key,
  email text,
  brand_name text,
  category_id text default 'beauty_skincare',
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 2. Persistent Chat History (uses text user_id for email/phone/guest)
drop table if exists chat_history;
create table chat_history (
  id bigint generated always as identity primary key,
  user_id text not null,
  role text check (role in ('user', 'mentor')),
  message text not null,
  created_at timestamp with time zone default timezone('utc'::text, now())
);
alter table chat_history disable row level security;
grant select, insert on chat_history to anon;
grant usage, select on sequence chat_history_id_seq to anon;

-- 3. Self-Improving Knowledge Brain (auto-populated from every chat)
create table if not exists learned_brain (
  id bigint generated always as identity primary key,
  question text not null,
  answer text not null,
  category_id text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);
alter table learned_brain disable row level security;
grant select, insert on learned_brain to anon;
grant usage, select on sequence learned_brain_id_seq to anon;

-- 4. Corpus Knowledge Chunks (Articles, Podcasts, YouTube summaries)
create table if not exists knowledge_chunks (
  id bigint generated always as identity primary key,
  source_title text,
  source_url text,
  content text not null
);
alter table knowledge_chunks disable row level security;
grant select, insert on knowledge_chunks to anon;
grant usage, select on sequence knowledge_chunks_id_seq to anon;

-- 5. Smart OR-based Full-Text Search across knowledge_chunks AND learned_brain
drop function if exists match_knowledge(text, integer);

create or replace function match_knowledge (
  search_query text,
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
      'Learned from Founder Chats' as source_title,
      '' as source_url,
      ('Q: ' || lb.question || E'\nA: ' || left(lb.answer, 700)) as content,
      ts_rank(to_tsvector('english', lb.question || ' ' || lb.answer), q.tsq) * 1.2 as rank
    from learned_brain lb, q
    where q.tsq is not null and to_tsvector('english', lb.question || ' ' || lb.answer) @@ q.tsq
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
