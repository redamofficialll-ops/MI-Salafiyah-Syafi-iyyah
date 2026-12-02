import React, { useEffect, useMemo, useState } from 'react';
import {
  Apple,
  Award,
  BookOpen,
  Building2,
  Calendar,
  ChevronRight,
  Database,
  Download,
  FileCheck2,
  FilePenLine,
  FileSpreadsheet,
  GraduationCap,
  Home,
  Images,
  Info,
  LayoutDashboard,
  LayoutGrid,
  Lock,
  LogIn,
  LogOut,
  Menu,
  MessageCircle,
  Palette,
  Phone,
  RotateCcw,
  Settings,
  Smartphone,
  X,
} from 'lucide-react';
import { ImageWithFallback } from './ui/ImageWithFallback';
import {
  AgendaAkademik,
  AuthSession,
  BeritaSekolah,
  FasilitasItem,
  GaleriItem,
  PpdbGelombang,
  RoleId,
  SekolahInfo,
} from '../types/simm';
import { detectMobilePlatform } from '../utils/devicePlatform';
import { formatTanggalId } from '../utils/helpers';

export type PublicNavId =
  | 'beranda'
  | 'profil'
  | 'program_mi'
  | 'karya_siswa'
  | 'berita'
  | 'agenda'
  | 'prestasi'
  | 'galeri'
  | 'fasilitas'
  | 'ppdb'
  | 'unduhan';

const SECTION_TITLES: Record<PublicNavId, string> = {
  beranda: 'Beranda Utama',
  profil: 'Profil Madrasah',
  program_mi: 'Program & Kurikulum',
  karya_siswa: 'Karya Siswa',
  berita: 'Kabar & Berita',
  agenda: 'Agenda Akademik',
  prestasi: 'Prestasi Santri',
  galeri: 'Galeri Kegiatan',
  fasilitas: 'Sarana & Fasilitas',
  ppdb: 'Info PPDB 2027/2028',
  unduhan: 'Pusat Unduhan',
};

interface QuickServiceShortcut {
  id: PublicNavId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  tint: string;
  isPpdb?: boolean;
}

const LAYANAN_CEPAT_ITEMS: QuickServiceShortcut[] = [
  {
    id: 'ppdb',
    label: 'Daftar PPDB',
    icon: FilePenLine,
    tint: 'bg-amber-50 text-amber-800 border-amber-200/80',
    isPpdb: true,
  },
  {
    id: 'profil',
    label: 'Profil MI',
    icon: Info,
    tint: 'bg-sky-50 text-[#123B66] border-sky-200/80',
  },
  {
    id: 'program_mi',
    label: 'Program',
    icon: GraduationCap,
    tint: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
  },
  {
    id: 'berita',
    label: 'Berita',
    icon: BookOpen,
    tint: 'bg-indigo-50 text-indigo-800 border-indigo-200/80',
  },
  {
    id: 'agenda',
    label: 'Agenda',
    icon: Calendar,
    tint: 'bg-cyan-50 text-cyan-800 border-cyan-200/80',
  },
  {
    id: 'prestasi',
    label: 'Prestasi',
    icon: Award,
    tint: 'bg-orange-50 text-orange-800 border-orange-200/80',
  },
  {
    id: 'fasilitas',
    label: 'Fasilitas',
    icon: Building2,
    tint: 'bg-teal-50 text-teal-800 border-teal-200/80',
  },
  {
    id: 'unduhan',
    label: 'Unduhan',
    icon: Download,
    tint: 'bg-slate-100 text-slate-800 border-slate-200',
  },
];

interface MobileAppBarProps {
  sekolahInfo: SekolahInfo;
  logoSrc: string;
  activeView: PublicNavId;
  onNavigate: (id: PublicNavId) => void;
  onOpenMenuSheet: () => void;
}

