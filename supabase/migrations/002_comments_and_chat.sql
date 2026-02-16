-- ============================================
-- AniMoShow: Comments & Live Chat Schema
-- Run this in Supabase SQL Editor AFTER 001
-- ============================================

-- ============================================
-- TITLE COMMENTS (per-title discussion)
-- ============================================
create table if not exists public.title_comments (
  id bigint generated always as identity primary key,
  title_id text not null,
  user_id uuid references public.profiles on delete cascade not null,
  content text not null check (char_length(content) > 0 and char_length(content) <= 2000),
  parent_id bigint references public.title_comments on delete cascade,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.title_comments enable row level security;

create policy "Comments are viewable by everyone"
  on public.title_comments for select using (true);

create policy "Authenticated users can insert comments"
  on public.title_comments for insert with check (auth.uid() = user_id);

create policy "Users can update own comments"
  on public.title_comments for update using (auth.uid() = user_id);

create policy "Users can delete own comments"
  on public.title_comments for delete using (auth.uid() = user_id);

create index idx_title_comments_title on public.title_comments (title_id, created_at desc);
create index idx_title_comments_user on public.title_comments (user_id);

-- ============================================
-- COMMUNITY CHAT MESSAGES (real-time)
-- ============================================
create table if not exists public.chat_messages (
  id bigint generated always as identity primary key,
  channel text not null default 'general' check (channel in ('general', 'anime', 'movies', 'tv-shows', 'recommendations')),
  user_id uuid references public.profiles on delete cascade not null,
  content text not null check (char_length(content) > 0 and char_length(content) <= 1000),
  created_at timestamptz default now() not null
);

alter table public.chat_messages enable row level security;

create policy "Chat messages are viewable by everyone"
  on public.chat_messages for select using (true);

create policy "Authenticated users can insert chat messages"
  on public.chat_messages for insert with check (auth.uid() = user_id);

create policy "Users can delete own chat messages"
  on public.chat_messages for delete using (auth.uid() = user_id);

create index idx_chat_messages_channel on public.chat_messages (channel, created_at desc);

-- Enable realtime for chat_messages
alter publication supabase_realtime add table public.chat_messages;
alter publication supabase_realtime add table public.title_comments;
