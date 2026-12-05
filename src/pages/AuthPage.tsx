import React, { useState } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, KeyRound, Lock, Mail, Phone, User } from 'lucide-react';
import { useMedora } from '../context/MedoraContext';
import { AppPage } from '../types/medora';

interface AuthPageProps {
  onSuccess: (targetPage: AppPage) => void;
  returnToBooking?: boolean;
}

type AuthMode = 'login' | 'register' | 'reset';

export function AuthPage({ onSuccess, returnToBooking = false }: AuthPageProps) {
  const { loginWithGoogle, loginWithEmail, registerWithEmail, resetPassword } = useMedora();
  const [mode, setMode] = useState<AuthMode>('login');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const routeAfterAuth = (role: 'patient' | 'admin') => {
    if (returnToBooking) {
      onSuccess('booking');
      return;
    }
    onSuccess(role === 'admin' ? 'admin-dashboard' : 'patient-dashboard');
  };

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      const profile = await loginWithGoogle();
      routeAfterAuth(profile.role);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal masuk dengan Google.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Format alamat email tidak valid.');
      return;
    }

    if (mode === 'reset') {
      setLoading(true);
      try {
        await resetPassword(email);
        setInfoMsg(
          'Instruksi pengaturan ulang kata sandi telah dikirim ke email Anda. Periksa folder kotak masuk atau spam.'
        );
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Gagal mengirim reset kata sandi.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Kata sandi minimal terdiri dari 6 karakter.');
      return;
    }

    if (mode === 'register') {
      if (name.trim().length < 2) {
        setErrorMsg('Nama lengkap minimal 2 karakter.');
        return;
      }
      if (phone.replace(/\D/g, '').length < 8) {
        setErrorMsg('Masukkan nomor telepon yang valid (minimal 8 digit).');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Konfirmasi kata sandi tidak cocok.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const profile = await loginWithEmail(email, password);
        routeAfterAuth(profile.role);
      } else {
        const profile = await registerWithEmail(name, email, password, phone);
        routeAfterAuth(profile.role);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Autentikasi gagal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="glass-card rounded-[24px] p-6 sm:p-8 space-y-6"
      >
        <div className="text-center">
          <p className="text-xs font-semibold text-[#647D96]">Akses Akun MEDORA</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#34465A] mt-1">
            {mode === 'login'
              ? 'Masuk ke Akun Anda'
              : mode === 'register'
              ? 'Daftar Akun Pasien'
              : 'Atur Ulang Kata Sandi'}
          </h1>
          <p className="text-xs sm:text-sm text-[#647D96] mt-1.5">
            {mode === 'login'
              ? 'Kelola janji temu konsultasi dan riwayat layanan kesehatan Anda di Serang.'
              : mode === 'register'
              ? 'Buat akun pasien baru untuk memesan dokter dan memantau jadwal kunjungan.'
              : 'Masukkan email terdaftar untuk menerima tautan pemulihan kata sandi.'}
          </p>
        </div>

        {/* Tab Pemilih Mode */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#E8EDF2]">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-white text-[#34465A] shadow-sm'
                : 'text-[#647D96] hover:text-[#34465A]'
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'register'
                ? 'bg-white text-[#34465A] shadow-sm'
                : 'text-[#647D96] hover:text-[#34465A]'
            }`}
          >
            Daftar Pasien
          </button>
        </div>

        {/* Google Sign-In */}
        {mode !== 'reset' && (
          <>
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleLogin}
              className="w-full py-3 px-4 rounded-xl bg-white hover:bg-[#F4F6F8] border border-[#AFC4D8]/70 text-sm font-semibold text-[#34465A] flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.23 1.18-3.25 0-6-2.2-6.98-5.15H1.01v3.14C3.05 21.2 7.21 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.02 14.02c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.16H1.01C.37 7.45 0 8.9 0 10.42s.37 2.97 1.01 4.26l4.01-3.14z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.08 1.19 15.3 0 12 0 7.21 0 3.05 2.8 1.01 6.84l4.01 3.14C6 6.95 8.75 4.75 12 4.75z"
                />
              </svg>
              <span>Masuk dengan Google</span>
            </button>

            <div className="flex items-center gap-3 text-xs text-[#647D96]">
              <span className="flex-1 h-px bg-[#AFC4D8]/40" />
              <span>atau dengan email</span>
              <span className="flex-1 h-px bg-[#AFC4D8]/40" />
            </div>
          </>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[#34465A] mb-1.5">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#647D96] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama sesuai kartu identitas"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#AFC4D8]/55 text-sm text-[#34465A] focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#34465A] mb-1.5">
                  Nomor Telepon / WhatsApp
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#647D96] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#AFC4D8]/55 text-sm text-[#34465A] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#34465A] mb-1.5">
              Alamat Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#647D96] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#AFC4D8]/55 text-sm text-[#34465A] focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
              />
            </div>
          </div>

          {mode !== 'reset' && (
            <div>
              <label className="block text-xs font-semibold text-[#34465A] mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#647D96] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#AFC4D8]/55 text-sm text-[#34465A] focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
                />
              </div>
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-[#34465A] mb-1.5">
                Konfirmasi Kata Sandi
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#647D96] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi kata sandi"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#AFC4D8]/55 text-sm text-[#34465A] focus:outline-none focus:ring-2 focus:ring-[#8FA9C4]"
                />
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800">
              {infoMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#8FA9C4] hover:bg-[#647D96] disabled:opacity-60 text-white text-sm font-bold transition-colors cursor-pointer"
          >
            {loading
              ? 'Memproses...'
              : mode === 'login'
              ? 'Masuk'
              : mode === 'register'
              ? 'Daftar Akun Pasien'
              : 'Kirim Tautan Reset Kata Sandi'}
          </button>
        </form>

        <div className="flex items-center justify-between text-xs text-[#647D96] pt-2 border-t border-[#E8EDF2]">
          {mode === 'login' ? (
            <button
              type="button"
              onClick={() => {
                setMode('reset');
                setErrorMsg(null);
              }}
              className="hover:text-[#34465A] font-medium cursor-pointer"
            >
              Lupa kata sandi?
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
              }}
              className="hover:text-[#34465A] font-medium cursor-pointer"
            >
              Kembali ke halaman Masuk
            </button>
          )}
          <span>Peran Pasien &amp; Admin terverifikasi otomatis</span>
        </div>
      </motion.div>
    </div>
  );
}
