import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  FileCheck2,
  HelpCircle,
  Home,
  Image as ImageIcon,
  KeyRound,
  Landmark,
  LayoutDashboard,
  LayoutGrid,
  Lock,
  LogOut,
  Menu,
  Newspaper,
  Palette,
  RotateCcw,
  Settings,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { ImageWithFallback } from './ui/ImageWithFallback';
import { useSimm } from '../context/SimmContext';
import { AdminMenuKey, RoleId } from '../types/simm';

const ALL_MENUS: { id: RoleId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'publik', label: 'Website Resmi Sekolah', icon: Home },
  { id: 'spmb', label: 'Portal SPMB Online 2027/2028', icon: FileCheck2 },
  { id: 'login', label: 'Login Admin & Update Aplikasi', icon: Lock },
  { id: 'tata_usaha', label: 'Admin Update Konten Web & SPMB', icon: Settings },
];

const ADMIN_CMS_MENUS: {
  id: AdminMenuKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeKey?: 'guru' | 'berita' | 'agenda' | 'prestasi' | 'galeri' | 'fasilitas' | 'karya' | 'program' | 'faq' | 'spmb' | 'unduhan' | 'akun';
}[] = [
  { id: 'profil', label: 'Profil & Identitas Sekolah', icon: Landmark },
  { id: 'guru', label: 'Dewan Guru & Tendik', icon: Users, badgeKey: 'guru' },
  { id: 'berita', label: 'Berita & Pengumuman', icon: Newspaper, badgeKey: 'berita' },
  { id: 'agenda', label: 'Agenda Akademik', icon: Calendar, badgeKey: 'agenda' },
  { id: 'prestasi', label: 'Prestasi Siswa & Guru', icon: Award, badgeKey: 'prestasi' },
  { id: 'galeri', label: 'Galeri Foto Kegiatan', icon: ImageIcon, badgeKey: 'galeri' },
  { id: 'fasilitas', label: 'Sarana & Fasilitas', icon: Building2, badgeKey: 'fasilitas' },
  { id: 'karya', label: 'Karya Kreatif Siswa', icon: Palette, badgeKey: 'karya' },
  { id: 'program', label: 'Program Unggulan', icon: BookOpen, badgeKey: 'program' },
  { id: 'faq', label: 'Tanya Jawab (FAQ)', icon: HelpCircle, badgeKey: 'faq' },
  { id: 'spmb', label: 'Gelombang & Banner SPMB', icon: FileCheck2, badgeKey: 'spmb' },
  { id: 'unduhan', label: 'Informasi lainnya', icon: Download, badgeKey: 'unduhan' },
  { id: 'akun', label: 'Akun Admin & Password', icon: KeyRound, badgeKey: 'akun' },
];

const ADMIN_SERVICES_MENUS: {
  id: AdminMenuKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeKey?: 'verif_ppdb' | 'kas';
}[] = [
  { id: 'verif_ppdb', label: 'Verifikasi Pendaftar SPMB', icon: FileCheck2, badgeKey: 'verif_ppdb' },
  { id: 'kas', label: 'Kas & Keuangan Sekolah', icon: Wallet, badgeKey: 'kas' },
];

const PUBLIC_ROLES: RoleId[] = ['publik', 'spmb', 'login'];

const ROLE_TITLES: Partial<Record<RoleId, string>> = {
  publik: 'Website Resmi Sekolah',
  login: 'Login Admin & Update Aplikasi',
  spmb: 'Portal SPMB Online 2027/2028',
  tata_usaha: 'Admin Update Konten Web & SPMB',
};

