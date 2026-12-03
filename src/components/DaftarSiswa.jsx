import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

function formatTanggal(value) {
  return new Date(value).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
  });
}

function IsiDaftarSiswa({ classId }) {
  const [siswa, setSiswa] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function ambilSiswa() {
      try {
        const { data, error: queryError } = await supabase
          .from('class_members')
          .select(`
            student_id,
            joined_at,
            profiles (
              full_name
            )
          `)
          .eq('class_id', classId)
          .order('joined_at', { ascending: true });

        if (queryError) throw queryError;

        if (active) {
          setSiswa(data || []);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Daftar siswa gagal dimuat.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    ambilSiswa();

    return () => {
      active = false;
    };
  }, [classId, refreshKey]);

  function muatUlang() {
    setLoading(true);
    setError('');
    setRefreshKey((value) => value + 1);
  }

  return (
    <div className="anggota-content">
      <div className="kelas-list-heading">
        <h4>Siswa terdaftar</h4>

        <button
          type="button"
          className="text-button"
          onClick={muatUlang}
          disabled={loading}
        >
          Muat ulang
        </button>
      </div>

      {loading ? (
        <p role="status">Memuat daftar siswa...</p>
      ) : error ? (
        <p className="message error" role="alert">
          {error}
        </p>
      ) : siswa.length === 0 ? (
        <p className="empty-state">
          Belum ada siswa yang bergabung ke kelas ini.
        </p>
      ) : (
        <>
          <p className="anggota-summary">
            Ditampilkan: <strong>{siswa.length} siswa</strong>
          </p>

          <ol className="anggota-list">
            {siswa.map((item) => (
              <li key={item.student_id}>
                <strong>
                  {item.profiles?.full_name || 'Nama belum tersedia'}
                </strong>

                <span>
                  Bergabung {formatTanggal(item.joined_at)} WIB
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}

export default function DaftarSiswa({ classId }) {
  const [terbuka, setTerbuka] = useState(false);

  const panelId = `anggota-${classId}`;

  return (
    <div className="anggota-panel">
      <button
        type="button"
        className="secondary"
        aria-expanded={terbuka}
        aria-controls={panelId}
        onClick={() => setTerbuka((value) => !value)}
      >
        {terbuka ? 'Tutup daftar siswa' : 'Lihat siswa'}
      </button>

      <div id={panelId} hidden={!terbuka}>
        {terbuka && <IsiDaftarSiswa classId={classId} />}
      </div>
    </div>
  );
}