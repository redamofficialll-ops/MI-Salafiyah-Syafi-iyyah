import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogIn,
  LogOut,
  ShieldCheck,
  TrendingUp,
  User,
  UserCheck,
  Zap,
} from 'lucide-react';
import { ImageWithFallback } from '../components/ui/ImageWithFallback';
import { useSimm } from '../context/SimmContext';
import { RoleId } from '../types/simm';

interface LoginPortalProps {
  onClose?: () => void;
  isModal?: boolean;
}

const DEMO_SHORTCUTS: {
  role: RoleId;
  label: string;
  user: string;
  pass: string;
}[] = [
  { role: 'tata_usaha', label: 'Admin Update / TU', user: 'admin', pass: 'admin123' },
  { role: 'kepala_sekolah', label: 'Kepala Madrasah', user: 'kepala', pass: 'kepala123' },
  { role: 'wali_kelas', label: 'Wali Kelas', user: 'walikelas', pass: 'guru123' },
];

export const LoginPortal: React.FC<LoginPortalProps> = ({ onClose, isModal = false }) => {
  const {
    sekolahInfo,
    setActiveRole,
    currentUser,
    loginWithCredentials,
    logoutAccount,
    isDesktop,
  } = useSimm();

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<RoleId>('tata_usaha');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const logoSrc =
    sekolahInfo.logo_url || '/assets/aistudio/Dokumen_dari_Gilang_langgi07__ce34cc8e';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    const res = await loginWithCredentials(username, password);
    setLoading(false);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Username atau kata sandi tidak valid.');
      return;
    }
    if (onClose) onClose();
  };

  const quickSelectAccount = (item: (typeof DEMO_SHORTCUTS)[number]) => {
    setSelectedRole(item.role);
    setUsername(item.user);
    setPassword(item.pass);
    setErrorMsg(null);
  };

  const handleBackToWebsite = () => {
    if (onClose) onClose();
    setActiveRole('publik');
  };

  // TAMPILAN KHUSUS ANDROID & IOS (Mobile Native App Auth Screen)
  if (!isDesktop) {
    return (
      <div className="min-h-screen bg-[#F4F7FA] text-slate-900 flex flex-col font-sans">
        {/* Header App Bar Mobile */}
        <header className="bg-[#0B2038] text-white px-4 pt-4 pb-10 rounded-b-[28px] shadow-md">
          <div className="max-w-md mx-auto">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleBackToWebsite}
                className="min-h-[44px] px-3 rounded-xl bg-white/10 active:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>Kembali</span>
              </button>

              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                Portal Admin Mobile
              </span>
            </div>

            <div className="mt-5 flex items-center gap-3.5">
              <div className="w-13 h-13 rounded-2xl bg-white p-1.5 shadow-sm flex items-center justify-center shrink-0">
                <img
                  src={logoSrc}
                  alt={`Logo ${sekolahInfo.nama_madrasah}`}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg font-extrabold text-white tracking-tight leading-snug">
                  Login Admin &amp; Syafi&apos;iyahCBT
                </h1>
                <p className="text-xs font-medium text-sky-200 truncate">
                  {sekolahInfo.nama_madrasah}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Form Card Utama Mobile */}
        <main className="flex-1 px-4 -mt-6 pb-8 w-full max-w-md mx-auto flex flex-col">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-lg shadow-slate-900/5 p-5 space-y-5">
            {currentUser && (
              <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                    Sesi Aktif Saat Ini
                  </p>
                  <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                    {currentUser.nama}
                  </p>
                  <p className="text-xs text-slate-600">
                    {currentUser.jabatan} (@{currentUser.username})
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (onClose) onClose();
                      setActiveRole(currentUser.role);
                    }}
                    className="min-h-[46px] w-full px-4 rounded-xl bg-[#0B2038] active:bg-slate-800 text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Buka Dasbor &amp; Update Aplikasi</span>
                  </button>
                  <button
                    type="button"
                    onClick={logoutAccount}
                    className="min-h-[44px] w-full px-4 rounded-xl bg-white border border-rose-200 text-rose-700 text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Keluar dari Akun Ini</span>
                  </button>
                </div>
              </div>
            )}

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                Autentikasi Terpadu SIMM
              </p>
              <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">
                Selamat Datang
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed mt-1">
                Masukkan kredensial akun resmi madrasah untuk mengelola konten aplikasi dan portal akademik.
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-3 text-xs text-rose-700 flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Username / NISN / NIP
                </label>
                <div className="min-h-[48px] rounded-2xl border border-slate-200 bg-slate-50 flex items-center focus-within:bg-white focus-within:border-[#0B2038] focus-within:ring-2 focus-within:ring-[#0B2038]/15 transition-all">
                  <div className="pl-3.5 pr-1 text-slate-400">
                    <User className="w-4 h-4 text-slate-500" />
                  </div>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder="Contoh: admin"
                    className="w-full bg-transparent px-2.5 py-3 text-slate-900 placeholder-slate-400 text-base focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Kata Sandi (Password)
                </label>
                <div className="min-h-[48px] rounded-2xl border border-slate-200 bg-slate-50 flex items-center focus-within:bg-white focus-within:border-[#0B2038] focus-within:ring-2 focus-within:ring-[#0B2038]/15 transition-all">
                  <div className="pl-3.5 pr-1 text-slate-400">
                    <Lock className="w-4 h-4 text-slate-500" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder="Masukkan kata sandi"
                    className="w-full bg-transparent px-2.5 py-3 text-slate-900 placeholder-slate-400 text-base focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-500 active:text-slate-900 cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[50px] px-4 rounded-2xl bg-[#0B2038] active:scale-[0.99] text-white font-bold text-sm tracking-wide shadow-md shadow-slate-900/15 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <LogIn className="w-4 h-4" />
                <span>{loading ? 'Memverifikasi...' : 'Masuk ke Sistem'}</span>
              </button>
            </form>

            {/* Pilih Akun Cepat Khusus Layar Sentuh */}
            <div className="pt-4 border-t border-slate-100">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                Pilih Cepat Akun Resmi
              </p>
              <div className="space-y-2">
                {DEMO_SHORTCUTS.map((item) => {
                  const isActive = selectedRole === item.role;
                  return (
                    <button
                      key={item.role}
                      type="button"
                      onClick={() => quickSelectAccount(item)}
                      className={`w-full min-h-[48px] px-3.5 py-2 rounded-2xl text-left transition-all cursor-pointer border flex items-center justify-between gap-3 ${
                        isActive
                          ? 'bg-sky-50 border-sky-500 text-[#0B2038]'
                          : 'bg-slate-50 border-slate-200 text-slate-700 active:bg-slate-100'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate">{item.label}</p>
                        <p className="text-[11px] text-slate-500">Username: {item.user}</p>
                      </div>
                      <span
                        className={`text-[11px] font-bold shrink-0 ${
                          isActive ? 'text-sky-700' : 'text-slate-400'
                        }`}
                      >
                        {isActive ? 'Terpilih' : 'Pakai'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-3 text-center">
            <p className="text-[11px] text-slate-500 leading-relaxed px-2">
              Akses terbatas untuk Admin, Kepala Madrasah, dan Wali Kelas. Sesi tersimpan aman di perangkat.
            </p>
            <button
              type="button"
              onClick={handleBackToWebsite}
              className="w-full min-h-[44px] rounded-2xl border border-slate-200 bg-white text-slate-700 text-xs font-bold inline-flex items-center justify-center gap-2 active:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Website Resmi Madrasah</span>
            </button>
          </div>
        </main>
      </div>
    );
  }

  // TAMPILAN KHUSUS LAPTOP / PC (Widescreen Split-Screen Dark Glassmorphic)
  return (
    <div
      className={`min-h-screen bg-[#0A1A2F] text-white flex items-center justify-center relative overflow-hidden font-sans bg-cover bg-center ${
        isModal ? 'p-3 sm:p-6' : 'p-4 sm:p-8 lg:p-12'
      }`}
      style={{
        backgroundImage: `
          linear-gradient(to bottom, rgba(4, 26, 18, 0.45), rgba(3, 20, 14, 0.55)),
          url('/assets/aistudio/Gemini_Generated_Image_z7r9d2z7r9d2z7r9_0093f03a.jpeg')
        `,
      }}
    >
      <div className="absolute top-1/4 -left-48 w-96 h-96 bg-sky-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 -right-48 w-96 h-96 bg-cyan-500/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-[1240px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center relative z-10">
        {/* KOLOM KIRI (Laptop/PC) */}
        <div className="lg:col-span-7 flex flex-col justify-center order-2 lg:order-1">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#0F2A4A] border border-sky-500/30 text-sky-300 text-xs font-semibold w-fit mb-5 shadow-xs">
            <ShieldCheck className="w-4 h-4 text-sky-400" />
            <span>PUSAT LOGIN ADMIN UPDATE APLIKASI &amp; PORTAL AKADEMIK</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-black tracking-tight leading-[1.12] mb-4 text-white">
            Kelola Konten Website &amp; Portal{' '}
            <span className="block text-[#E5A93C] font-black uppercase tracking-tight">
              {sekolahInfo.nama_madrasah}.
            </span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl mb-7">
            Masuk sebagai Administrator untuk memperbarui profil madrasah, berita, agenda, prestasi, galeri, fasilitas, karya siswa, program MI, PPDB, dan dokumen unduhan secara langsung—atau masuk sebagai GTK, Wali Santri, dan Siswa CBT.
          </p>

          <div className="bg-[#0C2340]/55 border border-sky-500/25 rounded-2xl p-5 sm:p-6 shadow-xl backdrop-blur-sm grid grid-cols-1 sm:grid-cols-12 gap-5 items-center max-w-xl mb-7">
            <div className="sm:col-span-7 space-y-3.5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-black/40 border border-amber-500/30 flex items-center justify-center shrink-0 text-amber-400 shadow-2xs">
                  <Zap className="w-4 h-4 fill-amber-400" />
                </div>
                <span className="text-xs sm:text-[13px] font-semibold text-slate-100">
                  Update Real-Time Seluruh Konten Aplikasi
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-black/40 border border-sky-500/30 flex items-center justify-center shrink-0 text-sky-400 shadow-2xs">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span className="text-xs sm:text-[13px] font-semibold text-slate-100">
                  Akses Terverifikasi Username &amp; Password
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-black/40 border border-amber-500/30 flex items-center justify-center shrink-0 text-amber-400 shadow-2xs">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <span className="text-xs sm:text-[13px] font-semibold text-slate-100">
                  Terhubung ke PPDB, E-Rapor &amp; Syafi&apos;iyahCBT
                </span>
              </div>
            </div>

            <div className="sm:col-span-5 flex justify-center sm:justify-end">
              <div className="w-full max-w-[190px] h-36 rounded-xl overflow-hidden border border-sky-500/30 shadow-md bg-[#0F2A4A]/60 relative">
                <ImageWithFallback
                  src="/src/assets/images/student_pair_avatar_1796115523829.jpg"
                  alt="Siswa & Siswi MI Salafiyah Syafi'iyyah"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 max-w-xl">
            <button
              type="button"
              onClick={handleBackToWebsite}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-amber-500/30 bg-amber-950/25 hover:bg-amber-900/40 text-amber-300 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Website Resmi Madrasah</span>
            </button>

            <div className="inline-flex items-center gap-2 text-xs font-semibold text-sky-400">
              <CheckCircle2 className="w-4 h-4 text-sky-400" />
              <span>Sistem Autentikasi Aktif</span>
            </div>
          </div>
        </div>

        {/* KOLOM KANAN: FORM LOGIN DESKTOP */}
        <div className="lg:col-span-5 order-1 lg:order-2">
          <div className="rounded-3xl bg-[#0D2138]/55 border border-sky-500/40 p-6 sm:p-8 shadow-2xl backdrop-blur-md relative overflow-hidden">
            <div className="flex items-center gap-3.5 mb-5 pb-4 border-b border-sky-500/20">
              <div className="w-12 h-12 rounded-2xl bg-white p-1 flex items-center justify-center shadow-md border border-sky-400/30 shrink-0">
                <img
                  src={logoSrc}
                  alt={`Logo ${sekolahInfo.nama_madrasah}`}
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h2 className="text-xl font-black text-white tracking-tight leading-tight">
                  Login Admin &amp; Syafi&apos;iyahCBT
                </h2>
                <p className="text-[11px] font-bold text-[#E5A93C] uppercase tracking-wider">
                  {sekolahInfo.nama_madrasah}
                </p>
              </div>
            </div>

            {currentUser && (
              <div className="mb-5 rounded-2xl bg-sky-950/70 border border-sky-400/40 p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                      Sesi Login Aktif
                    </p>
                    <p className="text-sm font-bold text-white mt-0.5">{currentUser.nama}</p>
                    <p className="text-xs text-slate-300">
                      {currentUser.jabatan} (@{currentUser.username})
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (onClose) onClose();
                      setActiveRole(currentUser.role);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold cursor-pointer"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span>Masuk ke Dasbor &amp; Update Aplikasi</span>
                  </button>
                  <button
                    type="button"
                    onClick={logoutAccount}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/30 text-rose-200 text-xs font-semibold cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Keluar Akun</span>
                  </button>
                </div>
              </div>
            )}

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-950/40 border border-amber-500/30 text-amber-300 text-[11px] font-bold tracking-wide mb-3">
              <UserCheck className="w-3.5 h-3.5" />
              <span>AUTENTIKASI TERPADU SIMM</span>
            </div>

            <h3 className="text-2xl font-bold text-white mb-1">Selamat Datang</h3>
            <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed mb-5">
              Masukkan username dan kata sandi akun Anda untuk mengakses Panel Update Aplikasi atau portal akademik.
            </p>

            {errorMsg && (
              <div
                role="alert"
                className="mb-4 rounded-xl bg-rose-950/70 border border-rose-400/50 px-3.5 py-2.5 text-xs text-rose-200 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-amber-300 mb-1.5">
                  <User className="w-3.5 h-3.5 text-amber-400" />
                  <span>Username / NISN / NIP</span>
                </label>
                <div className="relative rounded-xl border border-sky-500/40 bg-[#060F1E]/50 flex items-center focus-within:ring-2 focus-within:ring-sky-400 transition-all">
                  <div className="pl-3.5 pr-1 text-slate-400">
                    <User className="w-4 h-4 text-sky-400" />
                  </div>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder="Contoh: admin"
                    className="w-full bg-transparent px-3 py-3 text-white placeholder-slate-500 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-amber-300 mb-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                  <span>Kata Sandi (Password)</span>
                </label>
                <div className="relative rounded-xl border border-sky-500/40 bg-[#060F1E]/50 flex items-center focus-within:ring-2 focus-within:ring-sky-400 transition-all">
                  <div className="pl-3.5 pr-1 text-slate-400">
                    <Lock className="w-4 h-4 text-sky-400" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder="Masukkan kata sandi akun"
                    className="w-full bg-transparent px-3 py-3 text-white placeholder-slate-500 text-sm focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="pr-3.5 pl-1 text-slate-400 hover:text-white cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-sky-500/30 bg-[#060F1E]/40 p-3 flex items-start gap-3">
                <Lock className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Akses aplikasi ini terbatas untuk 3 akun resmi madrasah saja. Silakan hubungi
                  Tata Usaha apabila Anda memerlukan akses.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#F59E0B] via-[#E5A93C] to-[#D97706] hover:brightness-110 text-slate-950 font-black text-sm tracking-wide shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <LogIn className="w-4 h-4 stroke-[2.5]" />
                <span>{loading ? 'Memverifikasi Kredensial...' : 'Masuk ke Sistem'}</span>
              </button>
            </form>

            {/* Quick Fill Demo Accounts */}
            <div className="mt-5 pt-4 border-t border-sky-500/20">
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Isi Cepat Akun Demo (Klik untuk isi username &amp; password):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {DEMO_SHORTCUTS.map((item) => (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => quickSelectAccount(item)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer border ${
                      selectedRole === item.role
                        ? 'bg-amber-400/20 text-amber-300 border-amber-400/40'
                        : 'bg-black/30 text-slate-300 hover:bg-black/50 border-sky-500/20'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-sky-300/90 mt-2.5">
                Hanya 3 akun resmi yang terdaftar: Admin, Kepala Madrasah, dan Wali Kelas.
              </p>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 mt-4 pt-3 border-t border-sky-500/20 text-center">
              <Lock className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span>
                Sesi Terenkripsi · Server Mandiri {sekolahInfo.nama_madrasah}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
