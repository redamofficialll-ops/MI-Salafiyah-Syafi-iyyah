import React, { useState } from 'react';
import {
  Building2,
  CalendarCheck,
  CheckCircle2,
  FileCheck2,
  GraduationCap,
  Home,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  RotateCcw,
  Settings,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useSimm } from '../context/SimmContext';
import { RoleId } from '../types/simm';

const ALL_MENUS: { id: RoleId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'publik', label: 'Website Resmi Sekolah', icon: Home },
  { id: 'login', label: "Portal Login Admin & Syafi'iyahCBT", icon: Lock },
  { id: 'ppdb', label: 'Portal PPDB Online 2027/2028', icon: FileCheck2 },
  { id: 'kepala_sekolah', label: '1. Kepala Sekolah (Dashboard)', icon: LayoutDashboard },
  { id: 'tata_usaha', label: '2. Admin Update Aplikasi & TU', icon: Settings },
  { id: 'guru_piket', label: '3. Guru Piket & UKS', icon: CalendarCheck },
  { id: 'wali_kelas', label: '4. Wali Kelas & Rapor', icon: Users },
  { id: 'guru_mapel', label: '5. Guru Mata Pelajaran', icon: GraduationCap },
  { id: 'orang_tua', label: '6. Orang Tua / Wali Murid', icon: UserCheck },
  { id: 'siswa', label: '7. Portal Belajar Siswa', icon: Building2 },
];

const PUBLIC_ROLES: RoleId[] = ['publik', 'ppdb', 'login'];

