import { useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import './PraktikSel.css';

const SOAL = [
  { id: 'q1', teks: 'Pilih sel yang berisi jumlah Buku.' },
  { id: 'q2', teks: 'Pilih sel yang berisi harga Pulpen.' },
  { id: 'q3', teks: 'Pilih sel yang berisi nama Penggaris.' },
  { id: 'q4', teks: 'Pilih sel yang berisi judul kolom Jumlah.' },
  { id: 'q5', teks: 'Pilih sel yang berisi harga Penggaris.' },
];

const KOLOM = ['A', 'B', 'C'];

const DATA = [
  ['Barang', 'Jumlah', 'Harga'],
  ['Buku', '12', '5000'],
  ['Pulpen', '10', '3000'],
  ['Penggaris', '4', '4000'],
];

export default function PraktikSel({ classId, isActive }) {
  const [nomor, setNomor] = useState(0);
  const [jawaban, setJawaban] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [hasil, setHasil] = useState(null);

  const lock = useRef(false);
  const permintaan = useRef(null);
  const hasilRef = useRef(null);

  const soalAktif = SOAL[nomor];
  const selTerpilih = jawaban[soalAktif.id];
  const lengkap = SOAL.every((soal) => jawaban[soal.id]);
  const terjawab = SOAL.filter((soal) => jawaban[soal.id]).length;

  // Setelah pengiriman dimulai, jawaban dikunci sampai hasil diterima.
  // Jika koneksi bermasalah, tombol kirim mengulang permintaan yang sama.
  const terkunci = busy || Boolean(permintaan.current) || !isActive;

  function pilihSel(alamat) {
    if (terkunci) return;

    setJawaban((sebelumnya) => ({
      ...sebelumnya,
      [soalAktif.id]: alamat,
    }));
    setError('');
  }

  async function kirim() {
    if (lock.current || !lengkap || !isActive) return;

    lock.current = true;
    setBusy(true);
    setError('');

    try {
      if (!permintaan.current) {
        permintaan.current = {
          id: crypto.randomUUID(),
          answers: { ...jawaban },
        };
      }

      const { data, error: submitError } = await supabase.rpc(
        'submit_practice_1',
        {
          p_class_id: classId,
          p_request_id: permintaan.current.id,
          p_answers: permintaan.current.answers,
        }
      );

      if (submitError) throw submitError;

      if (!data?.id || !Array.isArray(data.feedback)) {
        throw new Error(
          'Respons hasil belum dapat dibaca. Coba kirim ulang.'
        );
      }

      setHasil(data);

      requestAnimationFrame(() => {
        hasilRef.current?.focus();
      });
    } catch (err) {
      setError(
        err.message || 'Jawaban belum berhasil dikonfirmasi. Coba kirim ulang.'
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function ulangi() {
    permintaan.current = null;
    setJawaban({});
    setNomor(0);
    setHasil(null);
    setError('');
  }

  if (hasil) {
    return (
      <section className="ps-practice">
        <header className="ps-heading">
          <span className="ps-eyebrow">HASIL PRAKTIK · MODUL 01</span>
          <h3 ref={hasilRef} tabIndex={-1}>
            Praktikmu sudah diperiksa
          </h3>
          <p>Hasil ini sudah tersimpan dan dapat dilihat guru kelasmu.</p>
        </header>

        <div className="ps-result-banner">
          <div>
            <span>Nilai praktik</span>
            <strong>{Number(hasil.score)}</strong>
            <span>dari 100</span>
          </div>

          <div>
            <h4>
              {hasil.correct_count} dari {hasil.question_count} jawaban benar
            </h4>
            <p>
              {Number(hasil.score) === 100
                ? 'Semua sel berhasil kamu temukan. Pertahankan ketelitianmu!'
                : 'Perhatikan kembali kolom dan baris pada pembahasan berikut.'}
            </p>
          </div>
        </div>

        <ol className="ps-feedback">
          {hasil.feedback.map((item, index) => (
            <li key={item.question_id}>
              <div className="ps-feedback-title">
                <strong>
                  {index + 1}.{' '}
                  {SOAL.find((soal) => soal.id === item.question_id)?.teks}
                </strong>
                <span
                  className={
                    item.is_correct ? 'ps-tag ps-correct' : 'ps-tag ps-wrong'
                  }
                >
                  {item.is_correct ? 'Benar' : 'Belum tepat'}
                </span>
              </div>

              <p>
                Jawabanmu: <b>{item.answer}</b>
                {!item.is_correct && (
                  <> · Jawaban tepat: <b>{item.correct_answer}</b></>
                )}
              </p>
              <p>{item.explanation}</p>
            </li>
          ))}
        </ol>

        <div className="ps-bottom">
          <p>
            Percobaan sebelumnya tetap tersimpan jika kamu mengulang latihan.
          </p>
          <button
            type="button"
            className="ps-button"
            onClick={ulangi}
            disabled={!isActive}
          >
            Coba lagi
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="ps-practice" aria-busy={busy}>
      <header className="ps-heading">
        <span className="ps-eyebrow">PRAKTIK INTERAKTIF · MODUL 01</span>
        <h3>Temukan sel yang tepat</h3>
        <p>
          Pilih nomor soal, baca petunjuknya, lalu klik sel pada tabel.
          Setiap soal bernilai 20 poin.
        </p>
      </header>

      {!isActive && (
        <p className="ps-error" role="status">
          Kelas ini nonaktif sehingga pengiriman praktik tidak tersedia.
        </p>
      )}

      <nav className="ps-question-nav" aria-label="Pilih soal praktik">
        {SOAL.map((soal, index) => (
          <button
            key={soal.id}
            type="button"
            className={nomor === index ? 'is-active' : ''}
            aria-current={nomor === index ? 'step' : undefined}
            aria-label={`Soal ${index + 1}${
              jawaban[soal.id] ? ', sudah diisi' : ', belum diisi'
            }`}
            onClick={() => setNomor(index)}
          >
            {index + 1}
            {jawaban[soal.id] && <span aria-hidden="true"> ✓</span>}
          </button>
        ))}
        <span>{terjawab}/5 terisi</span>
      </nav>

      <div className="ps-instruction" aria-live="polite">
        <span>SOAL {nomor + 1}</span>
        <h4>{soalAktif.teks}</h4>
        <p>
          Pilihanmu: <strong>{selTerpilih || 'Belum dipilih'}</strong>
        </p>
      </div>

      <div className="ps-sheet">
        <div className="ps-sheet-toolbar" aria-hidden="true">
          <span>{selTerpilih || '—'}</span>
          <span>fx</span>
          <span>
            {selTerpilih
              ? DATA[Number(selTerpilih.slice(1)) - 1][
                  KOLOM.indexOf(selTerpilih[0])
                ]
              : 'Pilih sel pada lembar kerja'}
          </span>
        </div>

        <div className="ps-table-scroll">
          <table>
            <caption className="ps-sr-only">
              Lembar kerja kebutuhan kelas. Pilih salah satu sel sebagai
              jawaban soal aktif.
            </caption>
            <thead>
              <tr>
                <th scope="col">
                  <span className="ps-sr-only">Baris</span>
                </th>
                {KOLOM.map((kolom) => (
                  <th scope="col" key={kolom}>{kolom}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DATA.map((baris, barisIndex) => (
                <tr key={barisIndex}>
                  <th scope="row">{barisIndex + 1}</th>
                  {baris.map((isi, kolomIndex) => {
                    const alamat = `${KOLOM[kolomIndex]}${barisIndex + 1}`;
                    const dipilih = selTerpilih === alamat;

                    return (
                      <td key={alamat}>
                        <button
                          type="button"
                          className={dipilih ? 'ps-cell is-selected' : 'ps-cell'}
                          aria-label={`Sel ${alamat}, ${isi}`}
                          aria-pressed={dipilih}
                          disabled={terkunci}
                          onClick={() => pilihSel(alamat)}
                        >
                          {isi}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="ps-sheet-footer">Sheet1</div>
      </div>

      <p className="ps-help">
        Alamat sel terdiri dari huruf kolom dan nomor baris.
        Kamu juga bisa memakai Tab dan Enter untuk memilih sel.
      </p>

      <div className="ps-navigation">
        <button
          type="button"
          className="ps-button ps-secondary"
          disabled={nomor === 0}
          onClick={() => setNomor((value) => value - 1)}
        >
          ← Sebelumnya
        </button>

        <button
          type="button"
          className="ps-button ps-secondary"
          disabled={nomor === SOAL.length - 1}
          onClick={() => setNomor((value) => value + 1)}
        >
          Berikutnya →
        </button>
      </div>

      {error && (
        <div className="ps-error" role="alert">
          <p>{error}</p>
          <p>
            Jawaban dikunci untuk menjaga pengiriman tetap sama.
            Jika koneksi terputus, sambungkan kembali lalu tekan
            Kirim ulang.
          </p>
        </div>
      )}

      <div className="ps-submit">
        <p>
          {lengkap
            ? 'Semua soal sudah diisi. Periksa pilihanmu sebelum mengirim.'
            : 'Isi seluruh soal untuk mengaktifkan tombol pemeriksaan.'}
        </p>

        <button
          type="button"
          className="ps-button"
          disabled={!lengkap || busy || !isActive}
          onClick={kirim}
        >
          {busy
            ? 'Memeriksa dan menyimpan...'
            : permintaan.current
              ? 'Kirim ulang'
              : 'Periksa jawaban'}
        </button>
      </div>
    </section>
  );
}