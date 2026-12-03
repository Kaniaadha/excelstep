begin;

-- Data kelas.
create table public.classes (
  id uuid primary key default gen_random_uuid(),

  teacher_id uuid not null
    references public.profiles(id) on delete restrict,

  name text not null
    check (char_length(btrim(name)) between 3 and 100),

  description text not null default ''
    check (char_length(description) <= 1000),

  -- Dibuat otomatis, bukan ditentukan oleh siswa.
  join_code text not null unique
    default upper(
      substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)
    )
    check (join_code ~ '^[A-F0-9]{12}$'),

  is_active boolean not null default true,

  created_at timestamptz not null default now()
);

-- Keanggotaan siswa dalam kelas.
create table public.class_members (
  class_id uuid not null
    references public.classes(id) on delete cascade,

  student_id uuid not null
    references public.profiles(id) on delete cascade,

  joined_at timestamptz not null default now(),

  -- Siswa yang sama tidak bisa terdaftar dua kali di kelas yang sama.
  primary key (class_id, student_id)
);

-- Indeks untuk pencarian kelas berdasarkan guru dan siswa.
create index classes_teacher_id_idx
  on public.classes (teacher_id);

create index class_members_student_id_idx
  on public.class_members (student_id);

-- Aktifkan Row Level Security.
alter table public.classes enable row level security;
alter table public.class_members enable row level security;

-- Akses aplikasi ditutup dulu.
-- Izin dan kebijakan akan ditambahkan pada langkah berikutnya.
revoke all on table public.classes from anon, authenticated;
revoke all on table public.class_members from anon, authenticated;

commit;