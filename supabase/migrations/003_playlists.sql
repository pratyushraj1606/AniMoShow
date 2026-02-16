-- ============================================
-- AniMoShow Playlists Schema
-- Run this in Supabase SQL Editor
-- ============================================

-- Playlists table
create table public.playlists (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  description text default '',
  is_public boolean default false,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.playlists enable row level security;

create policy "Public playlists viewable by everyone"
  on public.playlists for select using (is_public = true or auth.uid() = user_id);

create policy "Users can create own playlists"
  on public.playlists for insert with check (auth.uid() = user_id);

create policy "Users can update own playlists"
  on public.playlists for update using (auth.uid() = user_id);

create policy "Users can delete own playlists"
  on public.playlists for delete using (auth.uid() = user_id);

-- Playlist items table
create table public.playlist_items (
  id uuid default gen_random_uuid() primary key,
  playlist_id uuid references public.playlists(id) on delete cascade not null,
  title_id text not null,
  title_name text not null,
  title_type text not null default 'movie',
  poster_path text,
  position integer default 0,
  added_at timestamptz default now() not null
);

alter table public.playlist_items enable row level security;

create policy "Playlist items viewable if playlist is accessible"
  on public.playlist_items for select using (
    exists (
      select 1 from public.playlists
      where playlists.id = playlist_items.playlist_id
      and (playlists.is_public = true or playlists.user_id = auth.uid())
    )
  );

create policy "Users can add items to own playlists"
  on public.playlist_items for insert with check (
    exists (
      select 1 from public.playlists
      where playlists.id = playlist_items.playlist_id
      and playlists.user_id = auth.uid()
    )
  );

create policy "Users can remove items from own playlists"
  on public.playlist_items for delete using (
    exists (
      select 1 from public.playlists
      where playlists.id = playlist_items.playlist_id
      and playlists.user_id = auth.uid()
    )
  );

-- Indexes
create index idx_playlists_user on public.playlists(user_id);
create index idx_playlist_items_playlist on public.playlist_items(playlist_id);
