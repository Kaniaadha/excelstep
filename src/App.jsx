import { useState } from 'react';

export default function App() {
  const [status, setStatus] = useState('Belum diperiksa.');
  const [loading, setLoading] = useState(false);

  async function cekKoneksi() {
    setLoading(true);
    setStatus('Sedang menghubungi Supabase...');

    try {
      // Memastikan file penghubung dapat dimuat.
      await import('./lib/supabase');

      const url = import.meta.env.VITE_SUPABASE_URL.trim();
      const key =
        import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY.trim();

      // Permintaan nyata ke server, tanpa membuat akun atau mengubah data.
      const response = await fetch(
        `${url.replace(/\/+$/, '')}/auth/v1/settings`,
        {
          headers: {
            apikey: key,
          },
          signal: AbortSignal.timeout(15000),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Server mengembalikan HTTP ${response.status}. Periksa Project URL dan Publishable key.`
        );
      }

      await response.json();

      setStatus(
        'Berhasil! Layanan Supabase Auth dapat diakses dengan konfigurasi proyekmu.'
      );
    } catch (error) {
      if (error.name === 'TimeoutError') {
        setStatus(
          'Koneksi melewati batas waktu. Periksa internet dan status proyek, lalu coba lagi.'
        );
      } else {
        setStatus(`Gagal: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        maxWidth: '640px',
        margin: '60px auto',
        padding: '24px',
        fontFamily: 'Arial, sans-serif',
        lineHeight: 1.6,
      }}
    >
      <h1>ExcelStep</h1>
      <h2>Pemeriksaan Koneksi Supabase</h2>

      <p>
        Klik tombol berikut untuk memeriksa koneksi aplikasi
        ke layanan Supabase.
      </p>

      <button
        type="button"
        onClick={cekKoneksi}
        disabled={loading}
        style={{
          padding: '12px 20px',
          background: '#6d28d9',
          color: '#ffffff',
          border: 'none',
          borderRadius: '8px',
          cursor: loading ? 'wait' : 'pointer',
        }}
      >
        {loading ? 'Memeriksa...' : 'Cek Koneksi'}
      </button>

      <p role="status" style={{ marginTop: '24px' }}>
        {status}
      </p>
    </main>
  );
}