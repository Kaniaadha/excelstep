begin;

create or replace function public.submit_practice_1(
  p_class_id uuid,
  p_request_id uuid,
  p_answers jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_role text;
  v_module_id uuid;

  v_existing public.practice_attempts%rowtype;
  v_result public.practice_attempts%rowtype;

  v_answers jsonb := '{}'::jsonb;
  v_feedback jsonb := '[]'::jsonb;

  v_keys text[] := array[
    'q1', 'q2', 'q3', 'q4', 'q5'
  ];

  v_expected text[] := array[
    'B2', 'C3', 'A4', 'B1', 'C4'
  ];

  v_explanations text[] := array[
    'Jumlah Buku berada di kolom B, baris 2, yaitu B2.',
    'Harga Pulpen berada di kolom C, baris 3, yaitu C3.',
    'Nama Penggaris berada di kolom A, baris 4, yaitu A4.',
    'Judul kolom Jumlah berada di kolom B, baris 1, yaitu B1.',
    'Harga Penggaris berada di kolom C, baris 4, yaitu C4.'
  ];

  v_key text;
  v_answer text;
  v_correct boolean;
  v_correct_count integer := 0;
  v_score numeric(5, 2);
  v_count integer;
  i integer;
begin
  -- Identitas berasal dari sesi login, bukan kiriman aplikasi.
  v_user_id := auth.uid();

  if v_user_id is null then
    raise exception 'Silakan masuk ke akun terlebih dahulu.';
  end if;

  if p_class_id is null or p_request_id is null then
    raise exception 'Identitas kelas dan pengiriman wajib tersedia.';
  end if;

  -- Validasi bentuk jawaban.
  if p_answers is null
     or jsonb_typeof(p_answers) <> 'object' then
    raise exception 'Format jawaban tidak valid.';
  end if;

  if octet_length(p_answers::text) > 2048 then
    raise exception 'Ukuran jawaban terlalu besar.';
  end if;

  select count(*)
  into v_count
  from jsonb_object_keys(p_answers);

  if v_count <> 5 then
    raise exception 'Jawab seluruh 5 soal sebelum mengirim.';
  end if;

  -- Hanya menerima q1 sampai q5 dengan alamat sel A1:C4.
  for i in 1..5 loop
    v_key := v_keys[i];

    if not (p_answers ? v_key)
       or jsonb_typeof(p_answers -> v_key) <> 'string' then
      raise exception 'Jawaban soal % belum valid.', i;
    end if;

    v_answer := upper(btrim(p_answers ->> v_key));

    if v_answer !~ '^[A-C][1-4]$' then
      raise exception 'Pilih sel yang tersedia untuk soal %.', i;
    end if;

    v_answers := v_answers ||
      jsonb_build_object(v_key, v_answer);
  end loop;

  -- Kunci baris profil selama transaksi.
  -- Pengiriman bersamaan dari siswa yang sama diproses bergantian.
  select p.role
  into v_role
  from public.profiles p
  where p.id = v_user_id
  for update;

  if v_role is distinct from 'siswa' then
    raise exception 'Pengiriman praktik hanya tersedia untuk akun siswa.';
  end if;

  -- Jika permintaan yang sama sudah berhasil disimpan,
  -- kembalikan hasil sebelumnya tanpa membuat baris baru.
  select pa.*
  into v_existing
  from public.practice_attempts pa
  where pa.student_id = v_user_id
    and pa.request_id = p_request_id;

  if found then
    if v_existing.class_id is distinct from p_class_id
       or v_existing.exercise_code is distinct from 'mengenal-sel'
       or v_existing.exercise_version <> 1
       or v_existing.answers is distinct from v_answers then
      raise exception
        'Identitas pengiriman sudah digunakan untuk jawaban berbeda.';
    end if;

    return to_jsonb(v_existing);
  end if;

  -- Kelas harus aktif.
  perform 1
  from public.classes c
  where c.id = p_class_id
    and c.is_active = true
  for share;

  if not found then
    raise exception 'Kelas tidak tersedia atau sudah nonaktif.';
  end if;

  -- Siswa harus menjadi anggota kelas tersebut.
  perform 1
  from public.class_members cm
  where cm.class_id = p_class_id
    and cm.student_id = v_user_id
  for share;

  if not found then
    raise exception 'Kamu belum bergabung ke kelas ini.';
  end if;

  -- Modul ditentukan oleh server.
  select lm.id
  into v_module_id
  from public.learning_modules lm
  where lm.slug = 'mengenal-antarmuka-spreadsheet'
    and lm.is_published = true
  for share;

  if not found then
    raise exception 'Modul praktik belum tersedia.';
  end if;

  -- Koreksi seluruh jawaban.
  for i in 1..5 loop
    v_key := v_keys[i];
    v_answer := v_answers ->> v_key;
    v_correct := v_answer = v_expected[i];

    if v_correct then
      v_correct_count := v_correct_count + 1;
    end if;

    v_feedback := v_feedback || jsonb_build_array(
      jsonb_build_object(
        'question_id', v_key,
        'answer', v_answer,
        'correct_answer', v_expected[i],
        'is_correct', v_correct,
        'explanation', v_explanations[i]
      )
    );
  end loop;

  v_score := round(v_correct_count::numeric * 100 / 5, 2);

  -- Nilai hanya ditulis melalui fungsi ini.
  insert into public.practice_attempts (
    request_id,
    class_id,
    student_id,
    module_id,
    exercise_code,
    exercise_version,
    answers,
    feedback,
    correct_count,
    question_count,
    score
  )
  values (
    p_request_id,
    p_class_id,
    v_user_id,
    v_module_id,
    'mengenal-sel',
    1,
    v_answers,
    v_feedback,
    v_correct_count,
    5,
    v_score
  )
  returning * into v_result;

  return to_jsonb(v_result);
end;
$$;

-- Hapus izin bawaan, lalu izinkan akun yang sudah login.
revoke all on function public.submit_practice_1(uuid, uuid, jsonb)
  from public, anon, authenticated;

grant execute on function public.submit_practice_1(uuid, uuid, jsonb)
  to authenticated;

commit;

-- Pemeriksaan: hasil yang diharapkan false dan true.
select
  has_function_privilege(
    'anon',
    'public.submit_practice_1(uuid,uuid,jsonb)',
    'EXECUTE'
  ) as anonymous_can_execute,

  has_function_privilege(
    'authenticated',
    'public.submit_practice_1(uuid,uuid,jsonb)',
    'EXECUTE'
  ) as authenticated_can_execute;