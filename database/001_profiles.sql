begin;

-- Profil terhubung dengan akun Supabase Auth.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default ''
    check (char_length(full_name) <= 100),
  role text not null default 'siswa'
    check (role in ('siswa', 'guru')),
  created_at timestamptz not null default now()
);

-- Aktifkan pembatasan akses per pengguna.
alter table public.profiles enable row level security;

-- Batasi izin akses dari aplikasi.
revoke all on table public.profiles from anon, authenticated;

grant usage on schema public to authenticated;
grant select on table public.profiles to authenticated;
grant update (full_name) on table public.profiles to authenticated;

-- Pengguna hanya dapat membaca profil sendiri.
create policy "profiles_select_own"
on public.profiles
for select
to authenticated
using ((select auth.uid()) = id);

-- Pengguna hanya dapat memperbarui profil sendiri.
-- Izin kolom di atas membatasi perubahan hanya pada full_name.
create policy "profiles_update_own"
on public.profiles
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

-- Buat profil otomatis setelah akun terdaftar.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    left(
      btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')),
      100
    ),
    'siswa'
  );

  return new;
end;
$$;

-- Fungsi hanya digunakan melalui trigger.
revoke execute on function public.handle_new_user()
from public, anon, authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

-- Lengkapi profil jika sudah ada akun sebelum skrip dijalankan.
insert into public.profiles (id, full_name, role)
select
  id,
  left(
    btrim(coalesce(raw_user_meta_data ->> 'full_name', '')),
    100
  ),
  'siswa'
from auth.users
on conflict (id) do nothing;

commit;