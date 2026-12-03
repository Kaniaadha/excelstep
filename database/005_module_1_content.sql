begin;

update public.learning_modules
set
  content_markdown = $materi$
## Sebelum mulai

Pernahkah kamu mencatat kebutuhan kegiatan kelas? Nama barang, jumlah,
dan harga akan lebih mudah dibaca ketika ditempatkan dalam tabel.

Pada modul ini, kamu akan mengenali bagian lembar kerja dan menentukan
lokasi data. Keterampilan tersebut menjadi dasar sebelum memasukkan data
dan menggunakan rumus.

**Sasaran:** siswa kelas X yang baru mempelajari spreadsheet.

**Prasyarat:** dapat menggunakan mouse atau touchpad serta mengetik
huruf dan angka.

**Perkiraan waktu belajar:** 20–30 menit, sesuai kecepatan masing-masing.

## Tujuan pembelajaran

Setelah mempelajari modul ini, kamu diharapkan dapat:

1. Membedakan workbook dan worksheet.
2. Mengidentifikasi baris, kolom, sel, dan formula bar.
3. Menentukan alamat sel dan rentang data.

## Petunjuk belajar

1. Baca penjelasan secara berurutan.
2. Perhatikan contoh tabel kebutuhan kelas.
3. Jawab latihan sebelum membaca pembahasannya.
4. Pelajari kembali bagian yang masih membingungkan.
5. Gunakan refleksi di akhir untuk menilai pemahamanmu.

Latihan pada halaman materi ini merupakan latihan mandiri.
Jawabannya belum menghasilkan nilai otomatis.

## 1. Workbook dan worksheet

Dalam Microsoft Excel, sebuah file kerja disebut **workbook**.
Di dalamnya terdapat satu atau beberapa **worksheet**, yaitu lembar
tempat data disusun dalam baris dan kolom.

Bayangkan workbook sebagai buku catatan kegiatan kelas.
Worksheet merupakan lembar-lembar di dalam buku tersebut.

Contoh rancangan:

- Workbook: `Kegiatan_Kelas.xlsx`
- Worksheet pertama: `Kebutuhan`
- Worksheet kedua: `Iuran`
- Worksheet ketiga: `Laporan`

Ketiganya dapat berada dalam satu file. Nama worksheet membantu
membedakan isi setiap lembar.

**Perhatikan:** berpindah worksheet tidak sama dengan membuka file baru.

## 2. Baris, kolom, dan sel

Pada tampilan standar Excel yang menggunakan referensi A1:

- **Kolom** tersusun vertikal dan ditandai huruf, seperti A, B, dan C.
- **Baris** tersusun horizontal dan ditandai angka, seperti 1, 2, dan 3.
- **Sel** merupakan pertemuan satu kolom dengan satu baris.

Alamat sel ditulis dengan **huruf kolom terlebih dahulu**, kemudian
**nomor baris**.

Contoh: `B3` menunjukkan sel pada kolom B dan baris 3.

## 3. Membaca lokasi data

Perhatikan ilustrasi worksheet berikut. Kolom paling kiri yang berisi
nomor merupakan penanda baris, sedangkan A, B, dan C merupakan penanda
kolom.

| Baris | A | B | C |
|---|---|---|---|
| 1 | Barang | Jumlah | Harga Satuan |
| 2 | Buku tulis | 12 | 5000 |
| 3 | Pulpen | 10 | 3000 |
| 4 | Penggaris | 4 | 4000 |

Cara membacanya:

- Sel `A2` berisi nama barang **Buku tulis**.
- Sel `B3` berisi jumlah pulpen, yaitu **10**.
- Sel `C4` berisi harga satuan penggaris, yaitu **4000**.

Misalnya guru meminta kamu memperbaiki jumlah penggaris.
Sel yang perlu dipilih adalah `B4`, karena kolom B memuat jumlah
dan baris 4 memuat data penggaris.

Jangan memilih `C4`: sel tersebut berisi harga satuan.

## 4. Sel aktif, Name Box, dan Formula Bar

**Sel aktif** adalah sel yang sedang menjadi fokus pekerjaan.
Periksa lokasi sel aktif sebelum mengetik agar data masuk ke tempat
yang sesuai.

Pada Excel, **Name Box** berada di sebelah kiri formula bar.
Kotak ini dapat digunakan untuk menuju sel atau range tertentu
dengan mengetik referensinya.

**Formula Bar** digunakan untuk melihat atau mengedit isi sel aktif,
termasuk rumusnya.

Sebagai pengantar, jika sel berisi rumus `=2+3`, sel menampilkan hasil
**5**, sedangkan formula bar memperlihatkan rumusnya ketika sel dipilih.
Penulisan rumus akan dipelajari lebih lanjut pada Modul 3.

Letak dan tampilan kontrol dapat berbeda menurut versi aplikasi.
Pada lembar praktik ExcelStep, gunakan label kontrol yang tersedia;
fiturnya akan disesuaikan dengan kebutuhan latihan.

## 5. Mengenal range

Saat bekerja dengan beberapa sel sekaligus, kita menggunakan
**range** atau rentang sel.

Untuk rentang berbentuk persegi panjang yang bersebelahan, tulis
alamat sel awal dan sel akhir dengan pemisah titik dua.

Contoh:

