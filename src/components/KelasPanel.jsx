import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import DaftarSiswa from './DaftarSiswa';
import ModulPanel from './ModulPanel';
import PraktikSel from './PraktikSel';
import './KelasPanel.css';

export default function KelasPanel({ profile }) {
  const guru = profile.role === 'guru';

  const [kelas, setKelas] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [bagian, setBagian] = useState('ringkasan');
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const [nama, setNama] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [kode, setKode] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [info, setInfo] = useState('');
  const [pencarian, setPencarian] = useState('');

  const dialogRef = useRef(null);
  const headingRef = useRef(null);
  const submitLock = useRef(false);
  const cardButtons = useRef(new Map());
  const kembaliKe = useRef(null);

  useEffect(() => {
    let aktif = true;

    async function muatKelas() {
      setLoading(true);
      setListError('');

      try {
        let query = supabase
          .from('classes')
          .select(
            'id, teacher_id, name, description, join_code, is_active, created_at'
          )
          .order('created_at', { ascending: false });

        if (guru) {
          query = query.eq('teacher_id', profile.id);
        }

        const { data, error } = await query;

        if (error) throw error;

        if (aktif) {
          setKelas(data ?? []);
        }
      } catch (error) {
        if (aktif) {
          setListError(error.message || 'Daftar kelas gagal dimuat.');
        }
      } finally {
        if (aktif) setLoading(false);
      }
    }

    muatKelas();

    return () => {
      aktif = false;
    };
  }, [guru, profile.id, refreshKey]);

  useEffect(() => {
    if (selectedId) {
      headingRef.current?.focus();
    } else if (kembaliKe.current) {
      cardButtons.current.get(kembaliKe.current)?.focus();
      kembaliKe.current = null;
    }
  }, [selectedId]);

  const kelasAktif = kelas.find((item) => item.id === selectedId);

  const hasilPencarian = kelas.filter((item) =>
    item.name.toLowerCase().includes(pencarian.trim().toLowerCase())
  );

  function bukaForm() {
    setNama('');
    setDeskripsi('');
    setKode('');
    setFormError('');
    setInfo('');
    dialogRef.current?.showModal();
  }

  function tutupForm() {
    if (!submitLock.current) {
      dialogRef.current?.close();
    }
  }

  function masukKelas(id) {
    setInfo('');
    setBagian('ringkasan');
    setSelectedId(id);
  }

  function kembali() {
    kembaliKe.current = selectedId;
    setSelectedId(null);
    setInfo('');
  }

  async function simpan(event) {
    event.preventDefault();

    if (submitLock.current) return;

    setFormError('');

    const namaBersih = nama.trim();
    const kodeBersih = kode.trim().toUpperCase();

    if (guru && namaBersih.length < 3) {
      setFormError('Nama kelas minimal 3 karakter.');
      return;
    }

    if (!guru && !/^[A-F0-9]{12}$/.test(kodeBersih)) {
      setFormError('Masukkan kode kelas berisi 12 karakter dari guru.');
      return;
    }

    submitLock.current = true;
    setBusy(true);

    try {
      if (guru) {
        const { error } = await supabase
          .from('classes')
          .insert({
            teacher_id: profile.id,
            name: namaBersih,
            description: deskripsi.trim(),
          })
          .select('id')
          .single();

        if (error) throw error;

        setInfo(`Kelas "${namaBersih}" berhasil dibuat.`);
      } else {
        const { error } = await supabase.rpc('join_class', {
          p_join_code: kodeBersih,
        });

        if (error) throw error;

        setInfo(
          'Kamu sudah tergabung dalam kelas. Jika sebelumnya sudah bergabung, keanggotaanmu tetap satu.'
        );
      }

      dialogRef.current?.close();
      setPencarian('');
      setRefreshKey((nilai) => nilai + 1);
    } catch (error) {
      setFormError(error.message || 'Proses gagal. Silakan coba lagi.');
    } finally {
      submitLock.current = false;
      setBusy(false);
    }
  }

  async function salinKode(value) {
    try {
      await navigator.clipboard.writeText(value);
      setInfo('Kode kelas berhasil disalin.');
    } catch {
      setInfo('Kode belum berhasil disalin. Kamu bisa menyalinnya secara manual.');
    }
  }

  if (kelasAktif) {
    return (
      <section className="es-classes">
        <button className="es-link" type="button" onClick={kembali}>
          ← Kembali ke daftar kelas
        </button>

        <div className="es-class-banner">
          <span className="es-class-symbol" aria-hidden="true">▦</span>

          <div>
            <span className="es-eyebrow">
              {guru ? 'RUANG MENGAJAR' : 'RUANG BELAJAR'}
            </span>

            <h2 ref={headingRef} tabIndex={-1}>
              {kelasAktif.name}
            </h2>

            <p>
              {kelasAktif.description || 'Belajar bersama melalui ExcelStep.'}
            </p>
          </div>

          <span className="es-status">
            {kelasAktif.is_active ? 'Aktif' : 'Nonaktif'}
          </span>
        </div>

        <nav className="es-class-sections" aria-label="Bagian kelas">
          {[
            ['ringkasan', 'Ringkasan'],
            ['materi', 'Materi belajar'],
            ...(!guru ? [['praktik', 'Praktik']] : []),
            ...(guru ? [['siswa', 'Daftar siswa']] : []),
            ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={bagian === id ? 'is-active' : ''}
              aria-current={bagian === id ? 'page' : undefined}
              onClick={() => {
                setBagian(id);
                setInfo('');
              }}
            >
              {label}
            </button>
          ))}
        </nav>

        {info && <p className="es-notice" role="status">{info}</p>}

        {bagian === 'ringkasan' && (
          <div className="es-class-overview">
            <section className="es-overview-box">
              <span className="es-eyebrow">MULAI BELAJAR</span>
              <h3>Selangkah lebih paham</h3>
              <p>
                Buka materi, pelajari contoh, lalu gunakan pertanyaan
                refleksi untuk memeriksa pemahamanmu.
              </p>

              <button
                type="button"
                className="es-button es-button-primary"
                onClick={() => setBagian('materi')}
              >
                Buka materi →
              </button>
            </section>

            {guru ? (
              <section className="es-overview-box">
                <span className="es-eyebrow">UNDANG SISWA</span>
                <h3>Kode bergabung</h3>
                <p>Bagikan kode ini kepada siswa untuk bergabung ke kelas.</p>

                <div className="es-code">
                  <code>{kelasAktif.join_code}</code>
                  <button
                    type="button"
                    className="es-link"
                    onClick={() => salinKode(kelasAktif.join_code)}
                  >
                    Salin kode
                  </button>
                </div>
              </section>
            ) : (
              <section className="es-overview-box">
                <span className="es-eyebrow">PETUNJUK BELAJAR</span>
                <h3>Belajar sesuai urutan</h3>
                <ol>
                  <li>Baca tujuan pembelajaran.</li>
                  <li>Pelajari materi beserta contohnya.</li>
                  <li>Kerjakan pertanyaan pemeriksaan pemahaman.</li>
                </ol>
              </section>
            )}
          </div>
        )}

        {bagian === 'materi' && (
          <div className="es-class-material">
            <p className="es-material-note">
              Materi berikut berasal dari katalog ExcelStep dan tersedia
              untuk semua kelas.
            </p>
            <ModulPanel />
          </div>
        )}

        {bagian === 'praktik' && !guru && (
        <PraktikSel
            key={kelasAktif.id}
            classId={kelasAktif.id}
            isActive={kelasAktif.is_active}
        />
        )}

        {bagian === 'siswa' && guru && (
          <section className="es-overview-box">
            <h3>Siswa di kelas ini</h3>
            <p>Buka daftar untuk melihat siswa yang sudah bergabung.</p>
            <DaftarSiswa classId={kelasAktif.id} />
          </section>
        )}
      </section>
    );
  }

  return (
    <section className="es-classes">
      <div className="es-classes-toolbar">
        <div>
          <span className="es-eyebrow">
            {guru ? 'RUANG GURU' : 'RUANG SISWA'}
          </span>
          <h2>{guru ? 'Kelola kelasmu' : 'Temukan ruang belajarmu'}</h2>
          <p>
            {guru
              ? 'Pilih kelas untuk melihat materi dan daftar siswa.'
              : 'Pilih kelas untuk mulai belajar bersama.'}
          </p>
        </div>

        <button
          type="button"
          className="es-button es-button-primary"
          onClick={bukaForm}
        >
          <span aria-hidden="true">＋</span>
          {guru ? 'Buat kelas' : 'Gabung kelas'}
        </button>
      </div>

      {info && <p className="es-notice" role="status">{info}</p>}

      <div className="es-class-tools">
        <label className="es-search">
          <span className="es-sr-only">Cari nama kelas</span>
          <input
            type="search"
            placeholder="Cari nama kelas..."
            value={pencarian}
            onChange={(event) => setPencarian(event.target.value)}
          />
        </label>

        <button
          type="button"
          className="es-link"
          disabled={loading}
          onClick={() => setRefreshKey((nilai) => nilai + 1)}
        >
          {loading ? 'Memuat...' : 'Muat ulang'}
        </button>
      </div>

      {loading ? (
        <p className="es-empty" role="status">Memuat daftar kelas...</p>
      ) : listError ? (
        <p className="es-error" role="alert">{listError}</p>
      ) : kelas.length === 0 ? (
        <div className="es-empty">
          <span className="es-empty-icon" aria-hidden="true">▦</span>
          <h3>{guru ? 'Belum ada kelas' : 'Kamu belum bergabung ke kelas'}</h3>
          <p>
            {guru
              ? 'Buat kelas pertamamu, lalu bagikan kodenya kepada siswa.'
              : 'Siapkan kode dari guru, lalu tekan tombol Gabung kelas.'}
          </p>
          <button
            type="button"
            className="es-button es-button-primary"
            onClick={bukaForm}
          >
            {guru ? 'Buat kelas pertama' : 'Gabung kelas'}
          </button>
        </div>
      ) : hasilPencarian.length === 0 ? (
        <p className="es-empty">Tidak ada kelas yang cocok dengan pencarianmu.</p>
      ) : (
        <ul className="es-class-grid">
          {hasilPencarian.map((item) => (
            <li className="es-class-card" key={item.id}>
              <div className="es-card-cover">
                <span className="es-class-symbol" aria-hidden="true">▦</span>
                <span className="es-status">
                  {item.is_active ? 'Aktif' : 'Nonaktif'}
                </span>
                <span className="es-card-decoration" aria-hidden="true" />
              </div>

              <div className="es-card-body">
                <span className="es-eyebrow">KELAS EXCELSTEP</span>
                <h3>{item.name}</h3>
                <p>{item.description || 'Belajar bersama melalui ExcelStep.'}</p>

                <button
                  ref={(node) => {
                    if (node) cardButtons.current.set(item.id, node);
                    else cardButtons.current.delete(item.id);
                  }}
                  type="button"
                  className="es-button es-button-outline"
                  aria-label={`Masuk kelas ${item.name}`}
                  onClick={() => masukKelas(item.id)}
                >
                  Masuk kelas <span aria-hidden="true">→</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dialogRef}
        className="es-class-dialog"
        aria-labelledby="es-dialog-title"
        aria-describedby="es-dialog-description"
        onCancel={(event) => {
          if (submitLock.current) event.preventDefault();
        }}
      >
        <div className="es-dialog-heading">
          <div>
            <span className="es-eyebrow">
              {guru ? 'RUANG MENGAJAR BARU' : 'BELAJAR BERSAMA'}
            </span>
            <h2 id="es-dialog-title">
              {guru ? 'Buat kelas' : 'Gabung kelas'}
            </h2>
          </div>

          <button
            type="button"
            className="es-close"
            aria-label="Tutup formulir"
            onClick={tutupForm}
            disabled={busy}
          >
            ×
          </button>
        </div>

        <p id="es-dialog-description">
          {guru
            ? 'Setelah kelas dibuat, kode bergabung tersedia di dalam kelas.'
            : 'Masukkan kode kelas yang diberikan oleh gurumu.'}
        </p>

        <form onSubmit={simpan}>
          <fieldset disabled={busy} className="es-dialog-fields">
            {guru ? (
              <>
                <label htmlFor="es-class-name">Nama kelas</label>
                <input
                  id="es-class-name"
                  value={nama}
                  onChange={(event) => setNama(event.target.value)}
                  placeholder="Contoh: X E1 — Informatika"
                  minLength={3}
                  maxLength={100}
                  required
                />

                <label htmlFor="es-class-description">
                  Deskripsi <span>(opsional)</span>
                </label>
                <textarea
                  id="es-class-description"
                  value={deskripsi}
                  onChange={(event) => setDeskripsi(event.target.value)}
                  placeholder="Apa yang akan dipelajari di kelas ini?"
                  maxLength={1000}
                  rows={3}
                />
              </>
            ) : (
              <>
                <label htmlFor="es-class-code">Kode kelas</label>
                <input
                  id="es-class-code"
                  className="es-code-input"
                  value={kode}
                  onChange={(event) => setKode(event.target.value)}
                  placeholder="Masukkan 12 karakter"
                  autoComplete="off"
                  spellCheck={false}
                  required
                />
              </>
            )}

            {formError && (
              <p className="es-error" role="alert">{formError}</p>
            )}

            <div className="es-dialog-actions">
              <button
                type="button"
                className="es-button es-button-outline"
                onClick={tutupForm}
              >
                Batal
              </button>

              <button type="submit" className="es-button es-button-primary">
                {busy ? 'Memproses...' : guru ? 'Buat kelas' : 'Gabung kelas'}
              </button>
            </div>
          </fieldset>
        </form>
      </dialog>
    </section>
  );
}