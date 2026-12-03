import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { supabase } from '../lib/supabase';
import './ModulPanel.css';

function TabelMateri({ children }) {
  return (
    <div
      className="em-table"
      role="region"
      aria-label="Tabel materi, geser untuk melihat seluruh kolom"
      tabIndex={0}
    >
      <table>{children}</table>
    </div>
  );
}

function TautanMateri({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export default function ModulPanel() {
  const [modul, setModul] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [pencarian, setPencarian] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const headingRef = useRef(null);
  const tombolModul = useRef(new Map());
  const kembaliKe = useRef(null);

  useEffect(() => {
    let aktif = true;

    async function muatModul() {
      setLoading(true);
      setError('');

      try {
        const { data, error: queryError } = await supabase
          .from('learning_modules')
          .select(
            'id, title, summary, learning_objectives, content_markdown, sort_order'
          )
          .eq('is_published', true)
          .order('sort_order', { ascending: true });

        if (queryError) throw queryError;
        if (aktif) setModul(data ?? []);
      } catch (err) {
        if (aktif) {
          setError(err.message || 'Materi belum berhasil dimuat.');
        }
      } finally {
        if (aktif) setLoading(false);
      }
    }

    muatModul();

    return () => {
      aktif = false;
    };
  }, [refreshKey]);

  useEffect(() => {
    if (selectedId) {
      headingRef.current?.focus();
      headingRef.current?.scrollIntoView({
        block: 'start',
        behavior: 'auto',
      });
    } else if (kembaliKe.current) {
      tombolModul.current.get(kembaliKe.current)?.focus();
      kembaliKe.current = null;
    }
  }, [selectedId]);

  const aktif = modul.find((item) => item.id === selectedId);
  const indeksAktif = modul.findIndex((item) => item.id === selectedId);
  const sebelumnya = modul[indeksAktif - 1];
  const berikutnya = modul[indeksAktif + 1];

  const hasil = modul.filter((item) =>
    `${item.title} ${item.summary ?? ''}`
      .toLowerCase()
      .includes(pencarian.trim().toLowerCase())
  );

  function kembali() {
    kembaliKe.current = selectedId;
    setSelectedId(null);
  }

  if (loading) {
    return (
      <div className="em-state" role="status">
        Memuat materi pembelajaran...
      </div>
    );
  }

  if (error) {
    return (
      <div className="em-state">
        <p role="alert">{error}</p>
        <button
          type="button"
          className="em-button"
          onClick={() => setRefreshKey((value) => value + 1)}
        >
          Coba lagi
        </button>
      </div>
    );
  }

  if (aktif) {
    return (
      <section className="em-reader">
        <div className="em-reader-toolbar">
          <button type="button" className="em-link" onClick={kembali}>
            ← Daftar modul
          </button>
          <span>MODUL {String(aktif.sort_order).padStart(2, '0')}</span>
        </div>

        <header className="em-reader-header">
          <span className="em-label">MATERI PEMBELAJARAN</span>
          <h2 ref={headingRef} tabIndex={-1}>
            {aktif.title}
          </h2>
          <p>{aktif.summary}</p>
        </header>

        {aktif.learning_objectives?.length > 0 && (
          <details className="em-objectives">
            <summary>Tujuan pembelajaran</summary>
            <p>Setelah mempelajari modul ini, kamu diharapkan mampu:</p>
            <ul>
              {aktif.learning_objectives.map((tujuan, index) => (
                <li key={`${aktif.id}-${index}`}>{tujuan}</li>
              ))}
            </ul>
          </details>
        )}

        <article className="em-article" aria-label={aktif.title}>
          {aktif.content_markdown?.trim() ? (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              skipHtml
              components={{
                table: TabelMateri,
                a: TautanMateri,
              }}
            >
              {aktif.content_markdown}
            </ReactMarkdown>
          ) : (
            <p>Isi materi sedang disiapkan.</p>
          )}
        </article>

        <div className="em-reading-note">
          <strong>Sudah memahami materi?</strong>
          <p>
            Coba jelaskan kembali dengan bahasamu sendiri. Buka ulang
            bagian yang masih membingungkan sebelum melanjutkan.
          </p>
        </div>

        <nav className="em-reader-navigation" aria-label="Navigasi materi">
          {sebelumnya ? (
            <button
              type="button"
              className="em-button em-button-light"
              onClick={() => setSelectedId(sebelumnya.id)}
            >
              ← Modul sebelumnya
            </button>
          ) : (
            <button
              type="button"
              className="em-button em-button-light"
              onClick={kembali}
            >
              Kembali ke daftar
            </button>
          )}

          {berikutnya && (
            <button
              type="button"
              className="em-button"
              onClick={() => setSelectedId(berikutnya.id)}
            >
              Modul berikutnya →
            </button>
          )}
        </nav>
      </section>
    );
  }

  return (
    <section className="em-library">
      <header className="em-library-header">
        <div>
          <span className="em-label">BELAJAR SELANGKAH DEMI SELANGKAH</span>
          <h2>Mulai dari rasa ingin tahu</h2>
          <p>
            Pilih materi yang ingin kamu pelajari. Mulai dari modul
            pertama jika kamu baru mengenal spreadsheet.
          </p>
        </div>
        <span className="em-count">{modul.length} modul tersedia</span>
      </header>

      <div className="em-tools">
        <label className="em-search">
          <span>Cari materi</span>
          <input
            type="search"
            placeholder="Cari judul atau topik..."
            value={pencarian}
            onChange={(event) => setPencarian(event.target.value)}
          />
        </label>

        <button
          type="button"
          className="em-link"
          onClick={() => setRefreshKey((value) => value + 1)}
        >
          Muat ulang
        </button>
      </div>

      {modul.length === 0 ? (
        <p className="em-state">Belum ada materi yang diterbitkan.</p>
      ) : hasil.length === 0 ? (
        <p className="em-state">
          Materi tidak ditemukan. Coba kata kunci yang berbeda.
        </p>
      ) : (
        <ul className="em-grid">
          {hasil.map((item) => (
            <li className="em-card" key={item.id}>
              <div className="em-card-cover">
                <span className="em-module-label">
                  MODUL {String(item.sort_order).padStart(2, '0')}
                </span>

                <span className="em-cover-number" aria-hidden="true">
                  {String(item.sort_order).padStart(2, '0')}
                </span>

                <span className="em-cover-grid" aria-hidden="true">
                  {Array.from({ length: 12 }, (_, index) => (
                    <i key={index} />
                  ))}
                </span>
              </div>

              <div className="em-card-content">
                <span className="em-label">EXCEL & SPREADSHEET</span>
                <h3>{item.title}</h3>
                <p>{item.summary}</p>

                <button
                  ref={(node) => {
                    if (node) tombolModul.current.set(item.id, node);
                    else tombolModul.current.delete(item.id);
                  }}
                  type="button"
                  className="em-button"
                  aria-label={`Baca materi ${item.title}`}
                  onClick={() => setSelectedId(item.id)}
                >
                  Baca materi <span aria-hidden="true">→</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}