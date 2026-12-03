import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import KelasPanel from './components/KelasPanel';
import ModulPanel from './components/ModulPanel';
import './App.css';
import './Workspace.css';

const menus = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'kelas', label: 'Kelas Saya', icon: 'kelas' },
  { id: 'modul', label: 'Modul Belajar', icon: 'modul' },
  { id: 'profil', label: 'Profil', icon: 'profil' },
];

function Icon({ name, size = 21 }) {
  const paths = {
    dashboard: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="2" />
        <rect x="14" y="3" width="7" height="7" rx="2" />
        <rect x="3" y="14" width="7" height="7" rx="2" />
        <rect x="14" y="14" width="7" height="7" rx="2" />
      </>
    ),
    kelas: (
      <>
        <rect x="3" y="4" width="18" height="13" rx="2" />
        <path d="M8 21h8M12 17v4M7 9h10M7 13h6" />
      </>
    ),
    modul: (
      <>
        <path d="M12 5v15M12 5C9 3 5 3 3 4v15c3-1 6-1 9 1" />
        <path d="M12 5c3-2 7-2 9-1v15c-3-1-6-1-9 1" />
      </>
    ),
    profil: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
      </>
    ),
    keluar: (
      <>
        <path d="M9 4H4v16h5M9 12h12M17 8l4 4-4 4" />
      </>
    ),
    panah: <path d="M4 12h16M14 6l6 6-6 6" />,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function Logo() {
  return (
    <span className="workspace-logo">
      <span className="workspace-logo-mark" aria-hidden="true">
        E
      </span>
      <span>ExcelStep<span className="logo-dot">.</span></span>
    </span>
  );
}

function pesanError(error) {
  const messages = {
    invalid_credentials: 'Email atau kata sandi tidak sesuai.',
    email_not_confirmed: 'Email belum dikonfirmasi.',
    user_already_exists: 'Email sudah terdaftar. Silakan masuk.',
    weak_password: 'Kata sandi belum memenuhi persyaratan.',
    over_request_rate_limit:
      'Terlalu banyak percobaan. Tunggu sebentar, lalu coba kembali.',
  };

  return messages[error.code] || error.message || 'Terjadi kesalahan.';
}

function FormAuth() {
  const [mode, setMode] = useState('login');
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [konfirmasi, setKonfirmasi] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const isRegister = mode === 'register';

  function gantiMode() {
    setMode(isRegister ? 'login' : 'register');
    setPassword('');
    setKonfirmasi('');
    setError('');
    setInfo('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setInfo('');

    if (isRegister && nama.trim().length < 2) {
      setError('Nama lengkap minimal 2 karakter.');
      return;
    }

    if (isRegister && password !== konfirmasi) {
      setError('Konfirmasi kata sandi belum sama.');
      return;
    }

    setBusy(true);

    try {
      if (isRegister) {
        const { data, error: signupError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: nama.trim() },
          },
        });

        if (signupError) throw signupError;

        if (!data.session) {
          setInfo(
            'Periksa email untuk melanjutkan pendaftaran. Jika sudah memiliki akun, silakan masuk.'
          );
        }
      } else {
        const { error: loginError } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

        if (loginError) throw loginError;
      }

      setPassword('');
      setKonfirmasi('');
    } catch (err) {
      setError(pesanError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app auth-screen">
      <header className="auth-header">
        <Logo />
      </header>

      <main className="auth-layout">
        <section className="card">
          <span className="badge">BELAJAR DIMULAI DARI SINI</span>

          <h1>
            {isRegister ? 'Mulai langkah pertamamu.' : 'Senang melihatmu kembali.'}
          </h1>

          <p className="subtitle">
            {isRegister
              ? 'Buat akun siswa untuk belajar bersama ExcelStep.'
              : 'Masuk untuk membuka kelas dan materi belajarmu.'}
          </p>

          <form onSubmit={handleSubmit}>
            <fieldset disabled={busy}>
              {isRegister && (
                <label>
                  Nama lengkap
                  <input
                    type="text"
                    autoComplete="name"
                    value={nama}
                    onChange={(event) => setNama(event.target.value)}
                    placeholder="Nama lengkapmu"
                    minLength={2}
                    maxLength={100}
                    required
                  />
                </label>
              )}

              <label>
                Email
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="nama@email.com"
                  required
                />
              </label>

              <label>
                Kata sandi
                <input
                  type="password"
                  autoComplete={
                    isRegister ? 'new-password' : 'current-password'
                  }
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={
                    isRegister ? 'Minimal 8 karakter' : 'Kata sandimu'
                  }
                  minLength={isRegister ? 8 : undefined}
                  required
                />
              </label>

              {isRegister && (
                <label>
                  Konfirmasi kata sandi
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={konfirmasi}
                    onChange={(event) => setKonfirmasi(event.target.value)}
                    placeholder="Ulangi kata sandi"
                    minLength={8}
                    required
                  />
                </label>
              )}

              {error && (
                <p className="message error" role="alert">{error}</p>
              )}

              {info && (
                <p className="message info" role="status">{info}</p>
              )}

              <button type="submit" className="primary">
                {busy
                  ? 'Memproses...'
                  : isRegister
                    ? 'Buat akun'
                    : 'Masuk ke ExcelStep'}
              </button>
            </fieldset>
          </form>

          <p className="switch-mode">
            {isRegister ? 'Sudah punya akun?' : 'Belum punya akun?'}{' '}
            <button
              type="button"
              className="text-button"
              onClick={gantiMode}
              disabled={busy}
            >
              {isRegister ? 'Masuk' : 'Daftar sekarang'}
            </button>
          </p>
        </section>
      </main>
    </div>
  );
}

