-- Comments, watchlists and coming-soon movies.
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste this file -> Run.
-- It is safe to run again: it skips anything that already exists.


-- =====================================================================
-- Comments: anyone can read them, only signed-in users can write them
-- =====================================================================
create table if not exists public.comments (
    id bigint generated always as identity primary key,
    movie_id bigint not null references public.movies (id) on delete cascade,
    user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
    author_name text not null default '',
    content text not null check (char_length(trim(content)) between 1 and 500),
    created_at timestamptz not null default now()
);

create index if not exists comments_movie_id_idx on public.comments (movie_id);

-- Guests cannot read the profiles table, so each comment keeps a copy of its author's name.
-- This trigger fills it in from the profiles table, so nobody can post under someone else's name.
create or replace function public.set_comment_author()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    new.user_id := auth.uid();
    new.created_at := now();

    select trim(p.first_name || ' ' || p.last_name)
    into new.author_name
    from public.profiles p
    where p.profile_id = auth.uid();

    if new.author_name is null or new.author_name = '' then
        new.author_name := 'Movie fan';
    end if;

    return new;
end;
$$;

drop trigger if exists set_comment_author on public.comments;
create trigger set_comment_author
before insert on public.comments
for each row execute function public.set_comment_author();

alter table public.comments enable row level security;

grant select on public.comments to anon, authenticated;
grant insert, delete on public.comments to authenticated;

drop policy if exists "Anyone can read comments" on public.comments;
create policy "Anyone can read comments"
on public.comments for select
to anon, authenticated
using (true);

drop policy if exists "Signed-in users can add comments" on public.comments;
create policy "Signed-in users can add comments"
on public.comments for insert
to authenticated
with check (user_id = (select auth.uid()));

-- Users can delete their own comments, admins (role_id 1) can delete any comment
drop policy if exists "Users delete own comments, admins delete any" on public.comments;
create policy "Users delete own comments, admins delete any"
on public.comments for delete
to authenticated
using (
    user_id = (select auth.uid())
    or exists (
        select 1 from public.profiles p
        where p.profile_id = (select auth.uid()) and p.role_id = 1
    )
);


-- =====================================================================
-- Watchlist: each signed-in user can only see and change their own list
-- =====================================================================
create table if not exists public.watchlist (
    user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
    movie_id bigint not null references public.movies (id) on delete cascade,
    created_at timestamptz not null default now(),
    primary key (user_id, movie_id)
);

alter table public.watchlist enable row level security;

grant select, insert, delete on public.watchlist to authenticated;

drop policy if exists "Users see their own watchlist" on public.watchlist;
create policy "Users see their own watchlist"
on public.watchlist for select
to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Users add to their own watchlist" on public.watchlist;
create policy "Users add to their own watchlist"
on public.watchlist for insert
to authenticated
with check (user_id = (select auth.uid()));

drop policy if exists "Users remove from their own watchlist" on public.watchlist;
create policy "Users remove from their own watchlist"
on public.watchlist for delete
to authenticated
using (user_id = (select auth.uid()));


-- =====================================================================
-- Coming soon movies, shown at the top of the Browse page.
-- Movies whose release date has passed are hidden automatically.
-- Edit or add rows in Table Editor -> upcoming_movies.
-- =====================================================================
create table if not exists public.upcoming_movies (
    id bigint generated always as identity primary key,
    title text not null,
    release_date date not null,
    genre text not null,
    description text not null,
    image_url text
);

alter table public.upcoming_movies enable row level security;

grant select on public.upcoming_movies to anon, authenticated;

drop policy if exists "Anyone can read upcoming movies" on public.upcoming_movies;
create policy "Anyone can read upcoming movies"
on public.upcoming_movies for select
to anon, authenticated
using (true);

-- US release dates as reported in December 2026. Only added if the table is empty.
insert into public.upcoming_movies (title, release_date, genre, description, image_url)
select v.title, v.release_date::date, v.genre, v.description, v.image_url
from (values
    ('Avengers: Doomsday', '2026-12-18', 'Action, Sci-Fi',
     'The Avengers and their allies face Doctor Doom, played by Robert Downey Jr., in the next Avengers film from directors Anthony and Joe Russo.',
     'https://upload.wikimedia.org/wikipedia/en/e/ee/Avengers_Doomsday_poster.jpg'),
    ('Dune: Part Three', '2026-12-18', 'Sci-Fi, Adventure',
     'Denis Villeneuve concludes his Dune trilogy, adapting Frank Herbert''s novel Dune Messiah.',
     'https://upload.wikimedia.org/wikipedia/en/7/7b/Dune_Part_Three_poster.jpg'),
    ('Star Wars: Starfighter', '2027-05-28', 'Sci-Fi, Adventure',
     'A new standalone Star Wars adventure directed by Shawn Levy and starring Ryan Gosling.',
     'https://upload.wikimedia.org/wikipedia/en/1/1e/Star_Wars%2C_Starfighter_poster.jpg'),
    ('Spider-Man: Beyond the Spider-Verse', '2027-06-18', 'Animation, Action',
     'Miles Morales returns to finish the story that began in Into the Spider-Verse and Across the Spider-Verse.',
     'https://upload.wikimedia.org/wikipedia/en/0/0f/Spider-Man_Beyond_the_Spider-Verse_poster.jpg'),
    ('Shrek 5', '2027-06-30', 'Animation, Comedy',
     'Shrek, Donkey and Fiona return in the fifth film of DreamWorks Animation''s fairy-tale comedy series.',
     'https://upload.wikimedia.org/wikipedia/en/b/b6/Shrek_5_film_poster.jpg'),
    ('Man of Tomorrow', '2027-07-09', 'Action, Sci-Fi',
     'James Gunn writes and directs the follow-up to 2025''s Superman for DC Studios.',
     null),
    ('The Batman: Part II', '2027-10-01', 'Crime, Action',
     'Robert Pattinson returns as Batman in Matt Reeves''s sequel to The Batman.',
     'https://upload.wikimedia.org/wikipedia/en/a/a7/The_Batman_Part_II_logo.png'),
    ('Frozen 3', '2027-11-24', 'Animation, Fantasy',
     'Anna, Elsa and their friends return to Arendelle in the third Frozen film from Walt Disney Animation Studios.',
     'https://upload.wikimedia.org/wikipedia/en/a/a5/Frozen_3_logo.png'),
    ('Avengers: Secret Wars', '2027-12-17', 'Action, Sci-Fi',
     'Marvel Studios'' follow-up to Avengers: Doomsday, again directed by Anthony and Joe Russo.',
     'https://upload.wikimedia.org/wikipedia/commons/7/7a/Avengers_Secret_Wars_logo.jpg')
) as v (title, release_date, genre, description, image_url)
where not exists (select 1 from public.upcoming_movies);
