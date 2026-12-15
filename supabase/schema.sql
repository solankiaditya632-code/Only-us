create extension if not exists pgcrypto;

create table if not exists public.couples (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Our little world',
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  couple_id uuid references public.couples(id) on delete set null,
  role text not null default 'partner' check (role in ('admin','partner')),
  created_at timestamptz not null default now()
);

create table if not exists public.couple_members (
  couple_id uuid not null references public.couples(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'partner' check (role in ('admin','partner')),
  joined_at timestamptz not null default now(),
  primary key (couple_id, user_id)
);

create or replace function public.is_couple_member(target_couple uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (
  select 1 from public.couple_members cm
  where cm.couple_id = target_couple and cm.user_id = auth.uid()
); $$;

create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  couple_id uuid references public.couples(id) on delete cascade,
  storage_path text not null,
  caption text,
  created_at timestamptz not null default now()
);

create table if not exists public.letters (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  created_by uuid not null references auth.users(id),
  title text not null,
  body text not null,
  unlock_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.letter_open_events (
  id uuid primary key default gen_random_uuid(),
  letter_id uuid not null references public.letters(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  opened_at timestamptz not null default now()
);

create table if not exists public.daily_moments (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null,
  caption text,
  moment_date date not null default current_date,
  created_at timestamptz not null default now(),
  unique (couple_id, user_id, moment_date)
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  actor_id uuid not null references auth.users(id) on delete cascade,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid references auth.users(id) on delete cascade,
  kind text not null,
  message text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create table if not exists public.safety_checkins (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.live_locations (
  user_id uuid primary key references auth.users(id) on delete cascade,
  couple_id uuid not null references public.couples(id) on delete cascade,
  latitude double precision not null,
  longitude double precision not null,
  updated_at timestamptz not null default now(),
  sharing boolean not null default false
);

create table if not exists public.shared_reels (
  id uuid primary key default gen_random_uuid(),
  added_by uuid not null references auth.users(id) on delete cascade,
  couple_id uuid references public.couples(id) on delete cascade,
  url text not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.couple_members enable row level security;
alter table public.couples enable row level security;
alter table public.memories enable row level security;
alter table public.letters enable row level security;
alter table public.letter_open_events enable row level security;
alter table public.daily_moments enable row level security;
alter table public.activity_logs enable row level security;
alter table public.notifications enable row level security;
alter table public.safety_checkins enable row level security;
alter table public.live_locations enable row level security;
alter table public.shared_reels enable row level security;

create policy "profile self or partner read" on public.profiles for select
using (id = auth.uid() or (couple_id is not null and public.is_couple_member(couple_id)));
create policy "profile self update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "profile self insert" on public.profiles for insert with check (id = auth.uid());

create policy "members see own couple" on public.couple_members for select using (user_id = auth.uid() or public.is_couple_member(couple_id));
create policy "couple members read" on public.couples for select using (public.is_couple_member(id));

create policy "members read memories" on public.memories for select using (public.is_couple_member(couple_id));
create policy "members add memories" on public.memories for insert with check (owner_id = auth.uid() and public.is_couple_member(couple_id));
create policy "owner delete memories" on public.memories for delete using (owner_id = auth.uid() and public.is_couple_member(couple_id));

create policy "members read letters" on public.letters for select using (public.is_couple_member(couple_id));
create policy "members create letters" on public.letters for insert with check (created_by = auth.uid() and public.is_couple_member(couple_id));
create policy "creator update letters" on public.letters for update using (created_by = auth.uid() and public.is_couple_member(couple_id));

create policy "members record letter opens" on public.letter_open_events for insert with check (user_id = auth.uid());
create policy "members read letter opens" on public.letter_open_events for select using (
  exists (select 1 from public.letters l where l.id = letter_id and public.is_couple_member(l.couple_id))
);

create policy "members read daily moments" on public.daily_moments for select using (public.is_couple_member(couple_id));
create policy "user add own daily moment" on public.daily_moments for insert with check (user_id = auth.uid() and public.is_couple_member(couple_id));
create policy "user delete own daily moment" on public.daily_moments for delete using (user_id = auth.uid() and public.is_couple_member(couple_id));

create policy "members read activity" on public.activity_logs for select using (public.is_couple_member(couple_id));
create policy "members add own activity" on public.activity_logs for insert with check (actor_id = auth.uid() and public.is_couple_member(couple_id));

create policy "members read notifications" on public.notifications for select using (public.is_couple_member(couple_id));
create policy "members send notifications" on public.notifications for insert with check (sender_id = auth.uid() and public.is_couple_member(couple_id));
create policy "recipient mark read" on public.notifications for update using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());

create policy "members read safety checkins" on public.safety_checkins for select using (public.is_couple_member(couple_id));
create policy "user add own checkin" on public.safety_checkins for insert with check (user_id = auth.uid() and public.is_couple_member(couple_id));

create policy "members read active location" on public.live_locations for select using (public.is_couple_member(couple_id));
create policy "user upsert own location" on public.live_locations for insert with check (user_id = auth.uid() and public.is_couple_member(couple_id));
create policy "user update own location" on public.live_locations for update using (user_id = auth.uid() and public.is_couple_member(couple_id)) with check (user_id = auth.uid() and public.is_couple_member(couple_id));

create policy "members read reels" on public.shared_reels for select using (public.is_couple_member(couple_id));
create policy "members add reels" on public.shared_reels for insert with check (added_by = auth.uid() and public.is_couple_member(couple_id));

-- New users get a profile row. Couple membership must be created by a trusted invite flow.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name) values (new.id, split_part(new.email, '@', 1))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();
