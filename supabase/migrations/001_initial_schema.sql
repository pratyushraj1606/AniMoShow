-- ============================================
-- AniMoShow Database Schema
-- Run this in Supabase SQL Editor
-- ============================================

-- Enable pgvector for AI recommendations
create extension if not exists vector with schema extensions;

-- ============================================
-- PROFILES (extends Supabase auth.users)
-- ============================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique,
  display_name text,
  avatar_url text,
  bio text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, display_name, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data->>'username',
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================
-- TITLES (cached content from APIs)
-- ============================================
create table public.titles (
  id text primary key,
  tmdb_id integer,
  anilist_id integer,
  mal_id integer,
  imdb_id text,
  type text not null check (type in ('movie', 'tv', 'anime')),
  title text not null,
  original_title text,
  overview text,
  poster_path text,
  backdrop_path text,
  release_date text,
  year integer,
  genres jsonb default '[]',
  runtime integer,
  episode_count integer,
  season_count integer,
  status text,
  studio text,
  tags text[] default '{}',
  popularity float default 0,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.titles enable row level security;

create policy "Titles are viewable by everyone"
  on public.titles for select using (true);

create index idx_titles_type on public.titles (type);
create index idx_titles_tmdb_id on public.titles (tmdb_id);
create index idx_titles_anilist_id on public.titles (anilist_id);
create index idx_titles_popularity on public.titles (popularity desc);

-- ============================================
-- TITLE RATINGS (from external sources)
-- ============================================
create table public.title_ratings (
  id bigint generated always as identity primary key,
  title_id text references public.titles on delete cascade not null,
  source text not null check (source in ('imdb', 'rottentomatoes', 'metacritic', 'tmdb', 'mal', 'anilist')),
  score float not null,
  max_score float not null,
  vote_count integer,
  updated_at timestamptz default now() not null,
  unique (title_id, source)
);

alter table public.title_ratings enable row level security;

create policy "Title ratings are viewable by everyone"
  on public.title_ratings for select using (true);

-- ============================================
-- TITLE EMBEDDINGS (for AI recommendations)
-- ============================================
create table public.title_embeddings (
  title_id text references public.titles on delete cascade primary key,
  embedding vector(1536) not null,
  model text default 'text-embedding-3-small',
  created_at timestamptz default now() not null
);

alter table public.title_embeddings enable row level security;

create policy "Embeddings are viewable by everyone"
  on public.title_embeddings for select using (true);

-- HNSW index for fast similarity search
create index idx_title_embeddings_cosine
  on public.title_embeddings
  using hnsw (embedding vector_cosine_ops)
  with (m = 16, ef_construction = 64);

-- ============================================
-- USER RATINGS
-- ============================================
create table public.user_ratings (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles on delete cascade not null,
  title_id text not null,
  score integer not null check (score >= 1 and score <= 10),
  review_text text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  unique (user_id, title_id)
);

alter table public.user_ratings enable row level security;

create policy "Ratings are viewable by everyone"
  on public.user_ratings for select using (true);

create policy "Users can insert own ratings"
  on public.user_ratings for insert with check (auth.uid() = user_id);

create policy "Users can update own ratings"
  on public.user_ratings for update using (auth.uid() = user_id);

create policy "Users can delete own ratings"
  on public.user_ratings for delete using (auth.uid() = user_id);

create index idx_user_ratings_user on public.user_ratings (user_id);
create index idx_user_ratings_title on public.user_ratings (title_id);

-- ============================================
-- USER WATCHLIST
-- ============================================
create table public.user_watchlist (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles on delete cascade not null,
  title_id text not null,
  title_data jsonb not null default '{}',
  status text not null default 'want' check (status in ('want', 'watching', 'completed', 'dropped')),
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  unique (user_id, title_id)
);

alter table public.user_watchlist enable row level security;

create policy "Users can view own watchlist"
  on public.user_watchlist for select using (auth.uid() = user_id);

create policy "Users can insert own watchlist"
  on public.user_watchlist for insert with check (auth.uid() = user_id);

create policy "Users can update own watchlist"
  on public.user_watchlist for update using (auth.uid() = user_id);

create policy "Users can delete from own watchlist"
  on public.user_watchlist for delete using (auth.uid() = user_id);

-- ============================================
-- USER TASTE PROFILE (embedding of their preferences)
-- ============================================
create table public.user_taste_profiles (
  user_id uuid references public.profiles on delete cascade primary key,
  embedding vector(1536),
  top_genres jsonb default '[]',
  top_tags text[] default '{}',
  ratings_count integer default 0,
  updated_at timestamptz default now() not null
);

alter table public.user_taste_profiles enable row level security;

create policy "Users can view own taste profile"
  on public.user_taste_profiles for select using (auth.uid() = user_id);

create policy "Users can upsert own taste profile"
  on public.user_taste_profiles for insert with check (auth.uid() = user_id);

create policy "Users can update own taste profile"
  on public.user_taste_profiles for update using (auth.uid() = user_id);

-- ============================================
-- FUNCTION: Find similar titles by embedding
-- ============================================
create or replace function public.find_similar_titles(
  query_embedding vector(1536),
  match_count int default 10,
  filter_type text default null
)
returns table (
  title_id text,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    te.title_id,
    1 - (te.embedding <=> query_embedding) as similarity
  from public.title_embeddings te
  join public.titles t on t.id = te.title_id
  where (filter_type is null or t.type = filter_type)
  order by te.embedding <=> query_embedding
  limit match_count;
end;
$$;

-- ============================================
-- FUNCTION: Get personalized recommendations
-- ============================================
create or replace function public.get_recommendations_for_user(
  p_user_id uuid,
  match_count int default 20
)
returns table (
  title_id text,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    te.title_id,
    1 - (te.embedding <=> utp.embedding) as similarity
  from public.title_embeddings te
  join public.titles t on t.id = te.title_id
  join public.user_taste_profiles utp on utp.user_id = p_user_id
  where utp.embedding is not null
    and te.title_id not in (
      select ur.title_id from public.user_ratings ur where ur.user_id = p_user_id
    )
    and te.title_id not in (
      select uw.title_id from public.user_watchlist uw where uw.user_id = p_user_id and uw.status = 'completed'
    )
  order by te.embedding <=> utp.embedding
  limit match_count;
end;
$$;