function halamanDariUrl() {
  const id = window.location.hash.replace('#', '');
  return menus.some((menu) => menu.id === id) ? id : 'dashboard';
}

function Dashboard({ profile, navigate }) {
  const isGuru = profile.role === 'guru';
  const nama = profile.full_name?.trim().split(/\s+/)[0] || 'teman belajar';

  return (
    <div className="dashboard-page">
      <section className="welcome-banner">
        <div className="welcome-copy">
          <span className="welcome-eyebrow">
            {isGuru ? 'RUANG MENGAJAR' : 'RUANG BELAJARMU'}
          </span>

          <h2>Halo, {nama}!</h2>

          <p>
            {isGuru
              ? 'Siapkan kelas dan dampingi setiap langkah belajar siswa.'
              : 'Belajar Excel selangkah demi selangkah. Mulai dari kelas atau jelajahi materi.'}
          </p>

          <button
            type="button"
            className="welcome-button"
            onClick={() => navigate(isGuru ? 'kelas' : 'modul')}
          >
            {isGuru ? 'Kelola kelas' : 'Jelajahi modul'}
            <Icon name="panah" size={18} />
          </button>
        </div>

        <div className="sheet-art" aria-hidden="true">
          <div className="sheet-art-bar">
            <i /><i /><i />
          </div>
          <div className="sheet-art-grid">
            {Array.from({ length: 20 }, (_, index) => (
              <span key={index}>{index === 12 ? '✓' : ''}</span>
            ))}
          </div>
          <span className="sheet-art-label">Satu langkah lebih paham.</span>
        </div>
      </section>

      <div className="dashboard-section-title">
        <h2>Mau mulai dari mana?</h2>
        <p>Pilih aktivitas yang kamu butuhkan.</p>
      </div>

      <div className="shortcut-grid">
        <button
          type="button"
          className="shortcut-card"
          onClick={() => navigate('kelas')}
        >
          <span className="shortcut-icon lilac">
            <Icon name="kelas" size={26} />
          </span>
          <strong>Kelas Saya</strong>
          <span>
            {isGuru
              ? 'Buat kelas dan lihat siswa yang bergabung.'
              : 'Temukan kelasmu atau bergabung menggunakan kode.'}
          </span>
          <span className="shortcut-link">
            Buka kelas <Icon name="panah" size={17} />
          </span>
        </button>

        <button
          type="button"
          className="shortcut-card"
          onClick={() => navigate('modul')}
        >
          <span className="shortcut-icon peach">
            <Icon name="modul" size={26} />
          </span>
          <strong>Modul Belajar</strong>
          <span>Pelajari konsep dan contoh melalui materi yang terstruktur.</span>
          <span className="shortcut-link">
            Lihat modul <Icon name="panah" size={17} />
          </span>
        </button>
      </div>

      <aside className="learning-note">
        <span className="learning-note-icon">
          <Icon name="modul" size={23} />
        </span>
        <div>
          <strong>Mulai dari dasar, bangun pemahaman.</strong>
          <p>
            Pelajari alamat sel dan range sebelum melanjutkan ke pengolahan data.
          </p>
        </div>
      </aside>
    </div>
  );
}

