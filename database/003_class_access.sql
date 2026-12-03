begin;

-- Fungsi internal untuk pemeriksaan akses.
-- Schema ini tidak perlu ditambahkan ke Exposed Schemas.
create schema if not exists private;

revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

-- Memeriksa apakah pengguna adalah guru pemilik kelas.
create function private.owns_class(p_class_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.classes c
    where c.id = p_class_id
      and c.teacher_id = (select auth.uid())
  );
$$;

-- Memeriksa apakah pengguna merupakan anggota kelas.
create function private.is_class_member(p_class_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.class_members cm
    where cm.class_id = p_class_id
      and cm.student_id = (select auth.uid())
  );
$$;

revoke all on function private.owns_class(uuid)
from public, anon, authenticated;

revoke all on function private.is_class_member(uuid)
from public, anon, authenticated;

grant execute on function private.owns_class(uuid)
to authenticated;

grant execute on function private.is_class_member(uuid)
to authenticated;

-- Izin membaca data, tetap dibatasi oleh RLS.
grant select on public.classes to authenticated;
grant select on public.class_members to authenticated;

-- Guru hanya boleh mengirim kolom berikut saat membuat kelas.
-- ID, kode kelas, status, dan waktu menggunakan nilai otomatis.
grant insert (teacher_id, name, description)
on public.classes to authenticated;

-- Guru melihat kelas miliknya.
-- Siswa melihat kelas yang sudah diikutinya.
create policy "classes_select_related"
on public.classes
for select
to authenticated
using (
  teacher_id = (select auth.uid())
  or private.is_class_member(id)
);

-- Hanya akun berperan guru yang boleh membuat kelas.
create policy "classes_insert_teacher"
on public.classes
for insert
to authenticated
with check (
  teacher_id = (select auth.uid())
  and exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'guru'
  )
);

-- Guru dapat melihat anggota kelas miliknya.
-- Siswa hanya melihat catatan keanggotaannya sendiri.
create policy "class_members_select_related"
on public.class_members
for select
to authenticated
using (
  student_id = (select auth.uid())
  or private.owns_class(class_id)
);

-- Tambahan akses profil:
-- guru boleh membaca profil siswa yang tergabung di kelasnya.
-- Kebijakan membaca profil sendiri dari skrip pertama tetap berlaku.
create policy "profiles_select_class_teacher"
on public.profiles
for select
to authenticated
using (
  exists (
    select 1
    from public.class_members cm
    where cm.student_id = profiles.id
      and private.owns_class(cm.class_id)
  )
);

-- Bergabung ke kelas melalui kode.
-- Tidak memberikan izin INSERT langsung ke class_members.
create function public.join_class(p_join_code text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_class_id uuid;
  v_code text := upper(btrim(coalesce(p_join_code, '')));
begin
  if v_user_id is null then
    raise exception 'Silakan masuk terlebih dahulu.';
  end if;

  if not exists (
    select 1
    from public.profiles p
    where p.id = v_user_id
      and p.role = 'siswa'
  ) then
    raise exception 'Hanya akun siswa yang dapat bergabung ke kelas.';
  end if;

  if v_code !~ '^[A-F0-9]{12}$' then
    raise exception 'Kode kelas harus terdiri dari 12 karakter yang valid.';
  end if;

  -- Kunci baris selama proses bergabung agar status kelas
  -- tidak berubah di tengah transaksi.
  select c.id
  into v_class_id
  from public.classes c
  where c.join_code = v_code
    and c.is_active = true
  for share;

  if v_class_id is null then
    raise exception 'Kode tidak ditemukan atau kelas sudah tidak aktif.';
  end if;

  -- Mengirim kode yang sama kembali tidak menggandakan anggota.
  insert into public.class_members (class_id, student_id)
  values (v_class_id, v_user_id)
  on conflict (class_id, student_id) do nothing;

  return v_class_id;
end;
$$;

revoke all on function public.join_class(text)
from public, anon, authenticated;

grant execute on function public.join_class(text)
to authenticated;

commit;