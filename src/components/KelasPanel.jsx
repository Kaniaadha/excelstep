import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import DaftarSiswa from './DaftarSiswa';

export default function KelasPanel({ profile }) {
  const isGuru = profile.role === 'guru';

  const [kelas, setKelas] = useState([]);
  const [nama, setNama] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [kode, setKode] = useState('');

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [listError, setListError] = useState('');
  const [formError, setFormError] = useState('');
  const [info, setInfo] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function ambilKelas() {
      try {
        let query = supabase
          .from('classes')
          .select(
            'id, teacher_id, name, description, join_code, is_active, created_at'
          )
          .order('created_at', { ascending: false });

        if (isGuru) {
          query = query.eq('teacher_id', profile.id);
        }

        // Untuk siswa, RLS membatasi hasil pada kelas yang diikutinya.
        const { data, error } = await query;

        if (error) throw error;

        if (active) {
          setKelas(data || []);
          setListError('');
        }
      } catch (error) {
        if (active) {
          setListError(error.message || 'Daftar kelas gagal dimuat.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    ambilKelas();

    return () => {
      active = false;
    };
  }, [profile.id, isGuru, refreshKey]);

  function muatUlang() {
    setLoading(true);
    setListError('');
    setRefreshKey((value) => value + 1);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    setInfo('');

    if (isGuru && nama.trim().length < 3) {
      setFormError('Nama kelas minimal 3 karakter.');
      return;
    }

    const kodeBersih = kode.trim().toUpperCase();

    if (!isGuru && !/^[A-F0-9]{12}$/.test(kodeBersih)) {
      setFormError('Masukkan kode kelas 12 karakter dari gurumu.');
      return;
    }

    setBusy(true);

    try {
      if (isGuru) {
        const { data, error } = await supabase
          .from('classes')
          .insert({
            teacher_id: profile.id,
            name: nama.trim(),
            description: deskripsi.trim(),
          })
          .select('id, name, join_code')
          .single();

        if (error) throw error;

        setInfo(
          `Kelas "${data.name}" berhasil dibuat. Kode kelas: ${data.join_code}`
        );
        setNama('');
        setDeskripsi('');
      } else {
        const { error } = await supabase.rpc('join_class', {
          p_join_code: kodeBersih,
        });

        if (error) throw error;

        setInfo(
          'Keanggotaan berhasil dipastikan. Jika sebelumnya sudah bergabung, datamu tidak digandakan.'
        );
        setKode('');
      }

      muatUlang();
    } catch (error) {
      setFormError(error.message || 'Proses gagal. Silakan coba kembali.');
    } finally {
      setBusy(false);
    }
  }

  async function salinKode(joinCode) {
    setInfo('');
    setFormError('');

    try {
      await navigator.clipboard.writeText(joinCode);
      setInfo('Kode kelas berhasil disalin.');
    } catch {
      setFormError(
        'Kode belum dapat disalin otomatis. Blok teks kode lalu tekan Ctrl + C.'
      );
    }
  }

  return (
    <section className="kelas-panel" aria-labelledby="kelas-title">
      <div className="section-heading">
        <span className="badge">
          {isGuru ? 'RUANG GURU' : 'RUANG SISWA'}
        </span>

        <h2 id="kelas-title">
          {isGuru ? 'Kelola kelasmu' : 'Kelas belajarmu'}
        </h2>

        <p className="subtitle">
          {isGuru
            ? 'Buat kelas, lalu bagikan kodenya kepada siswa.'
            : 'Masukkan kode yang dibagikan guru untuk bergabung.'}
        </p>
      </div>

      <form className="kelas-form" onSubmit={handleSubmit}>
        <fieldset disabled={busy}>
          {isGuru ? (
            <>
              <label>
                Nama kelas
                <input
                  type="text"
                  value={nama}
                  onChange={(event) => setNama(event.target.value)}
                  placeholder="Contoh: X E1 — Informatika"
                  minLength={3}
                  maxLength={100}
                  required
                />
              </label>

              <label>
                Deskripsi kelas (opsional)
                <textarea
                  value={deskripsi}
                  onChange={(event) => setDeskripsi(event.target.value)}
                  placeholder="Contoh: Belajar dasar pengolahan data dengan Excel."
                  maxLength={1000}
                  rows={3}
                />
              </label>
            </>
          ) : (
            <label>
              Kode kelas
              <input
                type="text"
                value={kode}
                onChange={(event) =>
                  setKode(event.target.value.toUpperCase())
                }
                placeholder="Masukkan 12 karakter"
                maxLength={12}
                autoComplete="off"
                spellCheck={false}
                required
              />
            </label>
          )}

          <button type="submit" className="primary">
            {busy
              ? 'Memproses...'
              : isGuru
                ? 'Buat kelas'
                : 'Gabung kelas'}
          </button>
        </fieldset>
      </form>

      {formError && (
        <p className="message error" role="alert">
          {formError}
        </p>
      )}

      {info && (
        <p className="message info" role="status">
          {info}
        </p>
      )}

      <div className="kelas-list-heading">
        <h3>Daftar kelas</h3>
        <button
          type="button"
          className="text-button"
          onClick={muatUlang}
          disabled={loading || busy}
        >
          Muat ulang
        </button>
      </div>

      {loading ? (
        <p role="status">Memuat daftar kelas...</p>
      ) : listError ? (
        <p className="message error" role="alert">
          {listError}
        </p>
      ) : kelas.length === 0 ? (
        <p className="empty-state">
          {isGuru
            ? 'Belum ada kelas. Buat kelas pertamamu melalui formulir di atas.'
            : 'Kamu belum bergabung ke kelas mana pun.'}
        </p>
      ) : (
        <ul className="kelas-list">
          {kelas.map((item) => (
            <li className="kelas-item" key={item.id}>
              <div className="kelas-item-heading">
                <h3>{item.name}</h3>
                <span className="role">
                  {item.is_active ? 'Aktif' : 'Nonaktif'}
                </span>
              </div>

              {item.description && (
                <p className="kelas-description">{item.description}</p>
              )}

              {isGuru && (
                <div className="kode-box">
                  <div>
                    <span>Kode bergabung</span>
                    <strong>{item.join_code}</strong>
                  </div>

                  <button
                    type="button"
                    className="text-button"
                    onClick={() => salinKode(item.join_code)}
                  >
                    Salin kode
                  </button>
                </div>
              )}
            
                {isGuru && <DaftarSiswa classId={item.id} />}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}