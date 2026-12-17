-- TeachUp: ma'lumotlar bazasi sxemasi
-- Supabase > SQL Editor > New query: shu faylni to'liq qo'yib, "Run" bosing.

-- ============ JADVALLAR ============

create table if not exists public.groups (
  id bigint generated always as identity primary key,
  name text not null unique,
  kind text not null default 'tajriba' check (kind in ('tajriba','nazorat')),
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  otm text default '',
  faculty text default '',
  course int default 1,
  group_id bigint references public.groups(id),
  role text not null default 'talaba' check (role in ('talaba','oqituvchi','admin')),
  consent boolean not null default false,
  about text default '',
  best_diary bigint[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb
);
insert into public.settings (id, data) values (1, '{}'::jsonb) on conflict (id) do nothing;

create table if not exists public.attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  answers jsonb not null,
  pct jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.topic_progress (
  user_id uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  topic_key text not null,
  passed boolean not null default false,
  best_score int not null default 0,
  tries int not null default 0,
  retry_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, topic_key)
);

create table if not exists public.sim_results (
  user_id uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  scenario_id text not null,
  points int not null,
  max_points int not null,
  choices jsonb,
  created_at timestamptz not null default now(),
  primary key (user_id, scenario_id)   -- statistikaga faqat birinchi urinish
);

create table if not exists public.diary (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  type text not null,
  answers jsonb not null,
  status text not null default 'kutilmoqda' check (status in ('kutilmoqda','baholandi','xato')),
  scores jsonb,
  feedback jsonb,
  total int,
  model text,
  ai_raw text,
  teacher_score int check (teacher_score between 0 and 20),
  teacher_note text,
  created_at timestamptz not null default now()
);

-- ============ YORDAMCHI FUNKSIYALAR ============

create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role in ('oqituvchi','admin') from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false)
$$;

-- Ro'yxatdan o'tganda profil avtomatik yaratiladi
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.profiles (id, full_name, otm, faculty, course, group_id, consent)
  values (
    new.id,
    coalesce(m->>'full_name',''),
    coalesce(m->>'otm',''),
    coalesce(m->>'faculty',''),
    coalesce(nullif(m->>'course','')::int, 1),
    nullif(m->>'group_id','')::bigint,
    coalesce((m->>'consent')::boolean, false)
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Rolni faqat admin o'zgartira oladi
create or replace function public.guard_role() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    raise exception 'Rolni faqat administrator o''zgartira oladi';
  end if;
  return new;
end $$;

drop trigger if exists profiles_guard_role on public.profiles;
create trigger profiles_guard_role before update on public.profiles
  for each row execute function public.guard_role();

-- Talaba o'qituvchi bahosini o'zi qo'ya olmasin
create or replace function public.guard_diary() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_staff() and (
     new.teacher_score is distinct from old.teacher_score or
     new.teacher_note is distinct from old.teacher_note) then
    raise exception 'Bahoni faqat o''qituvchi o''zgartira oladi';
  end if;
  return new;
end $$;

drop trigger if exists diary_guard on public.diary;
create trigger diary_guard before update on public.diary
  for each row execute function public.guard_diary();

-- ============ XAVFSIZLIK (RLS) ============

alter table public.groups enable row level security;
alter table public.profiles enable row level security;
alter table public.settings enable row level security;
alter table public.attempts enable row level security;
alter table public.topic_progress enable row level security;
alter table public.sim_results enable row level security;
alter table public.diary enable row level security;

-- guruhlar: ro'yxatdan o'tish sahifasida hamma ko'radi, faqat admin o'zgartiradi
drop policy if exists g_read on public.groups;
create policy g_read on public.groups for select to anon, authenticated using (true);
drop policy if exists g_admin on public.groups;
create policy g_admin on public.groups for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- profillar
drop policy if exists p_read on public.profiles;
create policy p_read on public.profiles for select to authenticated using (id = auth.uid() or public.is_staff());
drop policy if exists p_update on public.profiles;
create policy p_update on public.profiles for update to authenticated using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

-- sozlamalar
drop policy if exists s_read on public.settings;
create policy s_read on public.settings for select to authenticated using (true);
drop policy if exists s_write on public.settings;
create policy s_write on public.settings for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- talaba ma'lumotlari: o'zi o'qiydi/yozadi, o'qituvchi va admin o'qiydi
do $$
declare t text;
begin
  foreach t in array array['attempts','topic_progress','sim_results','diary'] loop
    execute format('drop policy if exists own_read on public.%I', t);
    execute format('create policy own_read on public.%I for select to authenticated using (user_id = auth.uid() or public.is_staff())', t);
    execute format('drop policy if exists own_insert on public.%I', t);
    execute format('create policy own_insert on public.%I for insert to authenticated with check (user_id = auth.uid())', t);
  end loop;
end $$;

drop policy if exists tp_update on public.topic_progress;
create policy tp_update on public.topic_progress for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- kundalik: talaba o'zinikini (AI natijasi server tomonidan yoziladi), o'qituvchi bahoni yangilaydi
drop policy if exists d_update on public.diary;
create policy d_update on public.diary for update to authenticated using (public.is_staff()) with check (public.is_staff());

-- ============ BOSHLANG'ICH MA'LUMOTLAR ============
insert into public.groups (name, kind) values ('PB-21','tajriba'), ('PB-22','tajriba'), ('PB-23','nazorat')
on conflict (name) do nothing;
