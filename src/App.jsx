import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import './App.css';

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
            data: {
              full_name: nama.trim(),
            },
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
    <section className="card">
      <span className="badge">BELAJAR EXCEL BERTAHAP</span>

      <h1>{isRegister ? 'Buat akun siswa' : 'Selamat datang kembali'}</h1>

      <p className="subtitle">
        {isRegister
          ? 'Daftar untuk memulai perjalanan belajarmu bersama ExcelStep.'
          : 'Masuk untuk melanjutkan pembelajaranmu.'}
      </p>

      <form onSubmit={handleSubmit}>
        <fieldset disabled={busy}>
          {isRegister && (
            <label>
              Nama lengkap
              <input
                type="text"
                autoComplete="name"
                placeholder="Masukkan nama lengkap"
                value={nama}
                onChange={(event) => setNama(event.target.value)}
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
              placeholder="nama@email.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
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
              placeholder={
                isRegister ? 'Minimal 8 karakter' : 'Masukkan kata sandi'
              }
              value={password}
              onChange={(event) => setPassword(event.target.value)}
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
                placeholder="Ulangi kata sandi"
                value={konfirmasi}
                onChange={(event) => setKonfirmasi(event.target.value)}
                minLength={8}
                required
              />
            </label>
          )}

          {error && (
            <p className="message error" role="alert">
              {error}
            </p>
          )}

          {info && (
            <p className="message info" role="status">
              {info}
            </p>
          )}

          <button className="primary" type="submit">
            {busy
              ? 'Memproses...'
              : isRegister
                ? 'Daftar sekarang'
                : 'Masuk'}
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
          {isRegister ? 'Masuk' : 'Daftar'}
        </button>
      </p>
    </section>
  );
}

function HalamanAkun({ user }) {
  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState('');
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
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
      } finally {
        if (active) setLoading(false);
      }
    }

    ambilProfil();

    return () => {
      active = false;
    };
  }, [user.id, attempt]);

  function cobaLagi() {
    setProfileError('');
    setLoading(true);
    setAttempt((value) => value + 1);
  }

  async function keluar() {
    setBusy(true);
    setLogoutError('');

    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) throw error;
    } catch (err) {
      setLogoutError(pesanError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card">
      <span className="badge">AKUN EXCELSTEP</span>
      <h1>Kamu sudah masuk</h1>

      {loading ? (
        <p role="status">Memuat profil...</p>
      ) : profileError ? (
        <div className="message error" role="alert">
          <p>Login berhasil, tetapi profil belum dapat dibaca.</p>
          <p>{profileError}</p>
          <button type="button" className="secondary" onClick={cobaLagi}>
            Coba lagi
          </button>
        </div>
      ) : profile ? (
        <>
          <p className="subtitle">
            Halo, {profile.full_name || 'pengguna ExcelStep'}!
          </p>

          <dl className="profile">
            <div>
              <dt>Nama lengkap</dt>
              <dd>{profile.full_name || 'Belum diisi'}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Peran</dt>
              <dd>
                <span className="role">{profile.role}</span>
              </dd>
            </div>
          </dl>

          <p className="message info">
            Profilmu berhasil dimuat. Fitur kelas dan modul akan
            ditambahkan pada tahap berikutnya.
          </p>
        </>
      ) : null}

      {logoutError && (
        <p className="message error" role="alert">
          {logoutError}
        </p>
      )}

      <button
        type="button"
        className="secondary"
        onClick={keluar}
        disabled={busy}
      >
        {busy ? 'Keluar...' : 'Keluar akun'}
      </button>
    </section>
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

  return (
    <div className="app">
      <header className="brand">
        <span className="brand-icon" aria-hidden="true">
          E
        </span>
        <span>ExcelStep</span>
      </header>

      <main className="auth-layout">
        {!ready ? (
          <section className="card" role="status">
            Memuat aplikasi...
          </section>
        ) : session ? (
          <HalamanAkun key={session.user.id} user={session.user} />
        ) : (
          <FormAuth />
        )}
      </main>

      <footer>ExcelStep · Belajar, praktik, dan berkembang.</footer>
    </div>
  );
}