export const SidebarNavigation: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activeRole,
    setActiveRole,
    currentUser,
    logoutAccount,
    showToast,
    resetDemoData,
    supabaseReady,
    sekolahInfo,
    menuDrawerOpen,
    setMenuDrawerOpen,
  } = useSimm();

  const [internalSidebarMobile, setInternalSidebarMobile] = useState(false);
  const isPublicView = PUBLIC_ROLES.includes(activeRole) || !currentUser;
  const logoSrc =
    sekolahInfo.logo_url || '/assets/aistudio/Dokumen_dari_Gilang_langgi07__ce34cc8e';

  const navigateWithAuthCheck = (targetRole: RoleId) => {
    if (!PUBLIC_ROLES.includes(targetRole) && !currentUser) {
      showToast('Silakan login terlebih dahulu untuk membuka panel internal atau update aplikasi.');
      setActiveRole('login');
      return;
    }
    setActiveRole(targetRole);
  };

  // Modal / Drawer Direktori Menu (bisa dibuka dari navbar putih publik maupun tombol di internal)
  const renderMenuDrawer = () => {
    if (!menuDrawerOpen) return null;

    return (
      <div className="fixed inset-0 z-50 flex justify-start bg-slate-950/60 backdrop-blur-xs">
        <div className="w-full max-w-sm bg-white h-full shadow-2xl flex flex-col p-6 animate-in slide-in-from-left duration-200">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 p-1 flex items-center justify-center shrink-0 shadow-xs">
                <img
                  src={logoSrc}
                  alt={`Logo ${sekolahInfo.nama_madrasah}`}
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h3 className="font-bold text-sm text-[#0F172A]">{sekolahInfo.nama_madrasah}</h3>
                <p className="text-[11px] text-slate-500">Direktori Menu Aplikasi SIMM</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMenuDrawerOpen(false)}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              aria-label="Tutup Menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-4 space-y-1.5">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-2 mb-2">
              Pilih Ruang Kerja / Menu:
            </p>
            {ALL_MENUS.map((m) => {
              const IconComp = m.icon;
              const isSelected = activeRole === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    navigateWithAuthCheck(m.id);
                    setMenuDrawerOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer text-left ${
                    isSelected
                      ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-transparent'
                  }`}
                >
                  <IconComp className={`w-4 h-4 shrink-0 ${isSelected ? 'text-emerald-700' : 'text-slate-500'}`} />
                  <span className="flex-1">{m.label}</span>
                  {!PUBLIC_ROLES.includes(m.id) && !currentUser && (
                    <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 px-1">
              <span>Status Sistem:</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {supabaseReady ? 'Supabase' : 'Lokal Aktif'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                setMenuDrawerOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Atur Ulang Data Demo</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  // 1. Tampilan Khusus Publik & Portal PPDB (HANYA Navbar Putih Gambar 2, TANPA Header Hitam di Atasnya)
  if (isPublicView) {
    return (
      <div className="min-h-screen w-full overflow-x-clip bg-[#F8FAFC] text-[#0F172A] flex flex-col relative">
        {renderMenuDrawer()}
        <main className="flex-1 min-w-0 w-full">{children}</main>
      </div>
    );
  }

  // 2. Tampilan Ruang Kerja Internal (dengan Sidebar Kiri)
  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#F8FAFC] flex flex-col md:flex-row relative">
      {renderMenuDrawer()}

      {/* Mobile Top Header untuk Ruang Internal */}
      <div className="md:hidden bg-[#0F172A] text-white px-4 py-3 flex items-center justify-between border-b border-slate-800 sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setInternalSidebarMobile(!internalSidebarMobile)}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-200 cursor-pointer"
          >
            <Menu className="w-5 h-5 text-emerald-400" />
          </button>
          <span className="font-bold text-sm tracking-tight">{sekolahInfo.nama_madrasah}</span>
        </div>
        <button
          type="button"
          onClick={() => setActiveRole('publik')}
          className="text-xs font-semibold px-2.5 py-1 rounded bg-emerald-600 text-white cursor-pointer"
        >
          Ke Web Publik
        </button>
      </div>

      {/* Sidebar Kiri Ruang Kerja Internal */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-72 bg-[#0F172A] text-white flex flex-col border-r border-slate-800 transition-transform duration-300 ease-in-out ${
          internalSidebarMobile ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white p-1 flex items-center justify-center shrink-0 shadow">
              <img
                src={logoSrc}
                alt={`Logo ${sekolahInfo.nama_madrasah}`}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h1 className="text-sm font-bold text-white leading-tight">
                {sekolahInfo.nama_madrasah}
              </h1>
              <p className="text-xs text-emerald-400 mt-0.5">Portal Manajemen SIMM</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setInternalSidebarMobile(false)}
            className="md:hidden p-1 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {currentUser && (
          <div className="mx-4 mt-4 p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/30">
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
              Sesi Login Aktif
            </p>
            <p className="text-xs font-bold text-white truncate mt-0.5">{currentUser.nama}</p>
            <p className="text-[11px] text-slate-300 truncate">{currentUser.jabatan}</p>
          </div>
        )}

        <div className="px-4 pt-4 space-y-2">
          <button
            type="button"
            onClick={() => setActiveRole('publik')}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer shadow-sm"
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>← Ke Website Profil</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveRole('ppdb')}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition-colors cursor-pointer border border-slate-700"
          >
            <FileCheck2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>Ke Portal PPDB Online</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1.5">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-3 mb-2">
            Peran &amp; Ruang Kerja Internal:
          </p>

          {ALL_MENUS.slice(3).map((role) => {
            const IconComp = role.icon;
            const isActive = activeRole === role.id;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => {
                  navigateWithAuthCheck(role.id);
                  setInternalSidebarMobile(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-medium transition-colors cursor-pointer text-left ${
                  isActive
                    ? 'bg-slate-800 text-white shadow-sm font-semibold border-l-4 border-emerald-500'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <IconComp className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                <span className="truncate">{role.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-900/50 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span>Status Sistem:</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {supabaseReady ? 'Supabase' : 'Lokal Aktif'}
            </span>
          </div>
          {currentUser && (
            <button
              type="button"
              onClick={logoutAccount}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-rose-950/70 hover:bg-rose-900/80 border border-rose-500/30 text-rose-200 text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar Akun</span>
            </button>
          )}
          <button
            type="button"
            onClick={resetDemoData}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Atur Ulang Data</span>
          </button>
        </div>
      </aside>

      {internalSidebarMobile && (
        <div
          onClick={() => setInternalSidebarMobile(false)}
          className="fixed inset-0 bg-slate-950/60 z-40 md:hidden"
        />
      )}

      <main className="flex-1 min-w-0 overflow-y-auto">{children}</main>
    </div>
  );
};