export const MobilePublicAppBar: React.FC<MobileAppBarProps> = ({
  sekolahInfo,
  logoSrc,
  activeView,
  onNavigate,
  onOpenMenuSheet,
}) => {
  return (
    <div className="lg:hidden bg-white border-b border-slate-200/80 px-4 py-2.5 flex items-center justify-between gap-3 pt-safe">
      <div className="flex items-center gap-2.5 min-w-0">
        {activeView !== 'beranda' ? (
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="min-h-[44px] min-w-[44px] -ml-1.5 rounded-xl flex items-center justify-center text-[#123B66] active:bg-slate-100 transition-colors cursor-pointer shrink-0"
            aria-label="Kembali ke Beranda"
          >
            <Home className="w-5 h-5" />
          </button>
        ) : (
          <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 p-1 flex items-center justify-center shrink-0">
            <img
              src={logoSrc}
              alt={`Logo ${sekolahInfo.nama_madrasah}`}
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
        )}

        <div className="min-w-0">
          <p className="text-sm font-bold text-[#0F2C4A] truncate leading-tight">
            {activeView === 'beranda' ? sekolahInfo.nama_madrasah : SECTION_TITLES[activeView]}
          </p>
          <p className="text-[11px] text-slate-500 truncate">
            {activeView === 'beranda'
              ? `NSM ${sekolahInfo.nsm} · Terakreditasi ${sekolahInfo.akreditasi.split('·')[0].trim()}`
              : sekolahInfo.nama_madrasah}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenMenuSheet}
        className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center text-[#123B66] active:bg-slate-200/70 active:scale-95 transition-all cursor-pointer shrink-0"
        aria-label="Buka Seluruh Menu & Masuk"
        title="Menu Aplikasi"
      >
        <Menu className="w-5 h-5" />
      </button>
    </div>
  );
};

interface MobilePublicBottomNavProps {
  activeView: PublicNavId;
  menuSheetOpen: boolean;
  onNavigate: (id: PublicNavId) => void;
  onOpenPpdbPortal: () => void;
  onOpenMenuSheet: () => void;
}

