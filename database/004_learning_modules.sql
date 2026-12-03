begin;

-- Katalog dan isi modul pembelajaran.
create table public.learning_modules (
  id uuid primary key default gen_random_uuid(),

  slug text not null unique
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),

  title text not null
    check (char_length(btrim(title)) between 3 and 150),

  summary text not null default '',

  learning_objectives text[] not null default '{}',

  -- Isi materi ditulis dalam format Markdown.
  content_markdown text not null default '',

  sort_order integer not null unique
    check (sort_order > 0),

  is_published boolean not null default false,

  created_at timestamptz not null default now()
);

alter table public.learning_modules enable row level security;

-- Pengguna aplikasi hanya diberi izin membaca.
revoke all on table public.learning_modules
from anon, authenticated;

grant select on table public.learning_modules
to authenticated;

-- Modul draf tidak dapat dibaca melalui aplikasi.
create policy "learning_modules_select_published"
on public.learning_modules
for select
to authenticated
using (is_published = true);

-- Kerangka enam modul.
-- Belum diterbitkan karena isi materinya akan kita susun bertahap.
insert into public.learning_modules (
  slug,
  title,
  summary,
  learning_objectives,
  sort_order
)
values
(
  'mengenal-antarmuka-spreadsheet',
  'Mengenal Antarmuka Spreadsheet',
  'Mengenali bagian lembar kerja serta memahami alamat sel dan rentang data.',
  array[
    'Membedakan workbook dan worksheet.',
    'Mengidentifikasi baris, kolom, sel, dan formula bar.',
    'Menentukan alamat sel dan rentang data.'
  ],
  1
),
(
  'memasukkan-dan-mengelola-data',
  'Memasukkan dan Mengelola Data',
  'Berlatih memasukkan, memperbaiki, dan mengelola data sederhana.',
  array[
    'Memasukkan teks dan angka pada sel yang sesuai.',
    'Mengedit dan menghapus isi sel.',
    'Memilih serta menyalin rentang data.'
  ],
  2
),
(
  'rumus-dasar',
  'Rumus Dasar',
  'Menggunakan operasi hitung dan fungsi dasar untuk mengolah data.',
  array[
    'Menulis rumus menggunakan referensi sel.',
    'Menggunakan SUM, AVERAGE, MIN, dan MAX.',
    'Menafsirkan hasil perhitungan sesuai konteks data.'
  ],
  3
),
(
  'memformat-tabel',
  'Memformat Tabel',
  'Menyajikan tabel yang rapi dan mudah dibaca.',
  array[
    'Menerapkan format angka sesuai jenis data.',
    'Mengatur perataan, border, dan tampilan judul tabel.',
    'Membedakan perubahan tampilan dengan perubahan nilai data.'
  ],
  4
),
(
  'sort-dan-filter',
  'Sort dan Filter',
  'Mengurutkan dan menyaring data berdasarkan kebutuhan.',
  array[
    'Mengurutkan data berdasarkan kriteria tertentu.',
    'Menyaring data berdasarkan kondisi yang ditentukan.',
    'Menjaga keterkaitan data antar-kolom saat pengurutan.'
  ],
  5
),
(
  'grafik-dan-proyek-akhir',
  'Grafik dan Proyek Akhir',
  'Mengolah dan menyajikan data dalam sebuah proyek sederhana.',
  array[
    'Memilih jenis grafik sesuai tujuan penyajian data.',
    'Membuat grafik dari rentang data yang tepat.',
    'Menggabungkan pengolahan data, rumus, dan penyajian hasil.'
  ],
  6
);

commit;