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
  { role: 'guru_mapel', label: 'Guru Mapel', user: 'guru', pass: 'guru123' },
  { role: 'guru_piket', label: 'Guru Piket', user: 'piket', pass: 'piket123' },
  { role: 'orang_tua', label: 'Orang Tua', user: 'ortu', pass: 'ortu123' },
  { role: 'siswa', label: 'Siswa (CBT)', user: '0081234567', pass: 'siswa123' },
];

export const LoginPortal: React.FC<LoginPortalProps> = ({ onClose, isModal = false }) => {
  const {
    sekolahInfo,
    setActiveRole,
    currentUser,
    loginWithCredentials,
    logoutAccount,
  } = useSimm();

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [cbtOnlyMode, setCbtOnlyMode] = useState(false);
  const [selectedRole, setSelectedRole] = useState<RoleId>('tata_usaha');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const logoSrc =
    sekolahInfo.logo_url || '/assets/aistudio/Dokumen_dari_Gilang_langgi07__ce34cc8e';

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    setTimeout(() => {
      const res = loginWithCredentials(username, password);
      setLoading(false);
      if (!res.ok) {
        setErrorMsg(res.error ?? 'Username atau kata sandi tidak valid.');
        return;
      }
      if (onClose) onClose();
    }, 250);
  };

  const quickSelectAccount = (item: (typeof DEMO_SHORTCUTS)[number]) => {
    setSelectedRole(item.role);
    setUsername(item.user);
    setPassword(item.pass);
    setErrorMsg(null);
  };

  return (
    <div
      className={`min-h-screen bg-[#041A12] text-white flex items-center justify-center relative overflow-hidden font-sans bg-cover bg-center ${
        isModal ? 'p-3 sm:p-6' : 'p-4 sm:p-8 lg:p-12'
      }`}
      style={{
        backgroundImage: `
          linear-gradient(to bottom, rgba(4, 26, 18, 0.45), rgba(3, 20, 14, 0.55)),
          url('/assets/aistudio/Gemini_Generated_Image_z7r9d2z7r9d2z7r9_0093f03a.jpeg')
        `,
      }}
    >
      <div className="absolute top-1/4 -left-48 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 -right-48 w-96 h-96 bg-teal-500/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-[1240px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center relative z-10">
        {/* KOLOM KIRI */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#082E20] border border-emerald-500/30 text-emerald-300 text-xs font-semibold w-fit mb-5 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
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

          <div className="bg-[#06271D]/55 border border-emerald-500/25 rounded-2xl p-5 sm:p-6 shadow-xl backdrop-blur-sm grid grid-cols-1 sm:grid-cols-12 gap-5 items-center max-w-xl mb-7">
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
                <div className="w-8 h-8 rounded-lg bg-black/40 border border-emerald-500/30 flex items-center justify-center shrink-0 text-emerald-400 shadow-2xs">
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
              <div className="w-full max-w-[190px] h-36 rounded-xl overflow-hidden border border-emerald-500/30 shadow-md bg-[#082E20]/60 relative">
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
              onClick={() => {
                if (onClose) onClose();
                setActiveRole('publik');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-amber-500/30 bg-amber-950/25 hover:bg-amber-900/40 text-amber-300 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Website Resmi Madrasah</span>
            </button>

            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Sistem Autentikasi Aktif</span>
            </div>
          </div>
        </div>

        {/* KOLOM KANAN: FORM LOGIN */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl bg-[#07241A]/55 border border-emerald-500/40 p-6 sm:p-8 shadow-2xl backdrop-blur-md relative overflow-hidden">
            <div className="flex items-center gap-3.5 mb-5 pb-4 border-b border-emerald-500/20">
              <div className="w-12 h-12 rounded-2xl bg-white p-1 flex items-center justify-center shadow-md border border-emerald-400/30 shrink-0">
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
              <div className="mb-5 rounded-2xl bg-emerald-950/70 border border-emerald-400/40 p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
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
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer"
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

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/40 border border-amber-500/30 text-amber-300 text-[11px] font-bold tracking-wide mb-3">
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
                <div className="relative rounded-xl border border-emerald-500/40 bg-[#02140D]/50 flex items-center focus-within:ring-2 focus-within:ring-emerald-400 transition-all">
                  <div className="pl-3.5 pr-1 text-slate-400">
                    <User className="w-4 h-4 text-emerald-400" />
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
                <div className="relative rounded-xl border border-emerald-500/40 bg-[#02140D]/50 flex items-center focus-within:ring-2 focus-within:ring-emerald-400 transition-all">
                  <div className="pl-3.5 pr-1 text-slate-400">
                    <Lock className="w-4 h-4 text-emerald-400" />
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

              <div className="rounded-xl border border-emerald-500/30 bg-[#02140D]/40 p-3 flex items-start gap-3">
                <input
                  type="checkbox"
                  id="mode-cbt"
                  checked={cbtOnlyMode}
                  onChange={(e) => setCbtOnlyMode(e.target.checked)}
                  className="rounded border-emerald-500/40 text-amber-500 focus:ring-amber-400 mt-0.5 cursor-pointer"
                />
                <label htmlFor="mode-cbt" className="cursor-pointer select-none">
                  <strong className="block text-xs font-bold text-white">Mode Khusus CBT</strong>
                  <span className="block text-[11px] text-slate-400">
                    Gunakan akun Siswa (0081234567 / siswa123) untuk ujian CBT
                  </span>
                </label>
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
            <div className="mt-5 pt-4 border-t border-emerald-500/20">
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
                        : 'bg-black/30 text-slate-300 hover:bg-black/50 border-emerald-500/20'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-emerald-300/90 mt-2.5">
                Akun Admin Update: username <strong className="text-white">admin</strong> · password{' '}
                <strong className="text-white">admin123</strong>
              </p>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 mt-4 pt-3 border-t border-emerald-500/20 text-center">
              <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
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