export const MobilePublicBottomNav: React.FC<MobilePublicBottomNavProps> = ({
  activeView,
  menuSheetOpen,
  onNavigate,
  onOpenPpdbPortal,
  onOpenMenuSheet,
}) => {
  const tabs: {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    active: boolean;
    onClick: () => void;
  }[] = [
    {
      id: 'beranda',
      label: 'Beranda',
      icon: Home,
      active: activeView === 'beranda' && !menuSheetOpen,
      onClick: () => onNavigate('beranda'),
    },
    {
      id: 'ppdb',
      label: 'PPDB',
      icon: FileCheck2,
      active: activeView === 'ppdb' && !menuSheetOpen,
      onClick: onOpenPpdbPortal,
    },
    {
      id: 'berita',
      label: 'Berita',
      icon: BookOpen,
      active: activeView === 'berita' && !menuSheetOpen,
      onClick: () => onNavigate('berita'),
    },
    {
      id: 'galeri',
      label: 'Galeri',
      icon: Images,
      active: activeView === 'galeri' && !menuSheetOpen,
      onClick: () => onNavigate('galeri'),
    },
    {
      id: 'menu',
      label: 'Menu',
      icon: LayoutGrid,
      active: menuSheetOpen,
      onClick: onOpenMenuSheet,
    },
  ];

  return (
    <nav
      aria-label="Navigasi Utama Mobile"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200 pb-safe shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
    >
      <div className="grid grid-cols-5 h-[62px] items-center px-1">
        {tabs.map((tab) => {
          const IconComp = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={tab.onClick}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors active:scale-95 cursor-pointer ${
                tab.active ? 'text-[#123B66]' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div
                className={`px-3 py-1 rounded-full transition-colors ${
                  tab.active ? 'bg-sky-100/90 text-[#123B66]' : ''
                }`}
              >
                <IconComp className="w-5 h-5" />
              </div>
              <span
                className={`text-[10px] tracking-tight leading-none ${
                  tab.active ? 'font-bold text-[#123B66]' : 'font-medium'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

interface MobilePublicMenuSheetProps {
  isOpen: boolean;
  onClose: () => void;
  sekolahInfo: SekolahInfo;
  logoSrc: string;
  activeView: PublicNavId;
  onNavigate: (id: PublicNavId) => void;
  onOpenPpdbPortal: () => void;
  onOpenLogin: () => void;
  onLogout: () => void;
  onOpenSheetsModal: () => void;
  onOpenSupabaseModal: () => void;
  onResetDemoData: () => void;
  onOpenWa: () => void;
  onOpenAndroidInstall: () => void;
  onOpenIosInstall: () => void;
  sheetsConnected: boolean;
  supabaseReady: boolean;
  currentUser: AuthSession | null;
  onOpenPanel: (role: RoleId) => void;
}

const ALL_SIMM_PORTALS: {
  id: RoleId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'kepala_sekolah', label: '1. Kepala Sekolah (Dashboard)', icon: LayoutDashboard },
  { id: 'tata_usaha', label: '2. Admin Update Aplikasi & TU', icon: Settings },
];

export const MobilePublicMenuSheet: React.FC<MobilePublicMenuSheetProps> = ({
  isOpen,
  onClose,
  sekolahInfo,
  logoSrc,
  activeView,
  onNavigate,
  onOpenPpdbPortal,
  onOpenLogin,
  onLogout,
  onOpenSheetsModal,
  onOpenSupabaseModal,
  onResetDemoData,
  onOpenWa,
  onOpenAndroidInstall,
  onOpenIosInstall,
  sheetsConnected,
  supabaseReady,
  currentUser,
  onOpenPanel,
}) => {
  const platform = useMemo(() => detectMobilePlatform(), []);

  if (!isOpen) return null;

  const launcherItems: {
    id: PublicNavId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'beranda', label: 'Beranda', icon: Home },
    { id: 'profil', label: 'Profil MI', icon: Info },
    { id: 'program_mi', label: 'Program MI', icon: GraduationCap },
    { id: 'karya_siswa', label: 'Karya Siswa', icon: Palette },
    { id: 'berita', label: 'Berita', icon: BookOpen },
    { id: 'agenda', label: 'Agenda', icon: Calendar },
    { id: 'prestasi', label: 'Prestasi', icon: Award },
    { id: 'galeri', label: 'Galeri', icon: Images },
    { id: 'fasilitas', label: 'Fasilitas', icon: Building2 },
    { id: 'ppdb', label: 'Info PPDB', icon: FileCheck2 },
    { id: 'unduhan', label: 'Unduhan', icon: Download },
  ];

  const handlePortalClick = (role: RoleId) => {
    onClose();
    if (currentUser) {
      onOpenPanel(role);
    } else {
      onOpenLogin();
    }
  };

  return (
    <div
      className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end bg-slate-950/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-t-3xl shadow-2xl max-h-[88vh] flex flex-col pb-safe animate-in slide-in-from-bottom duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pt-3 pb-3 px-5 border-b border-slate-100">
          <div className="w-10 h-1.5 rounded-full bg-slate-300 mx-auto mb-3" />
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 p-1 flex items-center justify-center shrink-0">
                <img
                  src={logoSrc}
                  alt={`Logo ${sekolahInfo.nama_madrasah}`}
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#0F2C4A] truncate">
                  Seluruh Menu Aplikasi
                </h3>
                <p className="text-[11px] text-slate-500 truncate">{sekolahInfo.nama_madrasah}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 active:bg-slate-100 cursor-pointer shrink-0"
              aria-label="Tutup Menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto px-5 py-4 space-y-5">
          {/* 1. Tombol Masuk / Status Akun (Dipindahkan dari Bar Atas ke Dalam Garis 3) */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Akses Akun &amp; Portal SIMM
            </p>
            {currentUser ? (
              <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-3 space-y-2.5">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#0F2C4A] truncate">{currentUser.nama}</p>
                  <p className="text-[11px] text-sky-800 truncate">{currentUser.jabatan}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenPanel(currentUser.role);
                    }}
                    className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#123B66] text-white text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-[0.98] cursor-pointer"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[#F3C653]" />
                    <span>Buka Panel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onLogout();
                      onClose();
                    }}
                    className="min-h-[44px] px-3.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 active:scale-[0.98] cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Keluar</span>
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLogin();
                }}
                className="w-full min-h-[50px] px-4 rounded-2xl bg-[#123B66] text-white font-bold text-sm flex items-center justify-between active:scale-[0.98] transition-transform cursor-pointer shadow-xs"
              >
                <span className="inline-flex items-center gap-2.5">
                  <LogIn className="w-4 h-4 text-[#F3C653]" />
                  <span>Masuk</span>
                </span>
                <span className="text-[11px] font-medium text-sky-200">Admin / Guru / Wali / CBT</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPpdbPortal();
              }}
              className="w-full min-h-[48px] px-4 rounded-2xl bg-[#EBB22E] text-[#0F2C4A] font-bold text-sm flex items-center justify-between active:scale-[0.98] transition-transform cursor-pointer"
            >
              <span className="inline-flex items-center gap-2.5">
                <FilePenLine className="w-4 h-4" />
                <span>Formulir Daftar PPDB Online</span>
              </span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* 2. Seluruh Halaman Website Madrasah */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Menu Website Madrasah (11 Halaman)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {launcherItems.map((item) => {
                const IconComp = item.icon;
                const isSelected = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate(item.id);
                      onClose();
                    }}
                    className={`min-h-[72px] p-2 rounded-2xl border flex flex-col items-center justify-center gap-1.5 text-center transition-all active:scale-95 cursor-pointer ${
                      isSelected
                        ? 'bg-[#123B66] border-[#123B66] text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    <IconComp
                      className={`w-5 h-5 ${isSelected ? 'text-[#F3C653]' : 'text-[#123B66]'}`}
                    />
                    <span className="text-[11px] font-semibold leading-tight">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Seluruh Ruang Kerja / Portal Peran SIMM */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Ruang Kerja &amp; Portal Peran
            </p>
            <div className="space-y-1.5">
              {ALL_SIMM_PORTALS.map((portal) => {
                const IconComp = portal.icon;
                return (
                  <button
                    key={portal.id}
                    type="button"
                    onClick={() => handlePortalClick(portal.id)}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 text-xs font-semibold flex items-center justify-between gap-2 active:bg-slate-100 cursor-pointer text-left"
                  >
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      <IconComp className="w-4 h-4 text-[#123B66] shrink-0" />
                      <span className="truncate">{portal.label}</span>
                    </span>
                    {!currentUser ? (
                      <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Pengaturan Database, Bantuan & Pasang App */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Database &amp; Bantuan
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSheetsModal();
                }}
                className="min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 active:bg-slate-50 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <span>{sheetsConnected ? 'Sheets Aktif' : 'Atur Sheets'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSupabaseModal();
                }}
                className="min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 active:bg-slate-50 cursor-pointer"
              >
                <Database className="w-4 h-4 text-sky-600" />
                <span>{supabaseReady ? 'Backup Supabase' : 'Atur Supabase'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenWa();
                }}
                className="min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 active:bg-slate-50 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>Chat Panitia</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (platform === 'ios') {
                    onOpenIosInstall();
                  } else {
                    onOpenAndroidInstall();
                  }
                }}
                className="min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 active:bg-slate-50 cursor-pointer"
              >
                {platform === 'ios' ? (
                  <Apple className="w-4 h-4 text-[#0F2C4A]" />
                ) : (
                  <Smartphone className="w-4 h-4 text-[#123B66]" />
                )}
                <span>{platform === 'ios' ? 'Pasang iOS' : 'Pasang Android'}</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                onResetDemoData();
                onClose();
              }}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 text-xs font-semibold inline-flex items-center justify-center gap-1.5 active:bg-slate-100 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Atur Ulang Data Demo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface MobilePublicHomeFeedProps {
  sekolahInfo: SekolahInfo;
  beritaList: BeritaSekolah[];
  agendaList: AgendaAkademik[];
  galeriList: GaleriItem[];
  fasilitasList: FasilitasItem[];
  ppdbGelombang: PpdbGelombang[];
  totalPendaftar: number;
  onNavigate: (id: PublicNavId) => void;
  onOpenPpdbPortal: () => void;
  onOpenLogin: () => void;
  onSelectBerita: (item: BeritaSekolah) => void;
  onOpenWa: () => void;
  onOpenAndroidInstall: () => void;
  onOpenIosInstall: () => void;
}

export const MobilePublicHomeFeed: React.FC<MobilePublicHomeFeedProps> = ({
  sekolahInfo,
  beritaList,
  agendaList,
  galeriList,
  ppdbGelombang,
  totalPendaftar,
  onNavigate,
  onOpenPpdbPortal,
  onOpenLogin,
  onSelectBerita,
  onOpenWa,
  onOpenAndroidInstall,
  onOpenIosInstall,
}) => {
  const platform = useMemo(() => detectMobilePlatform(), []);
  const [storyIdx, setStoryIdx] = useState(0);
  const [layananCepatOpen, setLayananCepatOpen] = useState(false);

  const stories = useMemo(() => {
    const base = [
      {
        id: 'main',
        image: sekolahInfo.hero_image,
        kicker: 'Kampus Madrasah',
        title: sekolahInfo.nama_madrasah,
      },
      ...galeriList.slice(0, 4).map((g) => ({
        id: g.id,
        image: g.gambar,
        kicker: g.kategori,
        title: g.judul,
      })),
    ];
    return base;
  }, [sekolahInfo.hero_image, sekolahInfo.nama_madrasah, galeriList]);

  const activeStory = stories[storyIdx % stories.length] ?? stories[0];

  useEffect(() => {
    if (stories.length <= 1) return;
    const timer = window.setInterval(() => {
      setStoryIdx((prev) => (prev + 1) % stories.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [stories.length]);

  const topBerita = beritaList.slice(0, 4);
  const topAgenda = agendaList.slice(0, 3);

  return (
    <div className="lg:hidden bg-[#F4F7FA] pb-24 space-y-4 px-4 pt-3">
      {/* 1. Kartu Digital Madrasah Mobile-First */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0B2038] via-[#123B66] to-[#174D80] text-white p-5 shadow-md">
        <p className="text-[11px] font-medium text-sky-200">
          {platform === 'ios'
            ? 'Aplikasi Mobile iOS · Portal Resmi'
            : platform === 'android'
              ? 'Aplikasi Mobile Android · Portal Resmi'
              : 'Aplikasi Mobile · Portal Resmi'}
        </p>
        <h1 className="font-serif text-2xl font-bold leading-tight mt-1 [text-wrap:balance]">
          {sekolahInfo.hero_headline || 'Berilmu, Berakhlak, Berprestasi'}
        </h1>
        <p className="text-xs text-sky-100/85 mt-1.5 leading-relaxed line-clamp-2">
          {sekolahInfo.hero_subheadline ||
            `${sekolahInfo.nama_madrasah} memadukan tahfidz Al-Qur'an, literasi sains, dan pembiasaan ibadah harian.`}
        </p>

        {/* Ringkasan Angka Tabular */}
        <div className="grid grid-cols-3 gap-2 py-3 my-3.5 border-y border-white/15 text-center">
          <div>
            <p className="text-base font-bold tabular-nums leading-none">15+</p>
            <p className="text-[10px] text-sky-200 mt-1">Ustadz/ah</p>
          </div>
          <div className="border-x border-white/15">
            <p className="text-base font-bold tabular-nums leading-none">{totalPendaftar}</p>
            <p className="text-[10px] text-sky-200 mt-1">Pendaftar PPDB</p>
          </div>
          <div>
            <p className="text-base font-bold tabular-nums leading-none">Juz 30</p>
            <p className="text-[10px] text-sky-200 mt-1">Target Tahfidz</p>
          </div>
        </div>

        {/* 2 Tombol Aksi Utama Thumb-Friendly */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOpenPpdbPortal}
            className="min-h-[46px] rounded-2xl bg-[#EBB22E] text-[#0F2C4A] font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform cursor-pointer"
          >
            <FilePenLine className="w-4 h-4" />
            <span>Daftar PPDB</span>
          </button>
          <button
            type="button"
            onClick={onOpenLogin}
            className="min-h-[46px] rounded-2xl bg-white/15 border border-white/20 text-white font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform cursor-pointer"
          >
            <GraduationCap className="w-4 h-4 text-[#F3C653]" />
            <span>Portal &amp; CBT</span>
          </button>
        </div>
      </section>

      {/* 2. Menu Peluncur Cepat 4x2 dengan Tombol Garis 3 */}
      <section className="bg-white rounded-3xl border border-slate-200/80 p-4">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setLayananCepatOpen((prev) => !prev)}
            className="flex-1 text-left py-1 cursor-pointer"
            aria-expanded={layananCepatOpen}
          >
            <h2 className="text-sm font-bold text-[#0F2C4A]">Layanan Cepat</h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {layananCepatOpen
                ? 'Ketuk ikon layanan atau garis 3 untuk menutup'
                : 'Ketuk tombol garis 3 untuk menampilkan layanan'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setLayananCepatOpen((prev) => !prev)}
            aria-expanded={layananCepatOpen}
            aria-label={layananCepatOpen ? 'Tutup Layanan Cepat' : 'Tampilkan Layanan Cepat'}
            className={`min-h-[44px] min-w-[44px] rounded-2xl border flex items-center justify-center transition-all active:scale-95 cursor-pointer shrink-0 ${
              layananCepatOpen
                ? 'bg-slate-100 border-slate-200 text-[#0F2C4A]'
                : 'bg-[#123B66] border-[#123B66] text-white shadow-xs'
            }`}
          >
            {layananCepatOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {layananCepatOpen && (
          <div className="grid grid-cols-4 gap-2 pt-3 mt-3 border-t border-slate-100 animate-in fade-in duration-150">
            {LAYANAN_CEPAT_ITEMS.map((item) => {
              const IconComp = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.isPpdb ? onOpenPpdbPortal : () => onNavigate(item.id)}
                  className="min-h-[72px] flex flex-col items-center justify-center gap-1.5 rounded-2xl p-1.5 active:scale-95 transition-transform cursor-pointer"
                >
                  <div
                    className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${item.tint}`}
                  >
                    <IconComp className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-700 leading-tight text-center">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Sorotan Kampus (Ketuk untuk Ganti Slide) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-bold text-[#0F2C4A]">Suasana Belajar Santri</h2>
          <button
            type="button"
            onClick={() => onNavigate('galeri')}
            className="min-h-[36px] text-xs font-semibold text-[#1F6FA8] inline-flex items-center gap-0.5 cursor-pointer"
          >
            <span>Galeri</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setStoryIdx((prev) => (prev + 1) % stories.length)}
          className="relative w-full aspect-[16/9] rounded-xl overflow-hidden bg-[#0D2A47] border border-slate-200 block text-left active:scale-[0.99] transition-transform cursor-pointer"
        >
          <ImageWithFallback
            src={activeStory.image}
            alt={activeStory.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-4 text-white flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#F3C653]">{activeStory.kicker}</p>
              <p className="text-sm font-bold leading-snug truncate">{activeStory.title}</p>
            </div>
            <span className="text-[11px] text-white/80 tabular-nums shrink-0">
              {(storyIdx % stories.length) + 1}/{stories.length}
            </span>
          </div>
        </button>
      </section>

      {/* 4. Carousel Horizontal Snap: Gelombang PPDB */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-bold text-[#0F2C4A]">Gelombang PPDB 2027/2028</h2>
          <button
            type="button"
            onClick={() => onNavigate('ppdb')}
            className="min-h-[36px] text-xs font-semibold text-[#1F6FA8] inline-flex items-center gap-0.5 cursor-pointer"
          >
            <span>Detail</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-3 overflow-x-auto scrollbar-none snap-x snap-mandatory -mx-4 px-4 pb-1">
          {ppdbGelombang.map((gel) => (
            <div
              key={gel.id}
              className="w-[78vw] max-w-[300px] shrink-0 snap-center bg-white rounded-3xl border border-slate-200 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/9] bg-slate-100 overflow-hidden">
                  <ImageWithFallback
                    src={
                      gel.gambar ||
                      '/src/assets/images/mi_ppdb_poster_1796119500473.jpg'
                    }
                    alt={gel.nama}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                    <span className="font-semibold text-[#123B66]">{gel.status}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">Kuota {gel.kuota_total}</span>
                  </div>
                  <h3 className="text-sm font-bold text-[#0F2C4A] leading-snug">{gel.nama}</h3>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {formatTanggalId(gel.tanggal_buka)} – {formatTanggalId(gel.tanggal_tutup)}
                  </p>
                </div>
              </div>
              <div className="px-4 pb-4">
                <button
                  type="button"
                  onClick={onOpenPpdbPortal}
                  className="w-full min-h-[44px] rounded-2xl bg-[#123B66] text-white text-xs font-semibold active:scale-[0.98] transition-transform cursor-pointer"
                >
                  Daftar {gel.kode} Sekarang
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Feed Kabar Madrasah (Tap List Rows Native Mobile) */}
      <section className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden">
        <div className="px-4 pt-4 pb-2 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0F2C4A]">Kabar Madrasah Terkini</h2>
          <button
            type="button"
            onClick={() => onNavigate('berita')}
            className="min-h-[36px] text-xs font-semibold text-[#1F6FA8] inline-flex items-center gap-0.5 cursor-pointer"
          >
            <span>Semua</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {topBerita.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectBerita(item)}
              className="w-full px-4 py-3.5 min-h-[76px] flex items-center gap-3 text-left active:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 shrink-0">
                <ImageWithFallback
                  src={item.gambar_url}
                  alt={item.judul}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] text-slate-500 truncate">
                  <span className="font-semibold text-[#1F6FA8]">{item.kategori}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="tabular-nums">{formatTanggalId(item.tanggal)}</span>
                </p>
                <h3 className="text-[13px] font-bold text-[#0F2C4A] leading-snug line-clamp-2 mt-0.5">
                  {item.judul}
                </h3>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          ))}
        </div>
      </section>

      {/* 6. Agenda Terdekat (Tap List Rows) */}
      <section className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden">
        <div className="px-4 pt-4 pb-2 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0F2C4A]">Agenda Akademik</h2>
          <button
            type="button"
            onClick={() => onNavigate('agenda')}
            className="min-h-[36px] text-xs font-semibold text-[#1F6FA8] inline-flex items-center gap-0.5 cursor-pointer"
          >
            <span>Kalender</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="divide-y divide-slate-100">
          {topAgenda.map((ag) => (
            <button
              key={ag.id}
              type="button"
              onClick={() => onNavigate('agenda')}
              className="w-full px-4 py-3.5 min-h-[64px] flex items-center gap-3 text-left active:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="w-11 h-11 rounded-2xl bg-sky-50 text-[#123B66] flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-bold text-[#0F2C4A] truncate">{ag.judul}</p>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">
                  <span className="tabular-nums">{formatTanggalId(ag.tanggal)}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{ag.lokasi}</span>
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          ))}
        </div>
      </section>

      {/* 7. Aksi Bantuan & Pasang di HP (Tailored Android / iOS) */}
      <section className="bg-white rounded-3xl border border-slate-200/80 p-4 space-y-3">
        <div>
          <h2 className="text-sm font-bold text-[#0F2C4A]">Hubungi &amp; Pasang di HP</h2>
          <p className="text-xs text-slate-500 mt-0.5">{sekolahInfo.alamat}</p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenWa}
            className="min-h-[44px] px-3 rounded-2xl bg-[#123B66] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 active:scale-[0.98] cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 text-[#F3C653]" />
            <span>Chat Panitia</span>
          </button>
          <a
            href={`tel:${sekolahInfo.telepon.replace(/[^0-9+]/g, '')}`}
            className="min-h-[44px] px-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 active:scale-[0.98]"
          >
            <Phone className="w-4 h-4 text-[#123B66]" />
            <span>Telepon TU</span>
          </a>
        </div>

        <button
          type="button"
          onClick={platform === 'ios' ? onOpenIosInstall : onOpenAndroidInstall}
          className="w-full min-h-[44px] px-4 rounded-2xl border border-slate-200 bg-slate-50 text-[#0F2C4A] text-xs font-semibold flex items-center justify-between active:bg-slate-100 cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            {platform === 'ios' ? (
              <Apple className="w-4 h-4 text-[#0F2C4A]" />
            ) : (
              <Smartphone className="w-4 h-4 text-[#123B66]" />
            )}
            <span>
              {platform === 'ios'
                ? 'Pasang ke Layar Utama iPhone / iPad'
                : 'Pasang Aplikasi Android ke Layar Utama'}
            </span>
          </span>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </button>

        <p className="text-[11px] text-slate-400 text-center pt-1">
          {sekolahInfo.nama_madrasah} · NSM {sekolahInfo.nsm}
        </p>
      </section>
    </div>
  );
};
