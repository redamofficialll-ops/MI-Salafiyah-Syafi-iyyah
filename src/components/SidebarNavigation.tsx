import React, { useState } from 'react';
import {
  CheckCircle2,
  Database,
  FileCheck2,
  FileSpreadsheet,
  Home,
  LayoutDashboard,
  LayoutGrid,
  Lock,
  LogOut,
  Menu,
  RotateCcw,
  Settings,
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
    sheetsConnected,
    openDatabaseModal,
    sekolahInfo,
    menuDrawerOpen,
    setMenuDrawerOpen,
  } = useSimm();

  const [internalSidebarMobile, setInternalSidebarMobile] = useState(false);
  const [roleSheetOpen, setRoleSheetOpen] = useState(false);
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

  // Modal / Drawer Direktori Menu (Bottom Sheet di Android/iOS < lg, Drawer Samping di Laptop lg:)
  const renderMenuDrawer = () => {
    if (!menuDrawerOpen) return null;

    return (
      <div
        className="fixed inset-0 z-50 flex flex-col justify-end lg:flex-row lg:justify-start bg-slate-950/60 backdrop-blur-xs"
        onClick={() => setMenuDrawerOpen(false)}
      >
        <div
          className="w-full lg:max-w-sm bg-white rounded-t-3xl lg:rounded-none max-h-[86vh] lg:max-h-none lg:h-full shadow-2xl flex flex-col p-5 sm:p-6 pb-safe animate-in slide-in-from-bottom lg:slide-in-from-left duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="w-10 h-1.5 rounded-full bg-slate-300 mx-auto mb-3 lg:hidden" />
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
                      ? 'bg-sky-50 text-sky-900 border border-sky-200'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-transparent'
                  }`}
                >
                  <IconComp className={`w-4 h-4 shrink-0 ${isSelected ? 'text-sky-700' : 'text-slate-500'}`} />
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
              <span>Database Utama:</span>
              <button
                type="button"
                onClick={() => {
                  openDatabaseModal('sheets');
                  setMenuDrawerOpen(false);
                }}
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-semibold text-xs border cursor-pointer transition-colors ${
                  sheetsConnected
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
                    : 'bg-amber-50 text-amber-700 border-amber-300 hover:bg-amber-100'
                }`}
                title="Kelola Database Utama Google Sheets"
              >
                <FileSpreadsheet className="w-3 h-3 text-emerald-600" />
                <span>{sheetsConnected ? 'Sheets Aktif' : 'Mode Lokal'}</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                openDatabaseModal('config');
                setMenuDrawerOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-xs font-semibold cursor-pointer transition-colors"
            >
              <Database className="w-3.5 h-3.5 text-sky-600" />
              <span>{supabaseReady ? 'Backup ke Supabase' : 'Atur Backup Supabase'}</span>
            </button>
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

  const activeRoleMeta = ALL_MENUS.find((m) => m.id === activeRole);

  // 2. Tampilan Ruang Kerja Internal (Sidebar Kiri di Laptop lg:, Bottom Tab Bar App di Android/iOS < lg)
  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#F8FAFC] flex flex-col lg:flex-row relative">
      {renderMenuDrawer()}

      {/* Mobile Top App Bar untuk Ruang Internal (< lg) */}
      <div className="lg:hidden bg-[#0F172A] text-white px-4 py-3 flex items-center justify-between border-b border-slate-800 pt-safe">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setInternalSidebarMobile(!internalSidebarMobile)}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-800 text-slate-200 flex items-center justify-center cursor-pointer shrink-0 active:scale-95 transition-transform"
            aria-label="Buka Menu Internal"
          >
            <Menu className="w-5 h-5 text-sky-400" />
          </button>
          <div className="min-w-0">
            <span className="font-bold text-sm tracking-tight block truncate">
              {activeRoleMeta?.label.replace(/^\d+\.\s*/, '') || sekolahInfo.nama_madrasah}
            </span>
            {currentUser && (
              <span className="text-[11px] text-sky-300 block truncate">
                {currentUser.nama} · {sekolahInfo.nama_madrasah}
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveRole('publik')}
          className="min-h-[40px] text-xs font-semibold px-3 rounded-xl bg-sky-600 text-white cursor-pointer shrink-0 active:scale-95 transition-transform whitespace-nowrap"
        >
          Web Publik
        </button>
      </div>

      {/* Sidebar Kiri Ruang Kerja Internal (Statis di Laptop lg:, Drawer di Android/iOS) */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-[#0F172A] text-white flex flex-col border-r border-slate-800 transition-transform duration-300 ease-in-out ${
          internalSidebarMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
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
              <p className="text-xs text-sky-400 mt-0.5">Portal Manajemen SIMM</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setInternalSidebarMobile(false)}
            className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {currentUser && (
          <div className="mx-4 mt-4 p-3 rounded-xl bg-sky-950/60 border border-sky-500/30">
            <p className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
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
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors cursor-pointer shadow-sm"
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>← Ke Website Profil</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveRole('ppdb')}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition-colors cursor-pointer border border-slate-700"
          >
            <FileCheck2 className="w-4 h-4 shrink-0 text-sky-400" />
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
                    ? 'bg-slate-800 text-white shadow-sm font-semibold border-l-4 border-sky-500'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <IconComp className={`w-4 h-4 shrink-0 ${isActive ? 'text-sky-400' : 'text-slate-400'}`} />
                <span className="truncate">{role.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-900/50 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span>DB Utama:</span>
            <button
              type="button"
              onClick={() => openDatabaseModal('sheets')}
              className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium border cursor-pointer transition-colors ${
                sheetsConnected
                  ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300 hover:bg-emerald-900'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
              title="Kelola Database Utama Google Sheets"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
              <span>{sheetsConnected ? 'Sheets Aktif' : 'Mode Lokal'}</span>
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  sheetsConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
            </button>
          </div>
          <button
            type="button"
            onClick={() => openDatabaseModal('config')}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-sky-900/50 hover:bg-sky-800/70 text-sky-200 border border-sky-500/30 text-xs font-semibold cursor-pointer transition-colors"
          >
            <Database className="w-3.5 h-3.5 text-sky-400" />
            <span>{supabaseReady ? 'Backup ke Supabase' : 'Backup Supabase'}</span>
          </button>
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
          className="fixed inset-0 bg-slate-950/60 z-40 lg:hidden"
        />
      )}

      <main className="flex-1 min-w-0 overflow-y-auto pb-24 lg:pb-0">{children}</main>

      {/* Bottom Sheet Pengalih Peran Internal untuk Android & iOS (< lg) */}
      {roleSheetOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end bg-slate-950/60 backdrop-blur-xs"
          onClick={() => setRoleSheetOpen(false)}
        >
          <div
            className="bg-white rounded-t-3xl shadow-2xl max-h-[82vh] flex flex-col pb-safe animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pt-3 pb-3 px-5 border-b border-slate-100">
              <div className="w-10 h-1.5 rounded-full bg-slate-300 mx-auto mb-3" />
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#0F2C4A]">Pilih Ruang Kerja</h3>
                  <p className="text-xs text-slate-500">Berpindah antar portal manajemen SIMM</p>
                </div>
                <button
                  type="button"
                  onClick={() => setRoleSheetOpen(false)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 cursor-pointer"
                  aria-label="Tutup"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto px-5 py-4 space-y-2">
              {ALL_MENUS.slice(3).map((role) => {
                const IconComp = role.icon;
                const isActive = activeRole === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => {
                      navigateWithAuthCheck(role.id);
                      setRoleSheetOpen(false);
                    }}
                    className={`w-full min-h-[52px] flex items-center gap-3 px-4 rounded-2xl border text-left text-xs font-semibold cursor-pointer active:scale-[0.98] transition-transform ${
                      isActive
                        ? 'bg-[#123B66] border-[#123B66] text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    <IconComp
                      className={`w-5 h-5 shrink-0 ${isActive ? 'text-[#F3C653]' : 'text-[#123B66]'}`}
                    />
                    <span className="flex-1 truncate">{role.label}</span>
                    {isActive && <CheckCircle2 className="w-4 h-4 text-[#F3C653] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom Tab Bar Internal Khusus Android & iOS (< lg) */}
      <nav
        aria-label="Navigasi Portal Mobile"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200 pb-safe shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
      >
        <div className="grid grid-cols-4 h-[62px] items-center px-1">
          <button
            type="button"
            onClick={() => setActiveRole('publik')}
            className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-slate-600 active:scale-95 cursor-pointer"
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-medium">Web Publik</span>
          </button>

          <button
            type="button"
            onClick={() => setRoleSheetOpen(true)}
            className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[#123B66] active:scale-95 cursor-pointer"
          >
            <div className="px-3 py-1 rounded-full bg-sky-100/90">
              <LayoutGrid className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold">Ruang Kerja</span>
          </button>

          <button
            type="button"
            onClick={() => openDatabaseModal('sheets')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 active:scale-95 cursor-pointer ${
              sheetsConnected ? 'text-emerald-700' : 'text-slate-600'
            }`}
          >
            <FileSpreadsheet className="w-5 h-5" />
            <span className="text-[10px] font-semibold">
              {sheetsConnected ? 'Sheets Aktif' : 'Sheets DB'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setInternalSidebarMobile(true)}
            className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-slate-600 active:scale-95 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
            <span className="text-[10px] font-medium">Menu &amp; Akun</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