- `A2:A4` mencakup nama ketiga barang.
- `B2:B4` mencakup jumlah ketiga barang.
- `A1:C4` mencakup seluruh tabel, termasuk judul kolom.
- `B2:C4` mencakup jumlah dan harga satuan ketiga barang.

Rentang `B2:C4` mencakup dua kolom dan tiga baris, sehingga terdapat
**6 sel**: B2, C2, B3, C3, B4, dan C4.

Tanda titik dua tidak berarti hanya memilih dua sel ujung.
Sel-sel di antara kedua ujung juga termasuk dalam rentang.

## 6. Contoh memilih sel dan range di Excel

Untuk memilih satu sel:

1. Temukan huruf kolom yang dituju.
2. Temukan nomor baris yang dituju.
3. Klik sel pada pertemuan keduanya.
4. Periksa kembali alamat dan isi sel sebelum mengeditnya.

Untuk memilih range bersebelahan menggunakan mouse:

1. Klik sel pertama.
2. Tahan tombol kiri mouse.
3. Geser sampai sel terakhir.
4. Lepaskan tombol dan periksa area yang dipilih.

Di Excel, alternatifnya adalah mengetik `B2:C4` pada Name Box,
kemudian menekan Enter.

## 7. Latihan pemahaman mandiri

Gunakan tabel kebutuhan kelas di atas. Tulis jawabanmu sebelum
membaca pembahasan.

1. Apa alamat sel yang berisi nama barang Pulpen?
2. Apa isi sel B4?
3. Range apa yang mencakup seluruh harga satuan tanpa judul kolom?
4. Berapa jumlah sel dalam range A2:B4?
5. Jika kamu membuka worksheet Iuran dalam file Kegiatan_Kelas.xlsx,
   apakah kamu sudah berpindah workbook? Jelaskan.
6. Temanmu ingin memilih jumlah seluruh barang tetapi memilih B1:B4.
   Apa yang perlu diperbaiki jika judul kolom tidak ingin disertakan?

### Pembahasan

1. **A3**, karena Pulpen berada pada kolom A dan baris 3.
2. **4**, yaitu jumlah penggaris.
3. **C2:C4**, karena harga berada di kolom C pada baris 2 sampai 4.
4. **6 sel**, diperoleh dari dua kolom dikalikan tiga baris.
5. **Belum**, karena perpindahan masih terjadi antar-worksheet
   dalam workbook yang sama.
6. Ubah rentangnya menjadi **B2:B4** agar judul Jumlah pada B1
   tidak ikut dipilih.

Jika jawabanmu belum tepat, cocokkan kembali fungsi setiap kolom
dan nomor baris pada tabel.

## 8. Kesalahan yang perlu dihindari

- Menuliskan alamat sel sebagai `3B`. Dalam referensi A1,
  penulisannya adalah `B3`.
- Menganggap nama worksheet sebagai nama file.
- Mengira `A2:A4` hanya mencakup A2 dan A4.
- Memilih seluruh kolom B ketika tugas hanya meminta B2:B4.
- Mengetik tanpa memeriksa sel yang sedang aktif.

## 9. Rangkuman

- Workbook dapat memuat beberapa worksheet.
- Kolom dan baris membantu menentukan lokasi sel.
- Dalam referensi A1, alamat sel ditulis sebagai huruf kolom
  diikuti nomor baris.
- Sel aktif menunjukkan fokus pekerjaan.
- Formula bar membantu memeriksa isi atau rumus sel aktif.
- Range membantu menyebutkan sekelompok sel secara ringkas.

## 10. Refleksi

Jawab secara mandiri:

1. Apakah kamu dapat menjelaskan perbedaan workbook dan worksheet?
2. Apakah kamu dapat menemukan alamat sel tanpa menebak?
3. Bagian mana yang masih membingungkan: baris, kolom, sel, atau range?
4. Apa yang akan kamu periksa sebelum mengubah data pada sebuah sel?

Jika masih tertukar menentukan alamat sel, ulangi contoh tabel
sebelum melanjutkan ke materi memasukkan data.

## Glosarium

- **Workbook:** file kerja yang menampung worksheet.
- **Worksheet:** lembar kerja untuk menyusun dan mengolah data.
- **Sel:** lokasi pada pertemuan baris dan kolom.
- **Referensi sel:** penunjuk lokasi sel dalam lembar kerja.
- **Range:** rentang atau kelompok sel yang dirujuk.

## Referensi

Materi konsep disusun dengan merujuk dokumentasi Microsoft.
Contoh kebutuhan kelas dan latihan disusun untuk ExcelStep.

1. Microsoft Support. *Basic tasks in Excel*.
   https://support.microsoft.com/en-us/excel/basic-tasks-in-excel

2. Microsoft Support. *Select specific cells or ranges in Excel*.
   https://support.microsoft.com/en-us/excel/select-specific-cells-or-ranges-in-excel

3. Microsoft Support. *Overview of formulas in Excel*.
   https://support.microsoft.com/en-us/excel/get-started/overview-of-formulas-in-excel

4. Microsoft Support. *Select a range of cells*.
   https://support.microsoft.com/en-us/excel/select-a-range-of-cells
$materi$,
  is_published = true
where slug = 'mengenal-antarmuka-spreadsheet';

commit;

-- Memeriksa hasil pengisian.
select
  title,
  sort_order,
  is_published,
  char_length(content_markdown) as jumlah_karakter
from public.learning_modules
where slug = 'mengenal-antarmuka-spreadsheet';