function Workspace({ user }) {
  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState('');
  const [page, setPage] = useState(halamanDariUrl);
  const [busy, setBusy] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  useEffect(() => {
    let active = true;

    async function ambilProfil() {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('id, full_name, role, created_at')
          .eq('id', user.id)
          .single();

        if (error) throw error;
        if (active) setProfile(data);
      } catch (err) {
        if (active) setProfileError(pesanError(err));
      }
    }

    ambilProfil();
    return () => { active = false; };
  }, [user.id]);

  useEffect(() => {
    function updatePage() {
      setPage(halamanDariUrl());
    }

    window.addEventListener('hashchange', updatePage);
    return () => window.removeEventListener('hashchange', updatePage);
  }, []);

  useEffect(() => {
    document.getElementById('workspace-page-title')?.focus();
    document.getElementById('workspace-main')?.scrollTo(0, 0);
  }, [page]);

  function navigate(id) {
    window.location.hash = id;
  }

  async function keluar() {
    setBusy(true);
    setLogoutError('');

    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) throw error;
      window.location.hash = 'dashboard';
    } catch (err) {
      setLogoutError(pesanError(err));
    } finally {
      setBusy(false);
    }
  }

  const activeMenu = menus.find((menu) => menu.id === page);
  const nama = profile?.full_name || 'Pengguna';
  const initial = nama.trim().charAt(0).toUpperCase();

  return (
    <div className="workspace-root">
      <a className="skip-link" href="#workspace-main">
        Lewati navigasi
      </a>

      <header className="workspace-header">
        <button
          type="button"
          className="logo-button"
          onClick={() => navigate('dashboard')}
          aria-label="ExcelStep, buka dashboard"
        >
          <Logo />
        </button>

        <button
          type="button"
          className="account-button"
          onClick={() => navigate('profil')}
          aria-label={`Buka profil ${nama}`}
        >
          <span className="account-avatar">{initial}</span>
          <span className="account-text">
            <strong>{nama}</strong>
            <small>{profile?.role || 'Memuat akun'}</small>
          </span>
          <Icon name="profil" size={18} />
        </button>
      </header>

      <aside className="workspace-sidebar">
        <span className="sidebar-label">MENU UTAMA</span>

        <nav aria-label="Navigasi utama">
          {menus.map((menu) => (
            <button
              key={menu.id}
              type="button"
              className={`nav-item ${page === menu.id ? 'active' : ''}`}
              onClick={() => navigate(menu.id)}
              aria-current={page === menu.id ? 'page' : undefined}
            >
              <Icon name={menu.icon} />
              <span>{menu.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <strong>Langkah kecil.<br />Pemahaman besar.</strong>
            <p>Belajar sesuai ritmemu bersama ExcelStep.</p>
          </div>

          <button
            type="button"
            className="nav-item logout-nav"
            onClick={keluar}
            disabled={busy}
          >
            <Icon name="keluar" />
            <span>{busy ? 'Keluar...' : 'Keluar akun'}</span>
          </button>
        </div>
      </aside>

      <main
        className="workspace-main"
        id="workspace-main"
        tabIndex={-1}
      >
        <div className="workspace-content">
          <div className="workspace-page-heading">
            <div>
              <span className="page-eyebrow">EXCELSTEP / {activeMenu.label}</span>
              <h1 id="workspace-page-title" tabIndex={-1}>
                {activeMenu.label}
              </h1>
            </div>
            {profile && <span className="role">{profile.role}</span>}
          </div>

          {logoutError && (
            <p className="message error" role="alert">{logoutError}</p>
          )}

          {profileError ? (
            <section className="workspace-surface">
              <p className="message error" role="alert">
                Profil belum dapat dimuat: {profileError}
              </p>
              <button
                className="secondary"
                type="button"
                onClick={() => window.location.reload()}
              >
                Muat ulang halaman
              </button>
            </section>
          ) : !profile ? (
            <p role="status">Memuat akun...</p>
          ) : (
            <>
              {page === 'dashboard' && (
                <Dashboard profile={profile} navigate={navigate} />
              )}

              {page === 'kelas' && (
                <section className="workspace-surface">
                  <KelasPanel profile={profile} />
                </section>
              )}

              {page === 'modul' && (
                <section className="workspace-surface">
                  <ModulPanel />
                </section>
              )}

              {page === 'profil' && (
                <section className="workspace-surface profile-page">
                  <div className="profile-intro">
                    <span className="profile-avatar">{initial}</span>
                    <div>
                      <h2>{nama}</h2>
                      <p>Informasi akun ExcelStep milikmu.</p>
                    </div>
                  </div>

                  <dl className="profile">
                    <div>
                      <dt>Nama lengkap</dt>
                      <dd>{nama}</dd>
                    </div>
                    <div>
                      <dt>Email</dt>
                      <dd>{user.email}</dd>
                    </div>
                    <div>
                      <dt>Peran</dt>
                      <dd><span className="role">{profile.role}</span></dd>
                    </div>
                  </dl>
                </section>
              )}
            </>
          )}

          <p className="workspace-footer">
            ExcelStep · Belajar, praktik, dan berkembang.
          </p>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
      setReady(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (!ready) {
    return <div className="initial-loading" role="status">Memuat ExcelStep...</div>;
  }

  return session
    ? <Workspace key={session.user.id} user={session.user} />
    : <FormAuth />;
}