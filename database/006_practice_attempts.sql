begin;

-- Menyimpan setiap percobaan praktik.
create table public.practice_attempts (
  id uuid primary key default gen_random_uuid(),

  -- Identitas permintaan untuk mencegah penyimpanan ganda
  -- ketika pengiriman yang sama dicoba ulang.
  request_id uuid not null,

  class_id uuid not null
    references public.classes(id) on delete cascade,

  student_id uuid not null
    references public.profiles(id) on delete cascade,

  module_id uuid not null
    references public.learning_modules(id) on delete restrict,

  exercise_code text not null,
  exercise_version integer not null default 1,

  answers jsonb not null,
  feedback jsonb not null,

  correct_count integer not null,
  question_count integer not null,
  score numeric(5, 2) not null,

  submitted_at timestamptz not null default now(),

  constraint practice_request_unique
    unique (student_id, request_id),

  constraint practice_exercise_code_valid
    check (
      char_length(exercise_code) between 1 and 100
    ),

  constraint practice_version_valid
    check (exercise_version > 0),

  constraint practice_answers_valid
    check (jsonb_typeof(answers) = 'object'),

  constraint practice_feedback_valid
    check (jsonb_typeof(feedback) = 'array'),

  constraint practice_question_count_valid
    check (question_count > 0),

  constraint practice_correct_count_valid
    check (
      correct_count >= 0
      and correct_count <= question_count
    ),

  constraint practice_feedback_count_valid
    check (
      jsonb_array_length(feedback) = question_count
    ),

  constraint practice_score_valid
    check (
      score between 0 and 100
      and score = round(
        correct_count::numeric * 100 / question_count,
        2
      )
    )
);

-- Mempercepat pencarian riwayat siswa.
create index practice_attempts_student_date_idx
  on public.practice_attempts (
    student_id,
    submitted_at desc
  );

-- Mempercepat rekap per kelas dan modul.
create index practice_attempts_class_module_idx
  on public.practice_attempts (
    class_id,
    module_id,
    submitted_at desc
  );

create index practice_attempts_module_idx
  on public.practice_attempts (module_id);

-- Aktifkan pembatasan akses per baris.
alter table public.practice_attempts
  enable row level security;

-- Aplikasi tidak boleh memasukkan, mengubah,
-- atau menghapus hasil secara langsung.
revoke all on table public.practice_attempts
  from public, anon, authenticated;

grant select on table public.practice_attempts
  to authenticated;

-- Siswa hanya membaca hasil miliknya.
create policy "practice_attempts_select_own"
  on public.practice_attempts
  for select
  to authenticated
  using (
    student_id = (select auth.uid())
  );

-- Guru membaca hasil dari kelas miliknya.
-- Memakai fungsi yang sudah dibuat pada tahap kelas.
create policy "practice_attempts_select_teacher"
  on public.practice_attempts
  for select
  to authenticated
  using (
    private.owns_class(class_id)
  );

commit;

-- Pemeriksaan tabel dan status RLS.
select
  tablename,
  rowsecurity as rls_enabled
from pg_tables
where schemaname = 'public'
  and tablename = 'practice_attempts';

-- Pemeriksaan kebijakan akses.
select
  policyname,
  cmd
from pg_policies
where schemaname = 'public'
  and tablename = 'practice_attempts'
order by policyname;