export const SidebarNavigation: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activeRole,
    setActiveRole,
    adminMenu,
    setAdminMenu,
    currentUser,
    logoutAccount,
    showToast,
    resetDemoData,
    sekolahInfo,
    menuDrawerOpen,
    setMenuDrawerOpen,
    isDesktop,
    berita,
    agenda,
    prestasiList,
    galeriList,
    fasilitasList,
    karyaList,
    pilarProgramList,
    faqList,
    ppdbGelombang,
    dokumenList,
    profiles,
    accounts,
    ppdbPendaftar,
    kas,
  } = useSimm();

  const [internalSidebarMobile, setInternalSidebarMobile] = useState(false);
  const [roleSheetOpen, setRoleSheetOpen] = useState(false);
  const isPublicView = PUBLIC_ROLES.includes(activeRole) || !currentUser;
  const logoSrc =
    sekolahInfo.logo_url || '/assets/aistudio/Dokumen_dari_Gilang_langgi07__ce34cc8e';

  const getBadgeCount = (badgeKey?: string) => {
    switch (badgeKey) {
      case 'guru':
        return profiles.length;
      case 'berita':
        return berita.length;
      case 'agenda':
        return agenda.length;
      case 'prestasi':
        return prestasiList.length;
      case 'galeri':
        return galeriList.length;
      case 'fasilitas':
        return fasilitasList.length;
      case 'karya':
        return karyaList.length;
      case 'program':
        return pilarProgramList.length;
      case 'faq':
        return faqList.length;
      case 'spmb':
        return ppdbGelombang.length;
      case 'unduhan':
        return dokumenList.length;
      case 'akun':
        return accounts.length;
      case 'verif_ppdb':
        return ppdbPendaftar.filter((p) => p.status_seleksi === 'Menunggu Verifikasi').length;
      case 'kas':
        return kas.length;
      default:
        return undefined;
    }
  };

  const allAdminMenus = [...ADMIN_CMS_MENUS, ...ADMIN_SERVICES_MENUS];
  const currentAdminMenuMeta = allAdminMenus.find((m) => m.id === adminMenu);
  const activeRoleTitle =
    activeRole === 'tata_usaha'
      ? (currentAdminMenuMeta ? currentAdminMenuMeta.label : 'Admin Update & SPMB')
      : (ROLE_TITLES[activeRole] || sekolahInfo.nama_madrasah);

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
                <ImageWithFallback
                  src={logoSrc}
                  alt={`Logo ${sekolahInfo.nama_madrasah}`}
                  compact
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

  const renderAdminMenuButtons = (onSelect?: () => void) => (
    <div className="space-y-4">
      {/* Kelompok 1: Update Konten Website (CMS) */}
      <div>
        <div className="flex items-center justify-between px-2.5 mb-1.5">
          <span className="text-[10px] font-bold tracking-wider text-sky-400 uppercase">
            Update Website (CMS)
          </span>
          <span className="text-[9px] font-mono text-slate-400 font-semibold bg-slate-800/80 px-1.5 py-0.5 rounded">
            {ADMIN_CMS_MENUS.length} Menu
          </span>
        </div>
        <div className="space-y-1">
          {ADMIN_CMS_MENUS.map((item) => {
            const IconComp = item.icon;
            const isActive = activeRole === 'tata_usaha' && adminMenu === item.id;
            const count = getBadgeCount(item.badgeKey);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (activeRole !== 'tata_usaha') setActiveRole('tata_usaha');
                  setAdminMenu(item.id);
                  if (onSelect) onSelect();
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all cursor-pointer text-left ${
                  isActive
                    ? 'bg-sky-600 text-white font-bold shadow-xs border-l-4 border-sky-300 pl-2'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white font-medium'
                }`}
              >
                <IconComp className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-sky-400'}`} />
                <span className="flex-1 truncate">{item.label}</span>
                {typeof count === 'number' && count > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] tabular-nums font-mono font-bold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Kelompok 2: Layanan & Administrasi */}
      <div>
        <div className="flex items-center justify-between px-2.5 mb-1.5">
          <span className="text-[10px] font-bold tracking-wider text-amber-400 uppercase">
            Layanan &amp; Administrasi
          </span>
          <span className="text-[10px] font-mono text-slate-400 font-semibold bg-slate-800/80 px-1.5 py-0.5 rounded">
            3 Menu
          </span>
        </div>
        <div className="space-y-1">
          {ADMIN_SERVICES_MENUS.map((item) => {
            const IconComp = item.icon;
            const isActive = activeRole === 'tata_usaha' && adminMenu === item.id;
            const count = getBadgeCount(item.badgeKey);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (activeRole !== 'tata_usaha') setActiveRole('tata_usaha');
                  setAdminMenu(item.id);
                  if (onSelect) onSelect();
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all cursor-pointer text-left ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-xs border-l-4 border-amber-200 pl-2'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white font-medium'
                }`}
              >
                <IconComp className={`w-4 h-4 shrink-0 ${isActive ? 'text-slate-950' : 'text-amber-400'}`} />
                <span className="flex-1 truncate">{item.label}</span>
                {typeof count === 'number' && count > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] tabular-nums font-mono font-bold ${
                      isActive ? 'bg-black/20 text-slate-950' : 'bg-slate-800 text-amber-300'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  // 1. Tampilan Khusus Publik & Portal SPMB (HANYA Navbar Putih Gambar 2, TANPA Header Hitam di Atasnya)
  if (isPublicView) {
    return (
      <div className="min-h-screen w-full overflow-x-clip bg-[#F8FAFC] text-[#0F172A] flex flex-col relative">
        {renderMenuDrawer()}
        <main className="flex-1 min-w-0 w-full">{children}</main>
      </div>
    );
  }

  // 2. Tampilan Ruang Kerja Internal (Sidebar Kiri di Laptop lg:, Bottom Tab Bar App di Android/iOS < lg)
  return (
    <div className={`min-h-screen w-full overflow-x-clip bg-[#F8FAFC] flex flex-col ${isDesktop ? 'lg:flex-row' : ''} relative`}>
      {renderMenuDrawer()}

      {/* Mobile Top App Bar untuk Ruang Internal (!isDesktop) */}
      {!isDesktop && (
        <div className="bg-[#0F172A] text-white px-4 py-3 flex items-center justify-between border-b border-slate-800 pt-safe">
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
                {activeRoleTitle}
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
      )}

      {/* Sidebar Kiri Ruang Kerja Internal */}
      <aside
        className={`${
          isDesktop
            ? 'static w-72 shrink-0 min-h-screen'
            : `fixed inset-y-0 left-0 z-50 w-72 transition-transform duration-300 ease-in-out ${
                internalSidebarMobile ? 'translate-x-0' : '-translate-x-full'
              }`
        } bg-[#0F172A] text-white flex flex-col border-r border-slate-800`}
      >
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white p-1 flex items-center justify-center shrink-0 shadow">
              <ImageWithFallback
                src={logoSrc}
                alt={`Logo ${sekolahInfo.nama_madrasah}`}
                compact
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
          {!isDesktop && (
            <button
              type="button"
              onClick={() => setInternalSidebarMobile(false)}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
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
            onClick={() => setActiveRole('spmb')}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition-colors cursor-pointer border border-slate-700"
          >
            <FileCheck2 className="w-4 h-4 shrink-0 text-sky-400" />
            <span>Ke Portal SPMB Online</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-4">
          {renderAdminMenuButtons(() => setInternalSidebarMobile(false))}
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-900/50 space-y-2.5">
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

      {internalSidebarMobile && !isDesktop && (
        <div
          onClick={() => setInternalSidebarMobile(false)}
          className="fixed inset-0 bg-slate-950/60 z-40"
        />
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Desktop Khusus Dashboard Internal */}
        {isDesktop && (
          <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between gap-4 sticky top-0 z-20 shadow-2xs">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400">Portal Admin</span>
              <span className="text-slate-300">/</span>
              <span className="text-slate-500 font-medium">
                {ADMIN_CMS_MENUS.some((m) => m.id === adminMenu)
                  ? 'Update Website'
                  : 'Layanan & Data'}
              </span>
              <span className="text-slate-300">/</span>
              <span className="font-bold text-[#0F2C4A]">
                {activeRoleTitle}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveRole('publik')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer transition-colors"
              >
                <Home className="w-3.5 h-3.5 text-sky-600" />
                <span>Lihat Website</span>
              </button>
              {currentUser && (
                <div className="flex items-center gap-2 pl-2 border-l border-slate-200 text-xs">
                  <div className="w-7 h-7 rounded-full bg-sky-100 text-sky-800 font-bold flex items-center justify-center text-xs">
                    {currentUser.nama.charAt(0)}
                  </div>
                  <span className="font-semibold text-slate-700">{currentUser.nama}</span>
                </div>
              )}
            </div>
          </header>
        )}
        <main className={`flex-1 min-w-0 overflow-y-auto ${isDesktop ? 'p-0 pb-12' : 'pb-24'}`}>
          {children}
        </main>
      </div>

      {/* Bottom Sheet Pengalih Peran Internal untuk Android & iOS */}
      {roleSheetOpen && !isDesktop && (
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

            <div className="overflow-y-auto px-5 py-4 space-y-4">
              {renderAdminMenuButtons(() => setRoleSheetOpen(false))}
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom Tab Bar Internal Khusus Android & iOS (< lg) */}
      <nav
        aria-label="Navigasi Portal Mobile"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200 pb-safe shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
      >
        <div className="grid grid-cols-3 h-[62px] items-center px-1">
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
