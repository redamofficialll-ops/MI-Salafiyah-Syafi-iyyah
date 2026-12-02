import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, Variants } from 'motion/react';
import {
  Apple,
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  ExternalLink,
  FileCheck2,
  FileDown,
  FilePenLine,
  FileText,
  FlaskConical,
  GraduationCap,
  HeartHandshake,
  HelpCircle,
  Home,
  Images,
  Info,
  Landmark,
  Languages,
  LayoutDashboard,
  Lock,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Palette,
  Pause,
  Phone,
  Play,
  Search,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Users,
  X,
} from 'lucide-react';
import { ImageWithFallback } from '../components/ui/ImageWithFallback';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useSimm } from '../context/SimmContext';
import { BeritaSekolah } from '../types/simm';
import { formatTanggalId } from '../utils/helpers';
import { LoginPortal } from './LoginPortal';

export const PublicWebsitePortal: React.FC = () => {
  const {
    sekolahInfo,
    berita,
    agenda,
    ppdbGelombang,
    ppdbPendaftar,
    profiles,
    karyaList,
    prestasiList,
    galeriList,
    fasilitasList,
    dokumenList,
    pilarProgramList,
    incrementDokumenDownload,
    currentUser,
    logoutAccount,
    setActiveRole,
  } = useSimm();

  const logoSrc =
    sekolahInfo.logo_url || '/assets/aistudio/Dokumen_dari_Gilang_langgi07__ce34cc8e';

  // Active view: 'beranda', 'profil', 'program_mi', 'karya_siswa', 'berita', 'agenda', 'prestasi', 'galeri', 'fasilitas', 'ppdb', or 'unduhan'
  const [activeView, setActiveView] = useState<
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
    | 'unduhan'
  >('beranda');
  type ProfilTabId = 'profil_sejarah' | 'visi_misi' | 'program_mi' | 'dewan_guru' | 'fasilitas' | 'kontak';
  const [profilTab, setProfilTab] = useState<ProfilTabId>('profil_sejarah');
  type ProgramTabId = 'pilar' | 'tahfidz' | 'jenjang' | 'ekskul' | 'jadwal';
  const [programTab, setProgramTab] = useState<ProgramTabId>('pilar');
  const [copiedProfileLink, setCopiedProfileLink] = useState(false);

  type NavMenuId =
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

  const [activeMenu, setActiveMenu] = useState<NavMenuId>('beranda');

  const GALERI_LENGKAP_MI = galeriList;
  const GALERI_MI = galeriList.slice(0, 4);

  // Top Galeri Showcase State
  const [topGalleryIdx, setTopGalleryIdx] = useState(0);
  const [topGalleryDir, setTopGalleryDir] = useState<1 | -1>(1);
  const [isTopPaused, setIsTopPaused] = useState(false);
  const [isTopHovered, setIsTopHovered] = useState(false);

  const safeTopIdx = GALERI_LENGKAP_MI.length > 0 ? topGalleryIdx % GALERI_LENGKAP_MI.length : 0;
  const currentTopFoto = GALERI_LENGKAP_MI[safeTopIdx] ?? GALERI_LENGKAP_MI[0];

  const nextTopSlide = () => {
    if (GALERI_LENGKAP_MI.length <= 1) return;
    setTopGalleryDir(1);
    setTopGalleryIdx((prev) => (prev + 1) % GALERI_LENGKAP_MI.length);
  };

  const prevTopSlide = () => {
    if (GALERI_LENGKAP_MI.length <= 1) return;
    setTopGalleryDir(-1);
    setTopGalleryIdx((prev) => (prev - 1 + GALERI_LENGKAP_MI.length) % GALERI_LENGKAP_MI.length);
  };

  useEffect(() => {
    if (
      activeView !== 'galeri' ||
      isTopPaused ||
      isTopHovered ||
      GALERI_LENGKAP_MI.length <= 1
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setTopGalleryDir(1);
      setTopGalleryIdx((prev) => (prev + 1) % GALERI_LENGKAP_MI.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [activeView, isTopPaused, isTopHovered, GALERI_LENGKAP_MI.length]);

  const NAV_ITEMS: { id: NavMenuId; label: string }[] = [
    { id: 'beranda', label: 'Beranda' },
    { id: 'profil', label: 'Profil' },
    { id: 'program_mi', label: 'Program MI' },
    { id: 'karya_siswa', label: 'Karya Siswa' },
    { id: 'berita', label: 'Berita' },
    { id: 'agenda', label: 'Agenda' },
    { id: 'prestasi', label: 'Prestasi' },
    { id: 'galeri', label: 'Galeri' },
    { id: 'fasilitas', label: 'Fasilitas' },
    { id: 'ppdb', label: 'PPDB' },
    { id: 'unduhan', label: 'Unduhan' },
  ];

  const handleNavClick = (id: NavMenuId, event?: React.MouseEvent<HTMLButtonElement>) => {
    setActiveMenu(id);
    event?.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });

    if (id === 'unduhan') {
      setActiveView('unduhan');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (id === 'profil') {
      setActiveView('profil');
      setProfilTab('profil_sejarah');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (id === 'program_mi') {
      setActiveView('program_mi');
      setProgramTab('pilar');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (id === 'karya_siswa') {
      setActiveView('karya_siswa');
      setKategoriKarya('Semua');
      setSearchKarya('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (id === 'berita') {
      setActiveView('berita');
      setKategoriBerita('Semua');
      setSearchBerita('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (id === 'agenda') {
      setActiveView('agenda');
      setKategoriAgenda('Semua');
      setSearchAgenda('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (id === 'prestasi') {
      setActiveView('prestasi');
      setKategoriPrestasi('Semua');
      setSearchPrestasi('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (id === 'galeri') {
      setActiveView('galeri');
      setKategoriGaleri('Semua');
      setSearchGaleri('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (id === 'fasilitas') {
      setActiveView('fasilitas');
      setKategoriFasilitas('Semua');
      setSearchFasilitas('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (id === 'ppdb') {
      setActiveView('ppdb');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setActiveView('beranda');
    if (id === 'beranda') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Category filter & search on download page
  const [kategoriUnduhan, setKategoriUnduhan] = useState<
    'Semua Kategori' | 'Aplikasi' | 'Kurikulum' | 'Tata Tertib' | 'Formulir' | 'Brosur' | 'Kalender Akademik'
  >('Semua Kategori');
  const [searchUnduhan, setSearchUnduhan] = useState<string>('');
  const [downloadedDocName, setDownloadedDocName] = useState<string | null>(null);

  // Berita, Agenda, Prestasi, Galeri, and Fasilitas filters & search
  const [kategoriBerita, setKategoriBerita] = useState<string>('Semua');
  const [searchBerita, setSearchBerita] = useState<string>('');
  const [selectedBerita, setSelectedBerita] = useState<BeritaSekolah | null>(null);
  const [kategoriAgenda, setKategoriAgenda] = useState<'Semua' | 'Akademik' | 'Keagamaan' | 'PPDB & Kesiswaan'>('Semua');
  const [searchAgenda, setSearchAgenda] = useState<string>('');
  const [kategoriPrestasi, setKategoriPrestasi] = useState<
    'Semua' | 'KSM & Sains' | 'Tahfidz & MTQ' | 'PORSENI & Seni' | 'Kelembagaan'
  >('Semua');
  const [searchPrestasi, setSearchPrestasi] = useState<string>('');
  const [kategoriGaleri, setKategoriGaleri] = useState<
    'Semua' | 'Tahfidz & Ibadah' | 'Ekstrakurikuler' | 'Olimpiade & Sains' | 'Sarana Belajar'
  >('Semua');
  const [searchGaleri, setSearchGaleri] = useState<string>('');
  const [kategoriFasilitas, setKategoriFasilitas] = useState<
    'Semua' | 'Ruang Belajar' | 'Ibadah & Karakter' | 'Literasi & Sains' | 'Penunjang & Olahraga'
  >('Semua');
  const [searchFasilitas, setSearchFasilitas] = useState<string>('');

  // Modals for interactive experience
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showApkModal, setShowApkModal] = useState(false);
  const [showIosModal, setShowIosModal] = useState(false);
  const [showWaModal, setShowWaModal] = useState(false);
  const [showSambutanModal, setShowSambutanModal] = useState(false);
  const [ppdbPosterIdx, setPpdbPosterIdx] = useState(0);
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [heroSlideDirection, setHeroSlideDirection] = useState<1 | -1>(1);
  const [isHeroHovered, setIsHeroHovered] = useState(false);
  const [isHeroPaused, setIsHeroPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const heroSlides = useMemo(() => {
    const primarySlide = {
      id: 'hero-primary',
      image: sekolahInfo.hero_image,
      kicker: 'Ekosistem Belajar Kelas 1 – 6',
      caption: `Lingkungan belajar ${sekolahInfo.nama_madrasah} yang asri, aman, dan ramah anak`,
    };

    const extraPool = [
      ...galeriList.map((g) => ({
        id: `hero-gal-${g.id}`,
        image: g.gambar,
        kicker: g.kegiatan,
        caption: g.judul,
      })),
      ...fasilitasList.map((f) => ({
        id: `hero-fas-${f.id}`,
        image: f.gambar,
        kicker: f.kategori,
        caption: f.nama,
      })),
    ];

    const seen = new Set<string>([primarySlide.image]);
    const uniqueExtras: typeof extraPool = [];
    for (const item of extraPool) {
      if (item.image && !seen.has(item.image)) {
        seen.add(item.image);
        uniqueExtras.push(item);
      }
      if (uniqueExtras.length >= 4) break;
    }

    return [primarySlide, ...uniqueExtras];
  }, [sekolahInfo.hero_image, sekolahInfo.nama_madrasah, galeriList, fasilitasList]);

  const safeHeroIdx = heroSlides.length > 0 ? heroSlideIdx % heroSlides.length : 0;
  const currentHeroSlide = heroSlides[safeHeroIdx] ?? heroSlides[0];

  const nextHeroSlide = () => {
    if (heroSlides.length <= 1) return;
    setHeroSlideDirection(1);
    setHeroSlideIdx((prev) => (prev + 1) % heroSlides.length);
  };

  const prevHeroSlide = () => {
    if (heroSlides.length <= 1) return;
    setHeroSlideDirection(-1);
    setHeroSlideIdx((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const goToHeroSlide = (targetIdx: number) => {
    if (targetIdx === safeHeroIdx || heroSlides.length <= 1) return;
    setHeroSlideDirection(targetIdx > safeHeroIdx ? 1 : -1);
    setHeroSlideIdx(targetIdx);
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (
      activeView !== 'beranda' ||
      heroSlides.length <= 1 ||
      isHeroHovered ||
      isHeroPaused ||
      prefersReducedMotion
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setHeroSlideDirection(1);
      setHeroSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, 4800);

    return () => window.clearInterval(timer);
  }, [activeView, heroSlides.length, isHeroHovered, isHeroPaused, prefersReducedMotion, safeHeroIdx]);

  const heroSlideVariants: Variants = {
    enter: (direction: number) => ({
      x: prefersReducedMotion ? '0%' : direction > 0 ? '100%' : '-100%',
      opacity: prefersReducedMotion ? 0 : 0.45,
      scale: prefersReducedMotion ? 1 : 1.05,
    }),
    center: {
      x: '0%',
      opacity: 1,
      scale: 1,
      transition: prefersReducedMotion
        ? { duration: 0.2 }
        : {
            x: { type: 'spring', stiffness: 250, damping: 30, mass: 0.9 },
            opacity: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
            scale: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
          },
    },
    exit: (direction: number) => ({
      x: prefersReducedMotion ? '0%' : direction > 0 ? '-100%' : '100%',
      opacity: prefersReducedMotion ? 0 : 0.35,
      scale: prefersReducedMotion ? 1 : 0.97,
      transition: prefersReducedMotion
        ? { duration: 0.2 }
        : {
            x: { type: 'spring', stiffness: 250, damping: 30, mass: 0.9 },
            opacity: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
            scale: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
          },
    }),
  };
  const [galleryModalState, setGalleryModalState] = useState<{
    items: typeof galeriList;
    index: number;
    direction: 1 | -1;
  } | null>(null);

  const openGalleryModal = (
    item: (typeof galeriList)[number],
    itemsList: typeof galeriList = galeriList
  ) => {
    const safeList = itemsList.length > 0 ? itemsList : galeriList;
    const foundIdx = safeList.findIndex((g) => g.id === item.id);
    setGalleryModalState({
      items: safeList,
      index: foundIdx >= 0 ? foundIdx : 0,
      direction: 1,
    });
  };

  const nextGallerySlide = () => {
    setGalleryModalState((prev) => {
      if (!prev || prev.items.length <= 1) return prev;
      return {
        ...prev,
        index: (prev.index + 1) % prev.items.length,
        direction: 1,
      };
    });
  };

  const prevGallerySlide = () => {
    setGalleryModalState((prev) => {
      if (!prev || prev.items.length <= 1) return prev;
      return {
        ...prev,
        index: (prev.index - 1 + prev.items.length) % prev.items.length,
        direction: -1,
      };
    });
  };

  const goToGallerySlide = (targetIdx: number) => {
    setGalleryModalState((prev) => {
      if (!prev || targetIdx === prev.index || targetIdx < 0 || targetIdx >= prev.items.length) {
        return prev;
      }
      return {
        ...prev,
        index: targetIdx,
        direction: targetIdx > prev.index ? 1 : -1,
      };
    });
  };

  useEffect(() => {
    if (!galleryModalState) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setGalleryModalState(null);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextGallerySlide();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevGallerySlide();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [galleryModalState]);
  const [selectedFacility, setSelectedFacility] = useState<{
    id: string;
    kategori: string;
    nama: string;
    deskripsi: string;
    sorotan: string;
    gambar: string;
  } | null>(null);
  const [selectedKarya, setSelectedKarya] = useState<{
    id: string;
    kategori: string;
    periode: string;
    judul: string;
    sorotan: string;
    deskripsi: string;
    penyusun: string;
    pembimbing: string;
    kataKunci: string;
    iconKey: 'kaligrafi' | 'sains' | 'literasi' | 'kriya';
    detailLengkap: string;
  } | null>(null);
  const [kategoriKarya, setKategoriKarya] = useState<
    'Semua' | 'Seni Kaligrafi' | 'Sains & KSM' | 'Literasi & Adab' | 'Kriya & Robotik'
  >('Semua');
  const [searchKarya, setSearchKarya] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [copiedHash, setCopiedHash] = useState(false);

  const hashString = 'b9ca7a191afca1c7d8e20f5431876e9921bda709';

  const KARYA_MI = karyaList;

  const FAQ_MI = [
    {
      nomor: '01',
      pertanyaan: 'Bagaimana cara mendaftar PPDB Online di Madrasah Ibtidaiyah?',
      jawaban:
        'Orang tua dapat menekan tombol "Daftar Santri Baru" atau "Daftar PPDB Online", memilih gelombang yang sedang dibuka, lalu mengisi biodata calon siswa serta mengunggah dokumen akta kelahiran dan kartu keluarga. Bukti pendaftaran akan langsung tersedia untuk dicetak.',
    },
    {
      nomor: '02',
      pertanyaan: 'Apa saja target hafalan Al-Qur’an dan pembiasaan ibadah siswa?',
      jawaban:
        'Setiap siswa kelas I–VI dibimbing secara bertahap menuntaskan hafalan Juz 30 (dan surat pilihan Juz 29 bagi kelas unggulan tahfidz) dengan murojaah pagi setiap hari sebelum KBM, ditambah pembiasaan sholat Dhuha, sholat Dhuhur berjamaah, dan hafalan doa harian.',
    },
    {
      nomor: '03',
      pertanyaan: 'Bagaimana orang tua memantau absensi dan nilai ananda melalui portal digital?',
      jawaban:
        'Wali murid dapat masuk melalui tombol "Masuk Syafi’iyahCBT" atau portal akun orang tua menggunakan NISN siswa untuk melihat kehadiran harian, catatan setoran tahfidz, jadwal pelajaran, serta ringkasan nilai rapor semester.',
    },
    {
      nomor: '04',
      pertanyaan: 'Saya lupa kata sandi akun portal wali murid atau siswa, bagaimana solusinya?',
      jawaban:
        'Silakan menghubungi wali kelas masing-masing atau admin Tata Usaha Madrasah melalui tombol Chat WhatsApp Resmi agar dilakukan verifikasi data dan pengaturan ulang kata sandi dengan cepat.',
    },
    {
      nomor: '05',
      pertanyaan: 'Apakah tersedia jalur beasiswa prestasi atau keringanan biaya pendidikan?',
      jawaban:
        'Ya, madrasah menyediakan jalur afirmasi dan beasiswa bagi siswa yatim/dhuafa serta potongan biaya bagi calon siswa berprestasi tahfidz maupun akademik sesuai ketentuan panitia PPDB.',
    },
  ];

  const PILAR_MI = pilarProgramList.map((p) => ({
    ...p,
    icon:
      p.iconKey === 'book'
        ? BookOpen
        : p.iconKey === 'compass'
        ? Compass
        : p.iconKey === 'languages'
        ? Languages
        : Award,
  }));



  const AGENDA_RUTIN_MI: {
    id: string;
    jadwal: string;
    kategori: 'Akademik' | 'Keagamaan' | 'PPDB & Kesiswaan';
    judul: string;
    lokasi: string;
    keterangan: string;
  }[] = [
    {
      id: 'rutin-1',
      jadwal: 'Setiap Senin · 06.45 WIB',
      kategori: 'PPDB & Kesiswaan',
      judul: 'Apel Pagi, Upacara Bendera & Pembinaan Adab Santri',
      lokasi: 'Halaman Utama Madrasah',
      keterangan: 'Pembiasaan kedisiplinan, pembacaan ikrar santri, dan amanat pembina apel.',
    },
    {
      id: 'rutin-2',
      jadwal: 'Senin – Sabtu · 07.00 – 07.45 WIB',
      kategori: 'Keagamaan',
      judul: 'Halaqah Tahfidz Juz 30 & Sholat Dhuha Berjamaah',
      lokasi: 'Masjid & Pendopo Tahfidz',
      keterangan: 'Murojaah hafalan surat pendek, pembiasaan sholat dhuha, dan dzikir pagi bersama ustadz/ah.',
    },
    {
      id: 'rutin-3',
      jadwal: 'Setiap Jumat · 13.30 – 15.00 WIB',
      kategori: 'PPDB & Kesiswaan',
      judul: 'Latihan Pramuka Siaga, Penggalang & Ekstrakurikuler',
      lokasi: 'Lapangan & Ruang Kelas',
      keterangan: 'Pembinaan kemandirian barung Pramuka, seni kaligrafi, hadroh, serta klub KSM.',
    },
    {
      id: 'rutin-4',
      jadwal: 'Setiap Akhir Bulan',
      kategori: 'Akademik',
      judul: 'Evaluasi Mutabaah Hafalan & Laporan Perkembangan Siswa',
      lokasi: 'Ruang Kelas I – VI',
      keterangan: 'Rekapitulasi capaian tahfidz, absensi harian, dan penyampaian catatan wali kelas kepada orang tua.',
    },
  ];

  const PRESTASI_MI = prestasiList;

  const FASILITAS_MI = fasilitasList.slice(0, 3);

  const FASILITAS_LENGKAP_MI = fasilitasList;

  const DOKUMEN_UNDUHAN = dokumenList;

  const formatAgendaBadge = (isoDate: string) => {
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];
    const parts = isoDate.split('-');
    if (parts.length !== 3) return { day: '--', month: '---' };
    const monthIndex = Math.max(0, Math.min(11, parseInt(parts[1], 10) - 1));
    return {
      day: parts[2],
      month: months[monthIndex] ?? '---',
    };
  };

  const handleCopyHash = () => {
    navigator.clipboard?.writeText(hashString);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const handleStartDownload = () => {
    setShowApkModal(true);
    setDownloadProgress(10);
    const interval = setInterval(() => {
      setDownloadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 25;
      });
    }, 350);
  };

  const publishedBerita = berita.filter((b) => b.dipublikasikan);
  const filteredBerita =
    kategoriBerita === 'Semua'
      ? publishedBerita
      : publishedBerita.filter((b) => b.kategori === kategoriBerita);

  const filteredDokumen = DOKUMEN_UNDUHAN.filter((d) => {
    const matchKat =
      kategoriUnduhan === 'Semua Kategori' || kategoriUnduhan === 'Aplikasi' || d.kategori === kategoriUnduhan;
    const q = searchUnduhan.trim().toLowerCase();
    const matchSearch =
      !q ||
      d.nama.toLowerCase().includes(q) ||
      d.deskripsi.toLowerCase().includes(q) ||
      d.kategori.toLowerCase().includes(q);
    return matchKat && matchSearch;
  });

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#F8FAFC] text-[#0F172A] flex flex-col font-sans">
      {/* 1. TOP BAR HIJAU TUA */}
      <div className="bg-[#123B5F] text-slate-200 text-xs py-2 px-4 sm:px-6 border-b border-[#0E2B47]">
        <div className="max-w-[1240px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          {/* Sisi Kiri */}
          <div className="flex items-center gap-2.5 text-[11px] sm:text-xs">
            <span className="font-medium text-sky-200">
              Website Resmi {sekolahInfo.nama_madrasah}
            </span>
            <span className="hidden sm:inline text-sky-600" aria-hidden="true">·</span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-sky-100/90 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-[#F3C653]" />
              <span>Jadwal Sholat: Maghrib 17:38 WIB</span>
            </span>
          </div>

          {/* Sisi Kanan Kontak & Tombol Masuk SIMM */}
          <div className="flex items-center gap-2 sm:gap-3.5 text-[11px] sm:text-xs">
            <span className="hidden md:inline-flex items-center gap-1.5 text-slate-200 tabular-nums">
              <Phone className="w-3.5 h-3.5 text-sky-400" />
              <span>{sekolahInfo.telepon}</span>
            </span>
            <span className="hidden md:inline text-sky-700" aria-hidden="true">·</span>
            <span className="hidden lg:inline-flex items-center gap-1.5 text-slate-200">
              <Mail className="w-3.5 h-3.5 text-sky-400" />
              <span>{sekolahInfo.email}</span>
            </span>
            <span className="hidden lg:inline text-sky-700" aria-hidden="true">·</span>
            {currentUser ? (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline text-sky-200 font-medium">
                  Login: <strong className="text-white">{currentUser.nama}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setActiveRole(currentUser.role)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white font-semibold cursor-pointer transition-colors shadow-2xs whitespace-nowrap"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Panel Update / Dasbor</span>
                </button>
                <button
                  type="button"
                  onClick={logoutAccount}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-rose-950/70 hover:bg-rose-900 text-rose-200 border border-rose-500/40 font-semibold cursor-pointer transition-colors whitespace-nowrap"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Keluar</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowLoginModal(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-900/50 hover:bg-amber-900/80 text-amber-200 border border-amber-500/40 font-semibold cursor-pointer transition-colors shadow-2xs whitespace-nowrap"
              >
                <GraduationCap className="w-3.5 h-3.5 text-[#F3C653]" />
                <span>Login Admin / CBT</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. NAVBAR UTAMA PUTIH BERSIH */}
      <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-30 shadow-xs w-full">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2 xl:gap-4">
          {/* Logo & Identitas Sekolah */}
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => handleNavClick('beranda')}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-center p-1 shrink-0 cursor-pointer hover:border-sky-300 active:scale-95 transition-all"
              aria-label="Beranda Sekolah"
            >
              <img
                src={logoSrc}
                alt={`Logo ${sekolahInfo.nama_madrasah}`}
                className="w-full h-full object-contain"
              />
            </button>
            <div className="min-w-0">
              <button
                type="button"
                onClick={() => handleNavClick('beranda')}
                className="font-extrabold text-[12px] sm:text-[13px] xl:text-[14px] tracking-tight text-[#0F2C4A] uppercase hover:text-sky-700 transition-colors text-left block leading-tight truncate max-w-[190px] sm:max-w-[230px] whitespace-nowrap cursor-pointer"
              >
                {sekolahInfo.nama_madrasah}
              </button>
              <p className="text-[9px] font-semibold text-[#1F6FA8] tracking-wide uppercase truncate max-w-[190px] sm:max-w-[230px] whitespace-nowrap tabular-nums">
                NSM {sekolahInfo.nsm} · Terakreditasi {sekolahInfo.akreditasi.split('·')[0].trim()}
              </p>
            </div>
          </div>

          {/* Navigasi Utama */}
          <nav className="hidden lg:flex flex-1 min-w-0 items-center justify-center gap-0.5 xl:gap-1 text-[11.5px] xl:text-[12px] font-medium text-[#2C3E38] overflow-x-auto scrollbar-none scroll-smooth px-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeMenu === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) => handleNavClick(item.id, e)}
                  className={`shrink-0 px-2 py-1.5 rounded-lg transition-all duration-150 cursor-pointer whitespace-nowrap relative active:scale-95 ${
                    isActive
                      ? 'bg-[#F1F8F5] border border-[#CBE4D8] text-[#0F2C4A] font-bold shadow-2xs after:content-[""] after:absolute after:bottom-0 after:left-2 after:right-2 after:h-[2.5px] after:bg-[#E5A93C] after:rounded-full'
                      : 'hover:bg-sky-50/70 hover:text-[#0F2C4A] active:bg-sky-100/70'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Tombol Aksi di Kanan */}
          <div className="hidden lg:flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveMenu('unduhan');
                setActiveView('unduhan');
                setKategoriUnduhan('Aplikasi');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 xl:py-2 rounded-lg border border-[#CBE4D8] bg-[#F5F9F7] hover:bg-[#E7F3ED] text-[#123B66] text-[11px] xl:text-xs font-bold cursor-pointer transition-all duration-150 active:scale-95 whitespace-nowrap shrink-0"
            >
              <Smartphone className="w-3.5 h-3.5 text-[#1F6FA8]" />
              <span>Unduh App</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveRole('ppdb')}
              className="inline-flex items-center gap-1.5 px-2.5 xl:px-3.5 py-1.5 xl:py-2 rounded-lg bg-[#EBB22E] hover:bg-[#d99f26] text-[#0F2C4A] text-[11px] xl:text-xs font-extrabold cursor-pointer transition-all duration-150 hover:shadow-sm active:scale-95 shadow-xs whitespace-nowrap shrink-0"
            >
              <FilePenLine className="w-3.5 h-3.5 text-[#0F2C4A]" />
              <span>Daftar PPDB</span>
            </button>
            {currentUser ? (
              <button
                type="button"
                onClick={() => setActiveRole(currentUser.role)}
                className="inline-flex items-center gap-1.5 px-2.5 xl:px-3.5 py-1.5 xl:py-2 rounded-lg bg-sky-700 hover:bg-sky-600 text-white text-[11px] xl:text-xs font-bold cursor-pointer transition-all duration-150 hover:shadow-sm active:scale-95 shadow-xs whitespace-nowrap shrink-0"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-amber-300" />
                <span>Panel Update</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowLoginModal(true)}
                className="inline-flex items-center gap-1.5 px-2.5 xl:px-3.5 py-1.5 xl:py-2 rounded-lg bg-[#0B2038] hover:bg-[#12395F] text-white text-[11px] xl:text-xs font-bold cursor-pointer transition-all duration-150 hover:shadow-sm active:scale-95 shadow-xs whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5 text-white" />
                <span>Login / CBT</span>
              </button>
            )}
          </div>

          {/* Tombol Cepat di Baris Atas untuk Layar Kecil (< lg) agar tidak pernah melewati batas kanan */}
          <div className="flex lg:hidden items-center gap-1.5 shrink-0">
            {currentUser ? (
              <button
                type="button"
                onClick={() => setActiveRole(currentUser.role)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-sky-700 hover:bg-sky-600 text-white text-[11px] font-bold cursor-pointer transition-all duration-150 active:scale-95 shadow-xs whitespace-nowrap"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-amber-300" />
                <span>Panel</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowLoginModal(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#0B2038] hover:bg-[#12395F] text-white text-[11px] font-bold cursor-pointer transition-all duration-150 active:scale-95 shadow-xs whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5 text-white" />
                <span>Login</span>
              </button>
            )}
          </div>
        </div>

        {/* Baris 2 (< lg): Menu Navigasi yang bisa di-slide ke kanan dan kiri dengan efek klik aktif */}
        <div className="lg:hidden border-t border-slate-100 bg-slate-50/80 px-3 py-1.5 flex items-center gap-2 overflow-x-auto scrollbar-none scroll-smooth w-full text-xs font-medium text-[#2C3E38]">
          {NAV_ITEMS.map((item) => {
            const isActive = activeMenu === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={(e) => handleNavClick(item.id, e)}
                className={`shrink-0 px-2.5 py-1.5 rounded-lg whitespace-nowrap cursor-pointer relative transition-all duration-200 active:scale-95 ${
                  isActive
                    ? 'bg-white text-[#0F2C4A] font-bold shadow-2xs border border-sky-200 after:content-[""] after:absolute after:bottom-0 after:left-2 after:right-2 after:h-[2px] after:bg-[#E5A93C] after:rounded-full'
                    : 'hover:bg-white/80 hover:text-[#0F2C4A] active:bg-sky-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Baris 3 (< lg): Tombol Aksi yang tersusun rapi dan bisa di-slide ke kanan & kiri */}
        <div className="lg:hidden border-t border-slate-100 bg-white px-3 py-2 flex items-center gap-2 overflow-x-auto scrollbar-none scroll-smooth w-full">
          <button
            type="button"
            onClick={() => {
              setActiveMenu('unduhan');
              setActiveView('unduhan');
              setKategoriUnduhan('Aplikasi');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#154974] hover:bg-[#1B6297] text-white text-[11px] font-bold cursor-pointer transition-all duration-150 active:scale-95 shadow-xs whitespace-nowrap"
          >
            <Smartphone className="w-3.5 h-3.5 text-[#F3C653]" />
            <span>Unduh App</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveRole('ppdb')}
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EBB22E] hover:bg-[#d99f26] text-[#0F2C4A] text-[11px] font-extrabold cursor-pointer transition-all duration-150 active:scale-95 shadow-xs whitespace-nowrap"
          >
            <FilePenLine className="w-3.5 h-3.5 text-[#0F2C4A]" />
            <span>Daftar PPDB</span>
          </button>
          <button
            type="button"
            onClick={() => setShowLoginModal(true)}
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0B2038] hover:bg-[#12395F] text-white text-[11px] font-bold cursor-pointer transition-all duration-150 active:scale-95 shadow-xs whitespace-nowrap"
          >
            <LogIn className="w-3.5 h-3.5 text-white" />
            <span>CBT Login</span>
          </button>
        </div>
      </header>

      {/* ======================================================== */}
      {/* KONDISIONAL: TAMPILAN PROFIL MADRASAH TERPISAH           */}
      {/* ======================================================== */}
      {activeView === 'profil' ? (
        <div className="flex-1 bg-[#F5F8F6]">
          {/* Header Banner Hijau Gelap (Sesuai Bagian Atas Gambar Referensi Profil) */}
          <section className="bg-gradient-to-r from-[#0B2038] via-[#123B66] to-[#164C7A] text-white border-b border-sky-900/50">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* Kiri Header */}
                <div className="lg:col-span-8 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#EBB22E] text-[#0E2440]">
                      <Landmark className="w-3 h-3" />
                      <span>Tentang Kami</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded bg-white/10 border border-white/15 text-sky-100">
                      Terverifikasi Resmi
                    </span>
                  </div>

                  <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
                    Profil Madrasah
                  </h1>
                  <p className="text-xs sm:text-sm text-sky-100/90 max-w-2xl">
                    Mengenal lebih dekat {sekolahInfo.nama_madrasah}, sejarah berdirinya, visi misi, program unggulan MI, serta dewan guru pembimbing.
                  </p>
                </div>

                {/* Kanan Header: Ringkasan Legalitas */}
                <div className="lg:col-span-4">
                  <div className="rounded-2xl bg-black/20 backdrop-blur-sm border border-white/15 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center gap-3 pb-2.5 border-b border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          NPSN Madrasah
                        </p>
                        <p className="text-sm font-bold text-white tabular-nums">{sekolahInfo.npsn}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pb-2.5 border-b border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <Award className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Status Akreditasi
                        </p>
                        <p className="text-sm font-bold text-white">
                          Akreditasi {sekolahInfo.akreditasi.split('·')[0].trim()} (Kemenag)
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Naungan Yayasan
                        </p>
                        <p className="text-sm font-bold text-white truncate">
                          Yayasan Pendidikan Islam Al-Fadly
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Konten Utama 2 Kolom (8 Kiri + 4 Kanan) */}
          <section className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 lg:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
              {/* KOLOM KIRI (8 cols): Kartu Konten Utama */}
              <div className="lg:col-span-8 bg-white rounded-2xl border border-[#DFE7E2] p-5 sm:p-8 shadow-xs">
                {/* Banner Identitas Resmi di Dalam Kartu */}
                <div className="rounded-2xl bg-gradient-to-r from-[#0D2A47] to-[#164C7A] text-white p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-7 border border-sky-800/40">
                  <div className="w-16 h-16 rounded-2xl bg-white p-1.5 flex items-center justify-center shrink-0 shadow-md">
                    <img
                      src={logoSrc}
                      alt={`Logo ${sekolahInfo.nama_madrasah}`}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#F3C653] mb-0.5">
                      Identitas Resmi
                    </p>
                    <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight leading-snug">
                      {sekolahInfo.nama_madrasah}
                    </h2>
                    <p className="text-xs text-sky-100/90 mt-1">
                      Madrasah Ibtidaiyah Terpadu berbasis Pembinaan Tahfidz Qur&apos;an, Kurikulum Merdeka &amp; Akhlakul Karimah.
                    </p>
                    <p className="text-[11px] font-semibold text-sky-200 mt-2 tabular-nums">
                      NSM : {sekolahInfo.nsm} · NPSN : {sekolahInfo.npsn} · Kurikulum Merdeka MI · Akreditasi {sekolahInfo.akreditasi.split('·')[0].trim()}
                    </p>
                  </div>
                </div>

                {/* Konten Dinamis Berdasarkan Navigasi Profil */}
                {profilTab === 'profil_sejarah' && (
                  <div className="space-y-5 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                    <div className="flex items-center gap-2 text-[#0E2440] font-bold text-base">
                      <span className="w-2 h-2 rounded-full bg-[#123B66]" aria-hidden="true" />
                      <h3>Sejarah {sekolahInfo.nama_madrasah}</h3>
                    </div>

                    <p>
                      {sekolahInfo.sejarah ||
                        `${sekolahInfo.nama_madrasah} merupakan lembaga pendidikan dasar Islam setingkat Sekolah Dasar yang berada di bawah naungan ${sekolahInfo.yayasan ?? 'Yayasan Pendidikan Islam Al-Fadly'} dan berlandaskan ajaran Ahlussunnah Wal Jamaah An-Nahdliyah.`}
                    </p>

                    <p>
                      Kegiatan pendidikan dasar di lingkungan yayasan dimulai dengan majelis mengaji anak-anak, Madrasah Diniyah Awaliyah, hingga berkembang menjadi lembaga formal Madrasah Ibtidaiyah terpadu. Dengan dukungan para tokoh masyarakat, ulama, serta orang tua wali santri, madrasah terus membenahi mutu pengajaran dan ruang kelas ramah anak.
                    </p>

                    <p>
                      Secara resmi terdaftar di Kementerian Agama Republik Indonesia dan memiliki NPSN <strong>{sekolahInfo.npsn}</strong> serta status <strong>Terakreditasi {sekolahInfo.akreditasi.split('·')[0].trim()}</strong>, madrasah menerapkan Kurikulum Merdeka Kemenag yang diperkaya dengan program wajib Tahfidz Juz 30, pembiasaan Sholat Dhuha berjamaah sebelum jam pertama, serta pengenalan bahasa Arab dan bahasa Inggris dasar.
                    </p>

                    <p>
                      Saat ini, {sekolahInfo.nama_madrasah} dipimpin oleh <strong>{sekolahInfo.kepala_madrasah}</strong> bersama lebih dari lima belas ustadz dan ustadzah berpengalaman. Seluruh guru kelas dan guru mata pelajaran agama berkomitmen mendampingi perkembangan karakter, kemandirian, dan potensi belajar setiap siswa kelas I hingga kelas VI secara personal.
                    </p>

                    <p>
                      Sejalan dengan perkembangan zaman, madrasah juga menghadirkan layanan informasi digital terpadu melalui website resmi, sistem presensi harian, mutabaah setoran tahfidz, serta portal <strong>Syafi&apos;iyahCBT</strong> agar orang tua dapat memantau perkembangan belajar ananda secara transparan, cepat, dan mudah diakses kapan saja.
                    </p>

                    {/* Tabel Ringkasan Data Pokok Madrasah */}
                    <div className="pt-4 border-t border-slate-100">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#1F6FA8] mb-3">
                        Data Pokok Lembaga
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="p-3 rounded-xl bg-[#F8FBFA] border border-[#DFE7E2]">
                          <p className="text-slate-500">NSM / NPSN</p>
                          <p className="font-bold text-[#0E2440] mt-0.5 tabular-nums">
                            {sekolahInfo.nsm} / {sekolahInfo.npsn}
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-[#F8FBFA] border border-[#DFE7E2]">
                          <p className="text-slate-500">Kepala Madrasah</p>
                          <p className="font-bold text-[#0E2440] mt-0.5">{sekolahInfo.kepala_madrasah}</p>
                        </div>
                        <div className="p-3 rounded-xl bg-[#F8FBFA] border border-[#DFE7E2]">
                          <p className="text-slate-500">Jam Belajar Harian</p>
                          <p className="font-bold text-[#0E2440] mt-0.5">Senin – Sabtu, 07:00 – 13:30 WIB</p>
                        </div>
                        <div className="p-3 rounded-xl bg-[#F8FBFA] border border-[#DFE7E2]">
                          <p className="text-slate-500">Alamat Lengkap</p>
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(sekolahInfo.nama_madrasah + ' ' + sekolahInfo.alamat)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="font-bold text-[#0E2440] mt-0.5 hover:text-sky-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                            title="Buka lokasi di Google Maps"
                          >
                            <span>{sekolahInfo.alamat}</span>
                            <ExternalLink className="w-3 h-3 text-sky-600 shrink-0" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {profilTab === 'visi_misi' && (
                  <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
                    <div className="flex items-center gap-2 text-[#0E2440] font-bold text-base">
                      <span className="w-2 h-2 rounded-full bg-[#123B66]" aria-hidden="true" />
                      <h3>Visi, Misi &amp; Sambutan Kepala Madrasah</h3>
                    </div>

                    {/* Kartu Sambutan Kepala Madrasah */}
                    <div className="rounded-2xl bg-[#F8FBFA] border border-[#DFE7E2] p-5 flex flex-col sm:flex-row items-start gap-4">
                      <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#DFE7E2] shrink-0">
                        <ImageWithFallback
                          src={sekolahInfo.kepala_image}
                          alt={sekolahInfo.kepala_madrasah}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#1F6FA8]">Sambutan Kepala Madrasah</p>
                        <h4 className="text-base font-bold text-[#0E2440]">{sekolahInfo.kepala_madrasah}</h4>
                        <p className="text-[11px] text-slate-500 mb-2">NIP. {sekolahInfo.nip_kepala}</p>
                        <p className="text-xs sm:text-[13px] italic text-slate-600">
                          &ldquo;
                          {sekolahInfo.sambutan ||
                            'Kami berkomitmen mendidik putra-putri usia dasar dalam suasana yang penuh kasih sayang, tertib ibadah, dan unggul dalam literasi serta hafalan Al-Qur’an.'}
                          &rdquo;
                        </p>
                      </div>
                    </div>

                    {/* Visi */}
                    <div className="rounded-2xl bg-[#FDF8EC] border border-[#F3DFB0] p-5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#9A6B11] mb-1">
                        Visi Madrasah Ibtidaiyah
                      </p>
                      <p className="font-serif text-base sm:text-lg font-bold text-[#0E2440] leading-snug">
                        &ldquo;{sekolahInfo.visi}&rdquo;
                      </p>
                    </div>

                    {/* Misi */}
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#1F6FA8] mb-3">
                        Misi Madrasah
                      </p>
                      <ol className="space-y-3">
                        {sekolahInfo.misi.map((misiItem, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F8FBFA] border border-[#DFE7E2]"
                          >
                            <span className="w-7 h-7 rounded-lg bg-[#123B66] text-white text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                              0{idx + 1}
                            </span>
                            <span className="text-xs sm:text-sm text-slate-700">{misiItem}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                )}

                {profilTab === 'program_mi' && (
                  <div className="space-y-6">
                    <div className="flex items-center gap-2 text-[#0E2440] font-bold text-base">
                      <span className="w-2 h-2 rounded-full bg-[#123B66]" aria-hidden="true" />
                      <h3>Program Unggulan Madrasah Ibtidaiyah</h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {PILAR_MI.map((pilar) => {
                        const IconComp = pilar.icon;
                        return (
                          <div
                            key={pilar.nomor}
                            className="rounded-2xl border border-[#DFE7E2] bg-[#F8FBFA] p-5 space-y-2.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-serif text-xl font-bold text-[#D99B26] tabular-nums">
                                {pilar.nomor}
                              </span>
                              <div className="w-8 h-8 rounded-lg bg-white border border-[#DFE7E2] text-[#123B66] flex items-center justify-center">
                                <IconComp className="w-4 h-4" />
                              </div>
                            </div>
                            <h4 className="text-sm font-bold text-[#0E2440]">{pilar.judul}</h4>
                            <p className="text-xs text-slate-600 leading-relaxed">{pilar.deskripsi}</p>
                            <p className="text-[11px] font-semibold text-[#1F6FA8] pt-1">{pilar.highlights}</p>
                          </div>
                        );
                      })}
                    </div>

                    <div className="rounded-2xl bg-[#F8FBFA] border border-[#DFE7E2] p-5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#1F6FA8] mb-3">
                        Jadwal Pembiasaan Harian Siswa
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200">
                          <span className="font-semibold text-[#0E2440]">07:00 – 07:40</span>
                          <span className="text-slate-600">Sholat Dhuha &amp; Murojaah Pagi</span>
                        </div>
                        <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200">
                          <span className="font-semibold text-[#0E2440]">07:45 – 11:45</span>
                          <span className="text-slate-600">KBM Tematik, PAI &amp; Sains</span>
                        </div>
                        <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200">
                          <span className="font-semibold text-[#0E2440]">11:45 – 12:30</span>
                          <span className="text-slate-600">Sholat Dhuhur Berjamaah &amp; Adab</span>
                        </div>
                        <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200">
                          <span className="font-semibold text-[#0E2440]">12:30 – 14:00</span>
                          <span className="text-slate-600">Ekstrakurikuler &amp; Klub Prestasi</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {profilTab === 'dewan_guru' && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-[#0E2440] font-bold text-base">
                        <span className="w-2 h-2 rounded-full bg-[#123B66]" aria-hidden="true" />
                        <h3>Dewan Guru &amp; Tenaga Kependidikan</h3>
                      </div>
                      <span className="text-xs font-semibold text-slate-500 tabular-nums">
                        {profiles.length} Pendidik Aktif
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {profiles.map((guru) => (
                        <div
                          key={guru.id}
                          className="rounded-2xl border border-[#DFE7E2] bg-[#F8FBFA] p-4 flex items-start gap-3.5"
                        >
                          <div className="w-11 h-11 rounded-xl bg-[#123B66] text-white font-bold text-sm flex items-center justify-center shrink-0">
                            {guru.nama
                              .split(' ')
                              .filter(Boolean)
                              .slice(0, 2)
                              .map((part) => part[0])
                              .join('')
                              .toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="text-sm font-bold text-[#0E2440] truncate">{guru.nama}</h4>
                            <p className="text-xs font-semibold text-[#1F6FA8] mt-0.5">{guru.jabatan}</p>
                            <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                              {guru.peran} · NIP/NUPTK {guru.nip_nuptk}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {profilTab === 'fasilitas' && (
                  <div className="space-y-5">
                    <div className="flex items-center gap-2 text-[#0E2440] font-bold text-base">
                      <span className="w-2 h-2 rounded-full bg-[#123B66]" aria-hidden="true" />
                      <h3>Sarana &amp; Fasilitas Madrasah</h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {FASILITAS_MI.map((fas) => (
                        <article
                          key={fas.id}
                          className="rounded-2xl border border-[#DFE7E2] bg-[#F8FBFA] overflow-hidden flex flex-col"
                        >
                          <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                            <ImageWithFallback
                              src={fas.gambar}
                              alt={fas.nama}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="p-4 flex-1 flex flex-col justify-between">
                            <div>
                              <p className="text-[11px] font-semibold text-[#1F6FA8] mb-1">{fas.kategori}</p>
                              <h4 className="text-sm font-bold text-[#0E2440] mb-1.5">{fas.nama}</h4>
                              <p className="text-xs text-slate-600 leading-relaxed mb-3">{fas.deskripsi}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedFacility(fas)}
                              className="w-full py-2 px-3 rounded-xl bg-white hover:bg-[#EDF6F2] border border-[#DFE7E2] text-[#0E2440] text-xs font-bold flex items-center justify-between cursor-pointer"
                            >
                              <span>Lihat Detail Fasilitas</span>
                              <ArrowRight className="w-3.5 h-3.5 text-[#1F6FA8]" />
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                )}

                {profilTab === 'kontak' && (
                  <div className="space-y-5">
                    <div className="flex items-center gap-2 text-[#0E2440] font-bold text-base">
                      <span className="w-2 h-2 rounded-full bg-[#123B66]" aria-hidden="true" />
                      <h3>Kontak &amp; Lokasi Kampus Madrasah</h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="p-4 rounded-2xl bg-[#F8FBFA] border border-[#DFE7E2] space-y-1.5">
                        <div className="flex items-center gap-2 font-bold text-[#0E2440]">
                          <MapPin className="w-4 h-4 text-[#1F6FA8]" />
                          <span>Alamat Resmi</span>
                        </div>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(sekolahInfo.nama_madrasah + ' ' + sekolahInfo.alamat)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-slate-600 leading-relaxed hover:text-[#0E2440] hover:underline block cursor-pointer"
                          title="Buka lokasi di Google Maps"
                        >
                          {sekolahInfo.alamat}
                        </a>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#F8FBFA] border border-[#DFE7E2] space-y-1.5">
                        <div className="flex items-center gap-2 font-bold text-[#0E2440]">
                          <Clock className="w-4 h-4 text-[#1F6FA8]" />
                          <span>Jam Layanan Tata Usaha</span>
                        </div>
                        <p className="text-slate-600">Senin – Sabtu · 07:30 – 15:00 WIB</p>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#F8FBFA] border border-[#DFE7E2] space-y-1.5">
                        <div className="flex items-center gap-2 font-bold text-[#0E2440]">
                          <Phone className="w-4 h-4 text-[#1F6FA8]" />
                          <span>Telepon &amp; WhatsApp</span>
                        </div>
                        <p className="text-slate-600 font-semibold tabular-nums">{sekolahInfo.telepon}</p>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#F8FBFA] border border-[#DFE7E2] space-y-1.5">
                        <div className="flex items-center gap-2 font-bold text-[#0E2440]">
                          <Mail className="w-4 h-4 text-[#1F6FA8]" />
                          <span>Email Resmi</span>
                        </div>
                        <p className="text-slate-600">{sekolahInfo.email}</p>
                      </div>
                    </div>

                    <div className="rounded-2xl overflow-hidden border border-[#DFE7E2] bg-[#E6F2EC] h-52 relative">
                      <svg viewBox="0 0 600 220" className="absolute inset-0 w-full h-full opacity-80" aria-hidden="true">
                        <rect width="600" height="220" fill="#E6F2EC" />
                        <path d="M0 60 L600 95 M0 165 L600 130" stroke="#FFFFFF" strokeWidth="14" fill="none" />
                        <path d="M160 0 L205 220 M420 0 L375 220" stroke="#FFFFFF" strokeWidth="12" fill="none" />
                        <rect x="240" y="65" width="110" height="75" rx="10" fill="#C8E4D5" />
                      </svg>
                      <div className="relative z-10 h-full flex flex-col items-center justify-center p-4 text-center">
                        <div className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg mb-2 border-2 border-white">
                          <MapPin className="w-5 h-5" />
                        </div>
                        <p className="text-xs font-extrabold text-[#0E2440] bg-white/95 px-3 py-1 rounded-lg shadow-xs mb-3">
                          {sekolahInfo.nama_madrasah}
                        </p>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(sekolahInfo.nama_madrasah + ' ' + sekolahInfo.alamat)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#123B66] hover:bg-[#195A8C] text-white text-xs font-bold shadow-sm transition-colors"
                        >
                          <span>Buka di Google Maps</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {/* Bar Bawah Kartu: Catatan Pembaruan & Tombol Bagikan */}
                <div className="mt-8 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <Info className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>Informasi ini diperbarui secara berkala oleh Tim Publikasi Madrasah.</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-medium text-slate-500">Bagikan:</span>
                    <button
                      type="button"
                      onClick={() => setShowWaModal(true)}
                      aria-label="Bagikan via WhatsApp"
                      className="w-8 h-8 rounded-full bg-[#22A7E0] hover:bg-[#1E93C4] text-white flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4 fill-white" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(window.location.href);
                        setCopiedProfileLink(true);
                        setTimeout(() => setCopiedProfileLink(false), 2000);
                      }}
                      aria-label="Salin tautan profil"
                      className="w-8 h-8 rounded-full bg-[#1F6FA8] hover:bg-[#123B66] text-white flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
                    >
                      {copiedProfileLink ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (navigator.share) {
                          navigator.share({ title: sekolahInfo.nama_madrasah, url: window.location.href }).catch(() => {});
                        } else {
                          navigator.clipboard?.writeText(window.location.href);
                          setCopiedProfileLink(true);
                          setTimeout(() => setCopiedProfileLink(false), 2000);
                        }
                      }}
                      aria-label="Bagikan halaman profil"
                      className="w-8 h-8 rounded-full bg-sky-500 hover:bg-sky-600 text-white flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* KOLOM KANAN (4 cols): Navigasi Profil + PPDB Card + Helpdesk */}
              <aside className="lg:col-span-4 space-y-5">
                {/* 1. Kartu Navigasi Profil */}
                <div className="bg-white rounded-2xl border border-[#DFE7E2] p-4 sm:p-5 shadow-xs">
                  <div className="flex items-center gap-2 mb-3.5 pb-2.5 border-b border-slate-100">
                    <Compass className="w-4 h-4 text-[#123B66]" />
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0E2440]">
                      Navigasi Profil
                    </h3>
                  </div>

                  <div className="space-y-1.5">
                    {(
                      [
                        { id: 'profil_sejarah', label: 'Profil Madrasah', icon: Landmark },
                        { id: 'visi_misi', label: 'Visi & Misi', icon: Compass },
                        { id: 'program_mi', label: 'Program MI', icon: GraduationCap },
                        { id: 'dewan_guru', label: 'Dewan Guru', icon: Users },
                        { id: 'fasilitas', label: 'Sarana & Fasilitas', icon: Building2 },
                        { id: 'kontak', label: 'Kontak & Lokasi', icon: MapPin },
                      ] as const
                    ).map((navItem) => {
                      const NavIcon = navItem.icon;
                      const isActive = profilTab === navItem.id;
                      return (
                        <button
                          key={navItem.id}
                          type="button"
                          onClick={() => setProfilTab(navItem.id)}
                          className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer active:scale-98 ${
                            isActive
                              ? 'bg-[#123B66] text-white font-bold shadow-xs'
                              : 'bg-[#F8FBFA] hover:bg-[#EDF6F2] text-[#0E2440] border border-transparent hover:border-[#DFE7E2]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <NavIcon
                              className={`w-4 h-4 ${isActive ? 'text-[#F3C653]' : 'text-slate-500'}`}
                            />
                            <span>{navItem.label}</span>
                          </div>
                          <ChevronRight
                            className={`w-3.5 h-3.5 ${isActive ? 'text-sky-200' : 'text-slate-400'}`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Kartu Banner PPDB Hijau Gelap */}
                <div className="rounded-2xl bg-gradient-to-br from-[#0D2A47] to-[#164C7A] text-white p-5 shadow-md border border-sky-800/40 space-y-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#F3C653]">
                    PPDB 2027/2028
                  </p>
                  <h3 className="text-base font-bold text-white leading-snug">Penerimaan Siswa Baru</h3>
                  <p className="text-xs text-sky-100/90 leading-relaxed">
                    Bergabunglah dengan {sekolahInfo.nama_madrasah}. Raih fondasi tahfidz Al-Qur&apos;an, literasi, dan karakter islami sejak dini.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveRole('ppdb')}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#EBB22E] hover:bg-[#d99f26] text-[#0E2440] text-xs font-extrabold flex items-center justify-between transition-all active:scale-95 cursor-pointer shadow-xs"
                  >
                    <span>Informasi &amp; Daftar</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 3. Kartu Helpdesk Madrasah */}
                <div className="bg-white rounded-2xl border border-[#DFE7E2] p-5 shadow-xs space-y-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#22A7E0]/15 text-[#1C7FB5] flex items-center justify-center shrink-0">
                      <MessageCircle className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#1F6FA8]">
                        Konsultasi Gratis
                      </p>
                      <h3 className="text-sm font-bold text-[#0E2440]">Helpdesk Madrasah</h3>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Butuh informasi lebih lanjut seputar profil madrasah atau pendaftaran siswa baru?
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowWaModal(true)}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#22A7E0] hover:bg-[#1E93C4] text-white text-xs font-bold flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer shadow-xs"
                  >
                    <MessageCircle className="w-4 h-4 fill-white" />
                    <span>Chat WhatsApp</span>
                  </button>
                </div>
              </aside>
            </div>
          </section>
        </div>
      ) : activeView === 'program_mi' ? (
        /* ======================================================== */
        /* KONDISIONAL: TAMPILAN PROGRAM MI TERPISAH                */
        /* ======================================================== */
        <div className="flex-1 bg-[#F5F8F6]">
          {/* Header Banner Hijau Gelap Program MI */}
          <section className="bg-gradient-to-r from-[#0B2038] via-[#123B66] to-[#164C7A] text-white border-b border-sky-900/50">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* Kiri Header */}
                <div className="lg:col-span-8 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#EBB22E] text-[#0E2440]">
                      <GraduationCap className="w-3.5 h-3.5" />
                      <span>Kurikulum &amp; Pembinaan</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded bg-white/10 border border-white/15 text-sky-100">
                      Kurikulum Merdeka MI
                    </span>
                  </div>

                  <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
                    Program Unggulan Madrasah Ibtidaiyah
                  </h1>
                  <p className="text-xs sm:text-sm text-sky-100/90 max-w-2xl">
                    Rancangan pendidikan terpadu {sekolahInfo.nama_madrasah} yang menyeimbangkan hafalan Al-Qur&apos;an, literasi sains &amp; numerasi, pembiasaan ibadah harian, serta ekstrakurikuler berprestasi.
                  </p>
                </div>

                {/* Kanan Header: Ringkasan Program */}
                <div className="lg:col-span-4">
                  <div className="rounded-2xl bg-black/20 backdrop-blur-sm border border-white/15 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center gap-3 pb-2.5 border-b border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <BookOpen className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Standar Kurikulum
                        </p>
                        <p className="text-sm font-bold text-white">Kurikulum Merdeka &amp; Kemenag</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pb-2.5 border-b border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <Award className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Target Hafalan Santri
                        </p>
                        <p className="text-sm font-bold text-white">Juz 30 &amp; Surat Pilihan</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <Users className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Kapasitas Rombel
                        </p>
                        <p className="text-sm font-bold text-white tabular-nums">
                          Kelas I – VI (Maks 28 Siswa)
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Konten Utama 2 Kolom (8 Kiri + 4 Kanan) */}
          <section className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 lg:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
              {/* KOLOM KIRI (8 cols): Kartu Konten Program MI */}
              <div className="lg:col-span-8 bg-white rounded-2xl border border-[#DFE7E2] p-5 sm:p-8 shadow-xs">
                {/* Banner Ringkas di Dalam Kartu */}
                <div className="rounded-2xl bg-gradient-to-r from-[#0D2A47] to-[#164C7A] text-white p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-7 border border-sky-800/40">
                  <div className="w-14 h-14 rounded-2xl bg-white p-1.5 flex items-center justify-center shrink-0 shadow-md">
                    <img
                      src={logoSrc}
                      alt={`Logo ${sekolahInfo.nama_madrasah}`}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#F3C653] mb-0.5">
                      Struktur Pendidikan Dasar Islam
                    </p>
                    <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight leading-snug">
                      {sekolahInfo.nama_madrasah}
                    </h2>
                    <p className="text-xs text-sky-100/90 mt-1">
                      Mengintegrasikan Mata Pelajaran Agama Kemenag, Kurikulum Merdeka Nasional, Tahfidz Al-Qur&apos;an, dan Pembinaan Karakter Harian.
                    </p>
                  </div>
                </div>

                {/* Sub-Tab 1: Empat Pilar Kurikulum */}
                {programTab === 'pilar' && (
                  <div className="space-y-6">
                    <div className="flex items-center gap-2 text-[#0E2440] font-bold text-base">
                      <span className="w-2 h-2 rounded-full bg-[#123B66]" aria-hidden="true" />
                      <h3>Empat Pilar Pendidikan Madrasah Ibtidaiyah</h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {PILAR_MI.map((pilar) => {
                        const IconComp = pilar.icon;
                        return (
                          <div
                            key={pilar.nomor}
                            className="rounded-2xl border border-[#DFE7E2] bg-[#F8FBFA] p-5 flex flex-col justify-between space-y-3"
                          >
                            <div>
                              <div className="flex items-center justify-between mb-3">
                                <span className="font-serif text-2xl font-bold text-[#D99B26] tabular-nums">
                                  {pilar.nomor}
                                </span>
                                <div className="w-9 h-9 rounded-xl bg-white border border-[#DFE7E2] text-[#123B66] flex items-center justify-center">
                                  <IconComp className="w-4 h-4" />
                                </div>
                              </div>
                              <h4 className="text-sm sm:text-base font-bold text-[#0E2440] mb-1.5">
                                {pilar.judul}
                              </h4>
                              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                                {pilar.deskripsi}
                              </p>
                            </div>
                            <p className="text-[11px] font-semibold text-[#1F6FA8] pt-2 border-t border-[#DFE7E2]">
                              {pilar.highlights}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    <div className="rounded-2xl bg-[#F8FBFA] border border-[#DFE7E2] p-5 space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#1F6FA8]">
                        Muatan Mata Pelajaran Inti (Kemenag &amp; Nasional)
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1.5">
                          <p className="font-bold text-[#0E2440]">Rumpun PAI &amp; Bahasa Arab</p>
                          <p className="text-slate-600 leading-relaxed">
                            Al-Qur&apos;an Hadits, Akidah Akhlak, Fikih Ibadah, Sejarah Kebudayaan Islam (SKI), Bahasa Arab, serta Tahfidz &amp; BTAQ.
                          </p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1.5">
                          <p className="font-bold text-[#0E2440]">Rumpun Literasi, Sains &amp; Umum</p>
                          <p className="text-slate-600 leading-relaxed">
                            Bahasa Indonesia, Matematika, IPAS (Sains Terpadu), Pendidikan Pancasila, Bahasa Inggris, Seni Budaya, dan PJOK.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Sub-Tab 2: Tahfidz & Ibadah Harian */}
                {programTab === 'tahfidz' && (
                  <div className="space-y-6">
                    <div className="flex items-center gap-2 text-[#0E2440] font-bold text-base">
                      <span className="w-2 h-2 rounded-full bg-[#123B66]" aria-hidden="true" />
                      <h3>Program Tahfidz Al-Qur&apos;an &amp; Pembiasaan Ibadah</h3>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      Setiap pagi sebelum pelajaran inti dimulai, siswa mengikuti halaqah murojaah dan setoran hafalan terbimbing sesuai kemampuan makhraj masing-masing dengan buku pantauan <em>Mutabaah Yaumiyah</em> yang dapat dipantau orang tua.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        {
                          tingkat: 'Kelas I – II',
                          target: 'Surat An-Nas s.d. Ad-Dhuha',
                          detail: 'Pemantapan Iqra’/tahsin huruf hijaiyah, hafalan 22 surat pendek, dan doa harian.',
                        },
                        {
                          tingkat: 'Kelas III – IV',
                          target: 'Surat Al-Lail s.d. At-Takwir',
                          detail: 'Pendalaman hukum tajwid dasar, bacaan sholat tartil, serta hafalan hadits adab.',
                        },
                        {
                          tingkat: 'Kelas V',
                          target: 'Surat Abasa s.d. An-Naba’',
                          detail: 'Penuntasan Juz 30 (Juz Amma) disertai setoran murojaah kelompok mingguan.',
                        },
                        {
                          tingkat: 'Kelas VI',
                          target: 'Munaqosah Juz 30 & Pilihan Juz 29',
                          detail: 'Ujian tashih & wisuda tahfidz bersyahadah menjelang kelulusan Madrasah.',
                        },
                      ].map((item) => (
                        <div
                          key={item.tingkat}
                          className="rounded-2xl border border-[#DFE7E2] bg-[#F8FBFA] p-4 space-y-1.5"
                        >
                          <p className="text-[11px] font-bold text-[#1F6FA8] uppercase tracking-wider">
                            {item.tingkat}
                          </p>
                          <h4 className="text-sm font-bold text-[#0E2440]">{item.target}</h4>
                          <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-2xl bg-[#FDF8EC] border border-[#F3DFB0] p-4 text-xs text-slate-700 space-y-1.5">
                      <p className="font-bold text-[#9A6B11]">Pembiasaan Ibadah Harian Terjadwal</p>
                      <p>
                        Sholat Dhuha berjamaah setiap pagi · Asmaul Husna &amp; Doa Belajar · Sholat Dhuhur berjamaah · Adab makan &amp; bersalaman 5S (Senyum, Salam, Sapa, Sopan, Santun).
                      </p>
                    </div>
                  </div>
                )}

                {/* Sub-Tab 3: Capaian Kelas I - VI */}
                {programTab === 'jenjang' && (
                  <div className="space-y-5">
                    <div className="flex items-center gap-2 text-[#0E2440] font-bold text-base">
                      <span className="w-2 h-2 rounded-full bg-[#123B66]" aria-hidden="true" />
                      <h3>Peta Capaian Belajar Fase A, B &amp; C (Kelas I – VI)</h3>
                    </div>

                    <div className="space-y-4">
                      {[
                        {
                          fase: 'Fase A · Kelas I & II',
                          judul: 'Fondasi Calistung Bermakna, BTAQ & Kemandirian',
                          poin: [
                            'Membaca lancar huruf Latin & Hijaiyah dengan metode menyenangkan.',
                            'Berhitung dasar kontekstual dan pembiasaan kemandirian merapikan perlengkapan sekolah.',
                            'Mengenal tata cara wudhu, gerakan sholat, dan doa sehari-hari.',
                          ],
                        },
                        {
                          fase: 'Fase B · Kelas III & IV',
                          judul: 'Literasi Aktif, Eksperimen Sains & Bahasa Harian',
                          poin: [
                            'Membaca pemahaman, menulis cerita pendek, dan pemecahan masalah matematika dasar.',
                            'Pengenalan kosakata harian Bahasa Arab & Bahasa Inggris serta praktik IPA sederhana.',
                            'Mengikuti latihan Pramuka Siaga untuk melatih kepemimpinan dan kerja sama regu.',
                          ],
                        },
                        {
                          fase: 'Fase C · Kelas V & VI',
                          judul: 'Pemantapan Prestasi KSM, Proyek P5 & Munaqosah',
                          poin: [
                            'Pendalaman numerasi, literasi sains KSM, dan penyusunan proyek kreatif P5-PPRA.',
                            'Ujian praktik ibadah fardhu & sunnah serta munaqosah kelulusan Juz 30.',
                            'Persiapan akademik mantap untuk melanjutkan ke MTs/SMP unggulan maupun pesantren.',
                          ],
                        },
                      ].map((blok) => (
                        <div
                          key={blok.fase}
                          className="rounded-2xl border border-[#DFE7E2] bg-[#F8FBFA] p-5 space-y-2.5"
                        >
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#1F6FA8]">
                            {blok.fase}
                          </p>
                          <h4 className="text-sm sm:text-base font-bold text-[#0E2440]">{blok.judul}</h4>
                          <ul className="space-y-1.5 text-xs text-slate-600">
                            {blok.poin.map((p, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#1F6FA8] shrink-0 mt-0.5" />
                                <span>{p}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sub-Tab 4: Ekstrakurikuler & Bakat */}
                {programTab === 'ekskul' && (
                  <div className="space-y-5">
                    <div className="flex items-center gap-2 text-[#0E2440] font-bold text-base">
                      <span className="w-2 h-2 rounded-full bg-[#123B66]" aria-hidden="true" />
                      <h3>Ekstrakurikuler &amp; Pengembangan Bakat Siswa</h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      {[
                        {
                          nama: 'Pramuka Siaga & Penggalang',
                          jadwal: 'Sabtu · 08:00 – 10:00 WIB',
                          ket: 'Melatih kemandirian, kecakapan tali-temali, PBB, dan kepedulian alam.',
                        },
                        {
                          nama: 'Klub Olimpiade Matematika & IPA (KSM)',
                          jadwal: 'Selasa & Kamis · 13:00 – 14:15 WIB',
                          ket: 'Pembinaan intensif siswa berbakat menghadapi ajang Kompetisi Sains Madrasah.',
                        },
                        {
                          nama: 'Seni Kaligrafi & Lukis Islami',
                          jadwal: 'Rabu · 13:00 – 14:00 WIB',
                          ket: 'Belajar kaidah khat Naskhi & dekorasi mushaf persiapan lomba PORSENI MI.',
                        },
                        {
                          nama: 'Hadroh, Qiroah & Dai Cilik',
                          jadwal: 'Jumat · 13:00 – 14:15 WIB',
                          ket: 'Mengasah keberanian tampil berdakwah, seni sholawat, dan tilawah Al-Qur’an.',
                        },
                        {
                          nama: 'Klub Literasi & Mading Sekolah',
                          jadwal: 'Kamis · 13:00 – 14:00 WIB',
                          ket: 'Menulis cerita teladan, puisi islami, dan menghias mading karya kelas.',
                        },
                        {
                          nama: 'Pencak Silat & Futsal Madrasah',
                          jadwal: 'Sabtu · 10:00 – 11:30 WIB',
                          ket: 'Pembinaan kebugaran jasmani, sportivitas, serta ketangkasan bela diri.',
                        },
                      ].map((eks) => (
                        <div
                          key={eks.nama}
                          className="rounded-2xl border border-[#DFE7E2] bg-[#F8FBFA] p-4 space-y-1.5"
                        >
                          <h4 className="text-sm font-bold text-[#0E2440]">{eks.nama}</h4>
                          <p className="text-[11px] font-semibold text-[#9A6B11] tabular-nums">{eks.jadwal}</p>
                          <p className="text-slate-600 leading-relaxed">{eks.ket}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sub-Tab 5: Jadwal Harian Santri */}
                {programTab === 'jadwal' && (
                  <div className="space-y-5">
                    <div className="flex items-center gap-2 text-[#0E2440] font-bold text-base">
                      <span className="w-2 h-2 rounded-full bg-[#123B66]" aria-hidden="true" />
                      <h3>Rangkaian Jadwal Harian Siswa Madrasah</h3>
                    </div>

                    <div className="divide-y divide-slate-100 rounded-2xl border border-[#DFE7E2] overflow-hidden">
                      {[
                        { waktu: '06:45 – 07:00', kegiatan: 'Penyambutan 5S Guru Piket di Gerbang Madrasah' },
                        { waktu: '07:00 – 07:45', kegiatan: 'Sholat Dhuha Berjamaah, Asmaul Husna & Halaqah Tahfidz' },
                        { waktu: '07:45 – 09:45', kegiatan: 'Kegiatan Belajar Mengajar Sesi 1 (PAI & Tematik)' },
                        { waktu: '09:45 – 10:15', kegiatan: 'Istirahat Sehat, Kudapan & Kunjungan Sudut Baca' },
                        { waktu: '10:15 – 11:45', kegiatan: 'Kegiatan Belajar Mengajar Sesi 2 (Matematika, IPAS & Bahasa)' },
                        { waktu: '11:45 – 12:30', kegiatan: 'Sholat Dhuhur Berjamaah di Masjid & Makan Siang Tertib' },
                        { waktu: '12:30 – 13:30', kegiatan: 'Penguatan Literasi / Ekstrakurikuler Pilihan (Kelas III–VI)' },
                      ].map((row) => (
                        <div
                          key={row.waktu}
                          className="p-3.5 sm:px-5 bg-white hover:bg-[#F8FBFA] flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs sm:text-sm"
                        >
                          <span className="font-bold text-[#123B66] tabular-nums shrink-0">{row.waktu} WIB</span>
                          <span className="text-slate-700 font-medium">{row.kegiatan}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bar Aksi Bawah Kartu */}
                <div className="mt-8 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleNavClick('beranda')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#DFE7E2] bg-[#F8FBFA] hover:bg-[#EDF6F2] text-[#0E2440] text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Home className="w-3.5 h-3.5 text-[#1F6FA8]" />
                    <span>Kembali ke Beranda</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setKategoriUnduhan('Kurikulum');
                      handleNavClick('unduhan');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#123B66] hover:bg-[#195A8C] text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
                  >
                    <FileDown className="w-3.5 h-3.5 text-[#F3C653]" />
                    <span>Unduh Silabus &amp; Panduan Kurikulum</span>
                  </button>
                </div>
              </div>

              {/* KOLOM KANAN (4 cols): Navigasi Program MI + PPDB Card + Helpdesk */}
              <aside className="lg:col-span-4 space-y-5">
                <div className="bg-white rounded-2xl border border-[#DFE7E2] p-4 sm:p-5 shadow-xs">
                  <div className="flex items-center gap-2 mb-3.5 pb-2.5 border-b border-slate-100">
                    <Compass className="w-4 h-4 text-[#123B66]" />
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0E2440]">
                      Navigasi Program MI
                    </h3>
                  </div>

                  <div className="space-y-1.5">
                    {(
                      [
                        { id: 'pilar', label: 'Empat Pilar Kurikulum', icon: BookOpen },
                        { id: 'tahfidz', label: 'Tahfidz & Ibadah Harian', icon: Sparkles },
                        { id: 'jenjang', label: 'Capaian Kelas I – VI', icon: GraduationCap },
                        { id: 'ekskul', label: 'Ekstrakurikuler & Bakat', icon: Award },
                        { id: 'jadwal', label: 'Jadwal Harian Santri', icon: Clock },
                      ] as const
                    ).map((navItem) => {
                      const NavIcon = navItem.icon;
                      const isActive = programTab === navItem.id;
                      return (
                        <button
                          key={navItem.id}
                          type="button"
                          onClick={() => setProgramTab(navItem.id)}
                          className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer active:scale-98 ${
                            isActive
                              ? 'bg-[#123B66] text-white font-bold shadow-xs'
                              : 'bg-[#F8FBFA] hover:bg-[#EDF6F2] text-[#0E2440] border border-transparent hover:border-[#DFE7E2]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <NavIcon
                              className={`w-4 h-4 ${isActive ? 'text-[#F3C653]' : 'text-slate-500'}`}
                            />
                            <span>{navItem.label}</span>
                          </div>
                          <ChevronRight
                            className={`w-3.5 h-3.5 ${isActive ? 'text-sky-200' : 'text-slate-400'}`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Banner PPDB Hijau Gelap */}
                <div className="rounded-2xl bg-gradient-to-br from-[#0D2A47] to-[#164C7A] text-white p-5 shadow-md border border-sky-800/40 space-y-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#F3C653]">
                    PPDB 2027/2028
                  </p>
                  <h3 className="text-base font-bold text-white leading-snug">
                    Pendaftaran Kelas 1 Dibuka
                  </h3>
                  <p className="text-xs text-sky-100/90 leading-relaxed">
                    Daftarkan putra-putri Anda di {sekolahInfo.nama_madrasah} dan pilih jalur Tahfidz, Prestasi, maupun Reguler.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveRole('ppdb')}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#EBB22E] hover:bg-[#d99f26] text-[#0E2440] text-xs font-extrabold flex items-center justify-between transition-all active:scale-95 cursor-pointer shadow-xs"
                  >
                    <span>Daftar PPDB Online</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Helpdesk Konsultasi Kurikulum */}
                <div className="bg-white rounded-2xl border border-[#DFE7E2] p-5 shadow-xs space-y-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#22A7E0]/15 text-[#1C7FB5] flex items-center justify-center shrink-0">
                      <MessageCircle className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#1F6FA8]">
                        Tanya Kurikulum
                      </p>
                      <h3 className="text-sm font-bold text-[#0E2440]">Konsultasi Akademik MI</h3>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Ingin menanyakan target hafalan, jam belajar kelas I, atau ekstrakurikuler? Hubungi panitia kami.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowWaModal(true)}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#22A7E0] hover:bg-[#1E93C4] text-white text-xs font-bold flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer shadow-xs"
                  >
                    <MessageCircle className="w-4 h-4 fill-white" />
                    <span>Chat WhatsApp</span>
                  </button>
                </div>
              </aside>
            </div>
          </section>
        </div>
      ) : activeView === 'karya_siswa' ? (
        /* ======================================================== */
        /* KONDISIONAL: TAMPILAN KARYA SISWA TERPISAH               */
        /* ======================================================== */
        <div className="flex-1 bg-[#F5F8F6]">
          {/* Header Banner Hijau Gelap Karya Siswa */}
          <section className="bg-gradient-to-r from-[#0B2038] via-[#123B66] to-[#164C7A] text-white border-b border-sky-900/50">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* Kiri Header */}
                <div className="lg:col-span-8 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#EBB22E] text-[#0E2440]">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>E-Portofolio Santri</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded bg-white/10 border border-white/15 text-sky-100">
                      Kreativitas Kelas I – VI
                    </span>
                  </div>

                  <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
                    Karya &amp; Inovasi Siswa Madrasah
                  </h1>
                  <p className="text-xs sm:text-sm text-sky-100/90 max-w-2xl">
                    Etalase rekam jejak kreativitas siswa-siswi {sekolahInfo.nama_madrasah} dalam seni kaligrafi islami, eksperimen sains KSM, buku cerita anak, dan proyek P5-PPRA.
                  </p>
                </div>

                {/* Kanan Header: Ringkasan Portofolio */}
                <div className="lg:col-span-4">
                  <div className="rounded-2xl bg-black/20 backdrop-blur-sm border border-white/15 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center gap-3 pb-2.5 border-b border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <Palette className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Koleksi Portofolio
                        </p>
                        <p className="text-sm font-bold text-white tabular-nums">
                          {KARYA_MI.length} Karya Siswa Terpilih
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pb-2.5 border-b border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <FlaskConical className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Bidang Kreativitas
                        </p>
                        <p className="text-sm font-bold text-white">
                          Kaligrafi · Sains · Literasi · Kriya
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <Award className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Apresiasi Lomba
                        </p>
                        <p className="text-sm font-bold text-white">
                          Juara PORSENI &amp; Finalis KSM
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Filter, Pencarian & Grid Karya Siswa */}
          <section className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-7">
            {/* Bar Filter Kategori & Kolom Pencarian */}
            <div className="bg-white rounded-2xl border border-[#DFE7E2] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none max-w-full pb-1 lg:pb-0">
                {(
                  ['Semua', 'Seni Kaligrafi', 'Sains & KSM', 'Literasi & Adab', 'Kriya & Robotik'] as const
                ).map((kat) => {
                  const isActive = kategoriKarya === kat;
                  return (
                    <button
                      key={kat}
                      type="button"
                      onClick={() => setKategoriKarya(kat)}
                      className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer active:scale-95 ${
                        isActive
                          ? 'bg-[#123B66] text-white shadow-xs'
                          : 'bg-[#F8FBFA] text-slate-600 hover:bg-[#EDF6F2] hover:text-[#0E2440] border border-[#DFE7E2]'
                      }`}
                    >
                      {kat === 'Semua' ? 'Semua Karya' : kat}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-72 shrink-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchKarya}
                  onChange={(e) => setSearchKarya(e.target.value)}
                  placeholder="Cari judul karya atau nama siswa..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#DFE7E2] bg-[#F8FBFA] focus:bg-white focus:border-sky-500 focus:outline-none text-xs text-[#0E2440] placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Daftar Kartu Karya Siswa */}
            {(() => {
              const q = searchKarya.trim().toLowerCase();
              const filteredKarya = KARYA_MI.filter((k) => {
                const matchKat = kategoriKarya === 'Semua' || k.kategori === kategoriKarya;
                const matchSearch =
                  !q ||
                  k.judul.toLowerCase().includes(q) ||
                  k.penyusun.toLowerCase().includes(q) ||
                  k.deskripsi.toLowerCase().includes(q) ||
                  k.kataKunci.toLowerCase().includes(q);
                return matchKat && matchSearch;
              });

              if (filteredKarya.length === 0) {
                return (
                  <div className="bg-white rounded-2xl border border-[#DFE7E2] p-10 text-center space-y-3">
                    <p className="text-sm font-bold text-[#0E2440]">
                      Tidak ditemukan karya siswa yang cocok dengan pencarian Anda.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setKategoriKarya('Semua');
                        setSearchKarya('');
                      }}
                      className="px-4 py-2 rounded-xl bg-[#123B66] text-white text-xs font-bold cursor-pointer hover:bg-[#195A8C]"
                    >
                      Tampilkan Semua Karya
                    </button>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {filteredKarya.map((karya) => {
                    const KaryaIcon =
                      karya.iconKey === 'kaligrafi'
                        ? Palette
                        : karya.iconKey === 'sains'
                        ? FlaskConical
                        : karya.iconKey === 'literasi'
                        ? BookOpen
                        : Sparkles;
                    return (
                      <article
                        key={karya.id}
                        className="rounded-2xl border border-[#DFE7E2] bg-white p-5 flex flex-col justify-between hover:border-sky-300 transition-colors shadow-2xs"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="w-8 h-8 rounded-lg bg-[#EDF6F2] text-[#123B66] flex items-center justify-center shrink-0">
                                <KaryaIcon className="w-4 h-4" />
                              </div>
                              <span className="text-xs font-bold text-[#1F6FA8] truncate">{karya.kategori}</span>
                            </div>
                          </div>

                          <p className="text-[11px] font-medium text-slate-500 tabular-nums mb-1.5">
                            {karya.periode}
                          </p>

                          <h3 className="text-[15px] font-bold text-[#0E2440] leading-snug mb-2">
                            {karya.judul}
                          </h3>

                          <p className="text-[11px] font-semibold text-[#9A6B11] bg-[#FDF8EC] border border-[#F3DFB0] rounded-lg px-2.5 py-1.5 mb-3">
                            {karya.sorotan}
                          </p>

                          <p className="text-xs text-slate-600 leading-relaxed mb-4">
                            {karya.deskripsi}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-slate-100 space-y-3">
                          <div>
                            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                              Penyusun Karya
                            </p>
                            <p className="text-xs font-bold text-[#0E2440] truncate">{karya.penyusun}</p>
                            <p className="text-[11px] text-slate-500 mt-1">{karya.kataKunci}</p>
                          </div>

                          <button
                            type="button"
                            onClick={() => setSelectedKarya(karya)}
                            className="w-full py-2 px-3 rounded-xl bg-[#F8FBFA] hover:bg-[#EDF6F2] border border-[#DFE7E2] text-[#0E2440] text-xs font-bold flex items-center justify-between transition-colors cursor-pointer"
                          >
                            <span>Detail Karya Siswa</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#1F6FA8]" />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              );
            })()}

            {/* Banner Ajakan & Navigasi Kembali */}
            <div className="rounded-2xl bg-gradient-to-r from-[#0D2A47] to-[#164C7A] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-sky-800/40">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#F3C653] mb-1">
                  Pengembangan Bakat &amp; Minat Santri
                </p>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Ingin Putra-Putri Anda Berkarya dan Berprestasi Bersama Kami?
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleNavClick('beranda')}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Kembali ke Beranda
                </button>
                <button
                  type="button"
                  onClick={() => setActiveRole('ppdb')}
                  className="px-4 py-2.5 rounded-xl bg-[#EBB22E] hover:bg-[#d99f26] text-[#0E2440] text-xs font-extrabold inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                >
                  <span>Daftar PPDB Online</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </section>
        </div>
      ) : activeView === 'berita' ? (
        /* ======================================================== */
        /* KONDISIONAL: TAMPILAN BERITA TERPISAH                    */
        /* ======================================================== */
        <div className="flex-1 bg-[#F5F8F6]">
          {/* Header Banner Hijau Gelap Berita Madrasah */}
          <section className="bg-gradient-to-r from-[#0B2038] via-[#123B66] to-[#164C7A] text-white border-b border-sky-900/50">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* Kiri Header */}
                <div className="lg:col-span-8 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#EBB22E] text-[#0E2440]">
                      <FileText className="w-3.5 h-3.5" />
                      <span>Pusat Informasi Madrasah</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded bg-white/10 border border-white/15 text-sky-100">
                      Warta &amp; Pengumuman Resmi
                    </span>
                  </div>

                  <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
                    Kabar &amp; Berita Madrasah
                  </h1>
                  <p className="text-xs sm:text-sm text-sky-100/90 max-w-2xl">
                    Liputan kegiatan belajar, prestasi santri, pengumuman akademik, serta informasi penerimaan peserta didik baru di {sekolahInfo.nama_madrasah}.
                  </p>
                </div>

                {/* Kanan Header: Ringkasan Berita & Agenda */}
                <div className="lg:col-span-4">
                  <div className="rounded-2xl bg-black/20 backdrop-blur-sm border border-white/15 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center gap-3 pb-2.5 border-b border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Arsip Publikasi
                        </p>
                        <p className="text-sm font-bold text-white tabular-nums">
                          {publishedBerita.length} Warta Madrasah Terbit
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pb-2.5 border-b border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <Award className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Kategori Liputan
                        </p>
                        <p className="text-sm font-bold text-white">
                          Pengumuman · Prestasi · Kegiatan · PPDB
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <Calendar className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Agenda Mendatang
                        </p>
                        <p className="text-sm font-bold text-white tabular-nums">
                          {agenda.length} Agenda Akademik Terjadwal
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Filter, Pencarian & Daftar Berita Lengkap */}
          <section className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-7">
            {/* Bar Filter Kategori & Kolom Pencarian */}
            <div className="bg-white rounded-2xl border border-[#DFE7E2] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none max-w-full pb-1 lg:pb-0">
                {['Semua', 'Pengumuman', 'Prestasi', 'Kegiatan', 'PPDB'].map((kat) => {
                  const isActive = kategoriBerita === kat;
                  return (
                    <button
                      key={kat}
                      type="button"
                      onClick={() => setKategoriBerita(kat)}
                      className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer active:scale-95 ${
                        isActive
                          ? 'bg-[#123B66] text-white shadow-xs'
                          : 'bg-[#F8FBFA] text-slate-600 hover:bg-[#EDF6F2] hover:text-[#0E2440] border border-[#DFE7E2]'
                      }`}
                    >
                      {kat === 'Semua' ? 'Semua Berita' : kat}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-72 shrink-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchBerita}
                  onChange={(e) => setSearchBerita(e.target.value)}
                  placeholder="Cari judul atau isi berita madrasah..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#DFE7E2] bg-[#F8FBFA] focus:bg-white focus:border-sky-500 focus:outline-none text-xs text-[#0E2440] placeholder:text-slate-400"
                />
              </div>
            </div>

            {(() => {
              const q = searchBerita.trim().toLowerCase();
              const beritaList = filteredBerita.filter((b) => {
                if (!q) return true;
                return (
                  b.judul.toLowerCase().includes(q) ||
                  b.ringkasan.toLowerCase().includes(q) ||
                  b.isi.toLowerCase().includes(q) ||
                  b.penulis.toLowerCase().includes(q) ||
                  b.kategori.toLowerCase().includes(q)
                );
              });

              if (beritaList.length === 0) {
                return (
                  <div className="bg-white rounded-2xl border border-[#DFE7E2] p-10 text-center space-y-3">
                    <p className="text-sm font-bold text-[#0E2440]">
                      Tidak ditemukan berita madrasah yang sesuai dengan filter atau pencarian Anda.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setKategoriBerita('Semua');
                        setSearchBerita('');
                      }}
                      className="px-4 py-2 rounded-xl bg-[#123B66] text-white text-xs font-bold cursor-pointer hover:bg-[#195A8C]"
                    >
                      Tampilkan Semua Berita
                    </button>
                  </div>
                );
              }

              const utama = beritaList[0];
              const lainnya = beritaList.slice(1);

              return (
                <div className="space-y-7">
                  {/* Headline Berita Utama */}
                  <article className="relative rounded-2xl overflow-hidden border border-[#DFE7E2] bg-[#0D2A47] min-h-[320px] sm:min-h-[380px] flex flex-col justify-end shadow-xs group">
                    <ImageWithFallback
                      src={utama.gambar_url}
                      alt={utama.judul}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#081527]/95 via-[#081527]/65 to-transparent" />
                    <div className="relative z-10 p-6 sm:p-8 text-white max-w-3xl">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-sky-200 mb-2.5">
                        <span className="px-2.5 py-0.5 rounded bg-[#EBB22E] text-[#0E2440] font-bold">
                          Sorotan Utama
                        </span>
                        <span className="font-semibold text-white">{utama.kategori}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{formatTanggalId(utama.tanggal)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{utama.penulis}</span>
                      </div>
                      <h2 className="font-serif text-2xl sm:text-3xl font-bold leading-snug text-white mb-3 [text-wrap:balance]">
                        {utama.judul}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-200 line-clamp-3 mb-5 leading-relaxed">
                        {utama.ringkasan}
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelectedBerita(utama)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EBB22E] hover:bg-[#d99f26] text-[#0E2440] text-xs font-extrabold transition-all active:scale-95 cursor-pointer"
                      >
                        <span>Baca Selengkapnya</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>

                  {/* Grid Berita Madrasah Lainnya */}
                  {lainnya.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                      {lainnya.map((item) => (
                        <article
                          key={item.id}
                          className="bg-white rounded-2xl border border-[#DFE7E2] overflow-hidden flex flex-col hover:border-sky-300 transition-colors shadow-2xs"
                        >
                          <div className="h-44 overflow-hidden bg-slate-100">
                            <ImageWithFallback
                              src={item.gambar_url}
                              alt={item.judul}
                              className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                            />
                          </div>
                          <div className="p-5 flex-1 flex flex-col">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                              <span className="font-bold text-[#1F6FA8] bg-[#EDF6F2] px-2 py-0.5 rounded-md">
                                {item.kategori}
                              </span>
                              <span className="tabular-nums">{formatTanggalId(item.tanggal)}</span>
                            </div>
                            <h3 className="text-base font-bold text-[#0E2440] leading-snug mb-2">
                              {item.judul}
                            </h3>
                            <p className="text-xs sm:text-[13px] text-slate-600 line-clamp-3 mb-4 flex-1 leading-relaxed">
                              {item.ringkasan}
                            </p>
                            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                              <span className="text-[11px] text-slate-500 truncate">{item.penulis}</span>
                              <button
                                type="button"
                                onClick={() => setSelectedBerita(item)}
                                className="text-xs font-bold text-[#123B66] hover:text-[#1D6CA4] inline-flex items-center gap-1 cursor-pointer shrink-0"
                              >
                                <span>Baca Berita</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Agenda Akademik Terdekat */}
            {agenda.length > 0 && (
              <div className="bg-white rounded-2xl border border-[#DFE7E2] p-5 sm:p-6 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#1F6FA8]">
                      Kalender Kegiatan Terdekat
                    </p>
                    <h3 className="font-serif text-xl font-bold text-[#0E2440]">
                      Agenda Penting Madrasah
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleNavClick('agenda')}
                    className="text-xs font-bold text-[#123B66] hover:underline inline-flex items-center gap-1 cursor-pointer self-start sm:self-auto"
                  >
                    <span>Lihat Halaman Agenda</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {agenda.slice(0, 6).map((ag) => {
                    const badge = formatAgendaBadge(ag.tanggal);
                    return (
                      <div
                        key={ag.id}
                        className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F8FBFA] border border-[#DFE7E2]"
                      >
                        <div className="w-11 h-12 rounded-lg bg-[#123B66] text-white flex flex-col items-center justify-center shrink-0">
                          <span className="text-sm font-extrabold leading-none tabular-nums">
                            {badge.day}
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-200 mt-0.5">
                            {badge.month}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#0E2440] leading-snug mb-1">
                            {ag.judul}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {ag.keterangan} · {ag.lokasi}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Banner Ajakan & Navigasi Kembali */}
            <div className="rounded-2xl bg-gradient-to-r from-[#0D2A47] to-[#164C7A] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-sky-800/40">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#F3C653] mb-1">
                  Informasi Resmi {sekolahInfo.nama_madrasah}
                </p>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Butuh Informasi PPDB atau Konsultasi Langsung dengan Tata Usaha?
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleNavClick('beranda')}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Kembali ke Beranda
                </button>
                <button
                  type="button"
                  onClick={() => setActiveRole('ppdb')}
                  className="px-4 py-2.5 rounded-xl bg-[#EBB22E] hover:bg-[#d99f26] text-[#0E2440] text-xs font-extrabold inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                >
                  <span>Daftar PPDB Online</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </section>
        </div>
      ) : activeView === 'agenda' ? (
        /* ======================================================== */
        /* KONDISIONAL: TAMPILAN AGENDA TERPISAH                    */
        /* ======================================================== */
        <div className="flex-1 bg-[#F5F8F6]">
          {/* Header Banner Hijau Gelap Agenda Madrasah */}
          <section className="bg-gradient-to-r from-[#0B2038] via-[#123B66] to-[#164C7A] text-white border-b border-sky-900/50">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#EBB22E] text-[#0E2440]">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Kalender Madrasah</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded bg-white/10 border border-white/15 text-sky-100">
                      Tahun Ajaran 2026/2027
                    </span>
                  </div>

                  <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
                    Agenda &amp; Jadwal Kegiatan Madrasah
                  </h1>
                  <p className="text-xs sm:text-sm text-sky-100/90 max-w-2xl">
                    Jadwal resmi kegiatan akademik, pembiasaan ibadah harian, peringatan hari besar Islam, serta pertemuan wali santri di {sekolahInfo.nama_madrasah}.
                  </p>
                </div>

                <div className="lg:col-span-4">
                  <div className="rounded-2xl bg-black/20 backdrop-blur-sm border border-white/15 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center gap-3 pb-2.5 border-b border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <Calendar className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Agenda Terjadwal
                        </p>
                        <p className="text-sm font-bold text-white tabular-nums">
                          {agenda.length} Agenda Mendatang
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pb-2.5 border-b border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <Clock className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Pembiasaan Pekanan
                        </p>
                        <p className="text-sm font-bold text-white">
                          Dhuha · Tahfidz · Pramuka
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <FileDown className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Dokumen Kalender
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setKategoriUnduhan('Kalender Akademik');
                            handleNavClick('unduhan');
                          }}
                          className="text-xs font-bold text-[#F3C653] hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Unduh Kalender Pendidikan</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Konten Utama Agenda */}
          <section className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-8">
            {/* Bar Filter Kategori & Pencarian Agenda */}
            <div className="bg-white rounded-2xl border border-[#DFE7E2] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none max-w-full pb-1 lg:pb-0">
                {(['Semua', 'Akademik', 'Keagamaan', 'PPDB & Kesiswaan'] as const).map((kat) => {
                  const isActive = kategoriAgenda === kat;
                  return (
                    <button
                      key={kat}
                      type="button"
                      onClick={() => setKategoriAgenda(kat)}
                      className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer active:scale-95 ${
                        isActive
                          ? 'bg-[#123B66] text-white shadow-xs'
                          : 'bg-[#F8FBFA] text-slate-600 hover:bg-[#EDF6F2] hover:text-[#0E2440] border border-[#DFE7E2]'
                      }`}
                    >
                      {kat === 'Semua' ? 'Semua Agenda' : kat}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-72 shrink-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchAgenda}
                  onChange={(e) => setSearchAgenda(e.target.value)}
                  placeholder="Cari nama agenda atau lokasi..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#DFE7E2] bg-[#F8FBFA] focus:bg-white focus:border-sky-500 focus:outline-none text-xs text-[#0E2440] placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Daftar Agenda Terdekat dari Sistem */}
            <div className="bg-white rounded-2xl border border-[#DFE7E2] p-5 sm:p-7 shadow-2xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#1F6FA8]">
                    Jadwal Terkini Madrasah
                  </p>
                  <h2 className="font-serif text-2xl font-bold text-[#0E2440]">
                    Agenda Penting &amp; Kegiatan Mendatang
                  </h2>
                </div>
                <span className="text-xs font-semibold text-slate-500 tabular-nums">
                  Menampilkan agenda terbaru
                </span>
              </div>

              {(() => {
                const q = searchAgenda.trim().toLowerCase();
                const filteredAg = agenda.filter((ag) => {
                  if (!q) return true;
                  return (
                    ag.judul.toLowerCase().includes(q) ||
                    ag.keterangan.toLowerCase().includes(q) ||
                    ag.lokasi.toLowerCase().includes(q)
                  );
                });

                if (filteredAg.length === 0) {
                  return (
                    <div className="rounded-xl bg-[#F8FBFA] border border-[#DFE7E2] p-8 text-center space-y-2.5">
                      <p className="text-sm font-bold text-[#0E2440]">
                        Tidak ada agenda terjadwal yang cocok dengan pencarian Anda.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setKategoriAgenda('Semua');
                          setSearchAgenda('');
                        }}
                        className="px-4 py-2 rounded-xl bg-[#123B66] text-white text-xs font-bold cursor-pointer"
                      >
                        Reset Pencarian Agenda
                      </button>
                    </div>
                  );
                }

                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredAg.map((ag) => {
                      const badge = formatAgendaBadge(ag.tanggal);
                      return (
                        <article
                          key={ag.id}
                          className="rounded-2xl border border-[#DFE7E2] bg-[#F8FBFA] p-5 flex items-start gap-4 hover:border-sky-300 transition-colors"
                        >
                          <div className="w-14 h-16 rounded-xl bg-[#0D2A47] text-white flex flex-col items-center justify-center shrink-0 tabular-nums shadow-xs">
                            <span className="text-lg font-extrabold leading-none">{badge.day}</span>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#F3C653] mt-1">
                              {badge.month}
                            </span>
                          </div>
                          <div className="min-w-0 space-y-1.5">
                            <p className="text-[11px] font-semibold text-[#1F6FA8]">
                              {formatTanggalId(ag.tanggal)}
                            </p>
                            <h3 className="text-sm font-bold text-[#0E2440] leading-snug">
                              {ag.judul}
                            </h3>
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {ag.keterangan}
                            </p>
                            <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1 pt-1">
                              <MapPin className="w-3.5 h-3.5 text-[#1F6FA8] shrink-0" />
                              <span className="truncate">{ag.lokasi}</span>
                            </p>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            {/* Agenda Rutin & Pembiasaan Santri */}
            <div className="bg-white rounded-2xl border border-[#DFE7E2] p-5 sm:p-7 shadow-2xs space-y-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#1F6FA8]">
                  Siklus Pekanan &amp; Bulanan
                </p>
                <h2 className="font-serif text-2xl font-bold text-[#0E2440]">
                  Agenda Rutin Pembiasaan Siswa
                </h2>
              </div>

              {(() => {
                const q = searchAgenda.trim().toLowerCase();
                const filteredRutin = AGENDA_RUTIN_MI.filter((item) => {
                  const matchKat = kategoriAgenda === 'Semua' || item.kategori === kategoriAgenda;
                  const matchQ =
                    !q ||
                    item.judul.toLowerCase().includes(q) ||
                    item.keterangan.toLowerCase().includes(q) ||
                    item.lokasi.toLowerCase().includes(q);
                  return matchKat && matchQ;
                });

                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredRutin.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-[#DFE7E2] bg-[#F8FBFA] p-5 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="px-2.5 py-1 rounded-lg bg-[#EDF6F2] text-[#123B66] text-[11px] font-bold">
                            {item.kategori}
                          </span>
                          <span className="text-[11px] font-semibold text-[#9A6B11]">
                            {item.jadwal}
                          </span>
                        </div>
                        <h3 className="text-[15px] font-bold text-[#0E2440]">{item.judul}</h3>
                        <p className="text-xs text-slate-600 leading-relaxed">{item.keterangan}</p>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1 pt-1">
                          <MapPin className="w-3.5 h-3.5 text-[#1F6FA8] shrink-0" />
                          <span>{item.lokasi}</span>
                        </p>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

            {/* Banner Ajakan & Navigasi Kembali */}
            <div className="rounded-2xl bg-gradient-to-r from-[#0D2A47] to-[#164C7A] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-sky-800/40">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#F3C653] mb-1">
                  Kalender Akademik Resmi
                </p>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Pantau Jadwal Lengkap atau Unduh Dokumen Kalender Pendidikan
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleNavClick('beranda')}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Kembali ke Beranda
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setKategoriUnduhan('Kalender Akademik');
                    handleNavClick('unduhan');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#EBB22E] hover:bg-[#d99f26] text-[#0E2440] text-xs font-extrabold inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                >
                  <span>Unduh Kalender</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </section>
        </div>
      ) : activeView === 'prestasi' ? (
        /* ======================================================== */
        /* KONDISIONAL: TAMPILAN PRESTASI TERPISAH                  */
        /* ======================================================== */
        <div className="flex-1 bg-[#F5F8F6]">
          {/* Header Banner Hijau Gelap Prestasi Madrasah */}
          <section className="bg-gradient-to-r from-[#0B2038] via-[#123B66] to-[#164C7A] text-white border-b border-sky-900/50">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#EBB22E] text-[#0E2440]">
                      <Award className="w-3.5 h-3.5" />
                      <span>Rekam Jejak Keunggulan</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded bg-white/10 border border-white/15 text-sky-100">
                      Akademik · Tahfidz · Non-Akademik
                    </span>
                  </div>

                  <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
                    Prestasi &amp; Penghargaan Santri
                  </h1>
                  <p className="text-xs sm:text-sm text-sky-100/90 max-w-2xl">
                    Pencapaian membanggakan peserta didik {sekolahInfo.nama_madrasah} dalam ajang Kompetisi Sains Madrasah (KSM), PORSENI, MTQ Pelajar, dan program unggulan tahfidz.
                  </p>
                </div>

                <div className="lg:col-span-4">
                  <div className="rounded-2xl bg-black/20 backdrop-blur-sm border border-white/15 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center gap-3 pb-2.5 border-b border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <Award className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Torehan Penghargaan
                        </p>
                        <p className="text-sm font-bold text-white tabular-nums">
                          {PRESTASI_MI.length} Piagam &amp; Kejuaraan Pilihan
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pb-2.5 border-b border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <Star className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Ajang Kompetisi
                        </p>
                        <p className="text-sm font-bold text-white">
                          KSM · MHQ / MTQ · PORSENI · Pramuka
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Status Lembaga
                        </p>
                        <p className="text-sm font-bold text-white">
                          {sekolahInfo.akreditasi}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Konten Utama Prestasi */}
          <section className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-8">
            {/* Bar Filter Kategori & Pencarian Prestasi */}
            <div className="bg-white rounded-2xl border border-[#DFE7E2] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none max-w-full pb-1 lg:pb-0">
                {(['Semua', 'KSM & Sains', 'Tahfidz & MTQ', 'PORSENI & Seni', 'Kelembagaan'] as const).map((kat) => {
                  const isActive = kategoriPrestasi === kat;
                  return (
                    <button
                      key={kat}
                      type="button"
                      onClick={() => setKategoriPrestasi(kat)}
                      className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer active:scale-95 ${
                        isActive
                          ? 'bg-[#123B66] text-white shadow-xs'
                          : 'bg-[#F8FBFA] text-slate-600 hover:bg-[#EDF6F2] hover:text-[#0E2440] border border-[#DFE7E2]'
                      }`}
                    >
                      {kat === 'Semua' ? 'Semua Prestasi' : kat}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-72 shrink-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchPrestasi}
                  onChange={(e) => setSearchPrestasi(e.target.value)}
                  placeholder="Cari nama lomba atau peraih prestasi..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#DFE7E2] bg-[#F8FBFA] focus:bg-white focus:border-sky-500 focus:outline-none text-xs text-[#0E2440] placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Grid Daftar Prestasi Santri */}
            {(() => {
              const q = searchPrestasi.trim().toLowerCase();
              const filteredPres = PRESTASI_MI.filter((p) => {
                const matchKat = kategoriPrestasi === 'Semua' || p.kategori === kategoriPrestasi;
                const matchQ =
                  !q ||
                  p.judul.toLowerCase().includes(q) ||
                  p.peraih.toLowerCase().includes(q) ||
                  p.peringkat.toLowerCase().includes(q) ||
                  p.deskripsi.toLowerCase().includes(q);
                return matchKat && matchQ;
              });

              if (filteredPres.length === 0) {
                return (
                  <div className="bg-white rounded-2xl border border-[#DFE7E2] p-10 text-center space-y-3">
                    <p className="text-sm font-bold text-[#0E2440]">
                      Tidak ditemukan catatan prestasi yang cocok dengan pencarian Anda.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setKategoriPrestasi('Semua');
                        setSearchPrestasi('');
                      }}
                      className="px-4 py-2 rounded-xl bg-[#123B66] text-white text-xs font-bold cursor-pointer"
                    >
                      Tampilkan Semua Prestasi
                    </button>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                  {filteredPres.map((p) => (
                    <article
                      key={p.id}
                      className="bg-white rounded-2xl border border-[#DFE7E2] p-5 flex flex-col justify-between hover:border-sky-300 transition-colors shadow-2xs"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className="px-2.5 py-1 rounded-lg bg-[#FDF8EC] border border-[#F3DFB0] text-[#9A6B11] text-[11px] font-extrabold">
                            {p.peringkat}
                          </span>
                          <span className="text-[11px] font-semibold text-[#1F6FA8]">
                            {p.tingkat} · {p.tahun}
                          </span>
                        </div>
                        <p className="text-[11px] font-semibold text-slate-500 mb-1">
                          {p.kategori}
                        </p>
                        <h3 className="text-[15px] font-bold text-[#0E2440] leading-snug mb-2">
                          {p.judul}
                        </h3>
                        <p className="text-xs text-slate-600 leading-relaxed mb-4">
                          {p.deskripsi}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 space-y-1.5">
                        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                          Peraih Prestasi
                        </p>
                        <p className="text-xs font-bold text-[#0E2440]">{p.peraih}</p>
                        <p className="text-[11px] text-slate-500">Pembina: {p.pembimbing}</p>
                      </div>
                    </article>
                  ))}
                </div>
              );
            })()}

            {/* Liputan Berita Prestasi Madrasah */}
            {(() => {
              const beritaPrestasi = publishedBerita.filter((b) => b.kategori === 'Prestasi');
              if (beritaPrestasi.length === 0) return null;
              return (
                <div className="bg-white rounded-2xl border border-[#DFE7E2] p-5 sm:p-7 shadow-2xs space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#1F6FA8]">
                        Warta Kejuaraan Resmi
                      </p>
                      <h2 className="font-serif text-2xl font-bold text-[#0E2440]">
                        Berita Prestasi Santri Terbaru
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleNavClick('berita')}
                      className="text-xs font-bold text-[#123B66] hover:underline inline-flex items-center gap-1 cursor-pointer self-start sm:self-auto"
                    >
                      <span>Buka Semua Berita</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {beritaPrestasi.map((item) => (
                      <article
                        key={item.id}
                        className="rounded-2xl border border-[#DFE7E2] bg-[#F8FBFA] overflow-hidden flex flex-col hover:border-sky-300 transition-colors"
                      >
                        <div className="h-40 overflow-hidden bg-slate-100">
                          <ImageWithFallback
                            src={item.gambar_url}
                            alt={item.judul}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-4 sm:p-5 flex-1 flex flex-col">
                          <p className="text-[11px] font-semibold text-[#1F6FA8] mb-1.5 tabular-nums">
                            {item.kategori} · {formatTanggalId(item.tanggal)}
                          </p>
                          <h3 className="text-sm font-bold text-[#0E2440] leading-snug mb-2">
                            {item.judul}
                          </h3>
                          <p className="text-xs text-slate-600 line-clamp-2 mb-4 flex-1 leading-relaxed">
                            {item.ringkasan}
                          </p>
                          <button
                            type="button"
                            onClick={() => setSelectedBerita(item)}
                            className="text-xs font-bold text-[#123B66] hover:text-[#1D6CA4] inline-flex items-center gap-1 cursor-pointer self-start"
                          >
                            <span>Baca Liputan</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Banner Ajakan */}
            <div className="rounded-2xl bg-gradient-to-r from-[#0D2A47] to-[#164C7A] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-sky-800/40">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#F3C653] mb-1">
                  Pembinaan Bakat &amp; Olimpiade MI
                </p>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Kembangkan Potensi Akademik dan Tahfidz Ananda Bersama Kami
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleNavClick('beranda')}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Kembali ke Beranda
                </button>
                <button
                  type="button"
                  onClick={() => setActiveRole('ppdb')}
                  className="px-4 py-2.5 rounded-xl bg-[#EBB22E] hover:bg-[#d99f26] text-[#0E2440] text-xs font-extrabold inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                >
                  <span>Daftar PPDB Online</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </section>
        </div>
      ) : activeView === 'galeri' ? (
        /* ======================================================== */
        /* KONDISIONAL: TAMPILAN GALERI TERPISAH                    */
        /* ======================================================== */
        <div className="flex-1 bg-[#F5F8F6]">
          {/* Header Banner Hijau Gelap Galeri Madrasah */}
          <section className="bg-gradient-to-r from-[#0B2038] via-[#123B66] to-[#164C7A] text-white border-b border-sky-900/50">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#EBB22E] text-[#0E2440]">
                      <Images className="w-3.5 h-3.5" />
                      <span>Dokumentasi &amp; Momen</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded bg-white/10 border border-white/15 text-sky-100">
                      Arsip Visual Madrasah
                    </span>
                  </div>

                  <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
                    Galeri Kegiatan Siswa &amp; Santri
                  </h1>
                  <p className="text-xs sm:text-sm text-sky-100/90 max-w-2xl">
                    Rekaman aktivitas belajar aktif, halaqah tahfidz Al-Qur&apos;an, latihan Pramuka Siaga/Penggalang, pembinaan olimpiade KSM, serta sarana pendidikan {sekolahInfo.nama_madrasah}.
                  </p>
                </div>

                <div className="lg:col-span-4">
                  <div className="rounded-2xl bg-black/20 backdrop-blur-sm border border-white/15 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center gap-3 pb-2.5 border-b border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <Images className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Koleksi Dokumentasi
                        </p>
                        <p className="text-sm font-bold text-white tabular-nums">
                          {GALERI_LENGKAP_MI.length} Foto Kegiatan Madrasah
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pb-2.5 border-b border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <Sparkles className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Ruang Liputan
                        </p>
                        <p className="text-sm font-bold text-white">
                          Tahfidz · Pramuka · KSM · Fasilitas
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <Search className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Pratinjau Interaktif
                        </p>
                        <p className="text-sm font-bold text-white">
                          Klik Foto untuk Detail &amp; Cerita
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Featured Galeri Showcase (Slide Otomatis & Manual di Bagian Atas Halaman) */}
          {GALERI_LENGKAP_MI.length > 0 && (
            <section className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-8 pb-2">
              <div className="mb-4">
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#0E2440] tracking-tight">
                  Sorotan Momen Utama Madrasah
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Geser otomatis atau gunakan tombol panah untuk meninjau dokumentasi pilihan
                </p>
              </div>

              <div
                className="group relative h-[340px] sm:h-[420px] lg:h-[480px] rounded-2xl overflow-hidden border border-[#DFE7E2] shadow-sm bg-[#0D2A47] select-none"
                onMouseEnter={() => setIsTopHovered(true)}
                onMouseLeave={() => setIsTopHovered(false)}
              >
                <AnimatePresence initial={false} custom={topGalleryDir} mode="sync">
                  <motion.div
                    key={currentTopFoto.id}
                    custom={topGalleryDir}
                    variants={heroSlideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    drag={GALERI_LENGKAP_MI.length > 1 ? 'x' : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.18}
                    onDragEnd={(_, info) => {
                      if (info.offset.x < -45 || info.velocity.x < -280) {
                        nextTopSlide();
                      } else if (info.offset.x > 45 || info.velocity.x > 280) {
                        prevTopSlide();
                      }
                    }}
                    className="absolute inset-0 cursor-grab active:cursor-grabbing will-change-transform"
                  >
                    <ImageWithFallback
                      src={currentTopFoto.gambar}
                      alt={currentTopFoto.judul}
                      className="w-full h-full object-cover pointer-events-none"
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Scrim Gradien Overlay */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#091829]/95 via-[#091829]/35 to-[#091829]/15 z-[1]" />

                {/* Kategori di Kiri Atas */}
                <div className="absolute top-4 left-4 z-10 bg-[#091829]/75 backdrop-blur-md border border-white/20 rounded-xl px-3 py-1.5 text-white flex items-center gap-2">
                  <span className="text-xs font-bold text-[#F3C653]">
                    {String(safeTopIdx + 1).padStart(2, '0')} / {String(GALERI_LENGKAP_MI.length).padStart(2, '0')}
                  </span>
                  <span className="text-white/30" aria-hidden="true">·</span>
                  <span className="text-xs font-semibold text-sky-100">{currentTopFoto.kategori}</span>
                </div>

                {/* Tombol Panah Kiri & Kanan */}
                {GALERI_LENGKAP_MI.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={prevTopSlide}
                      aria-label="Sorotan galeri sebelumnya"
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-[#091829]/65 hover:bg-[#091829]/95 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shadow-lg transition-all duration-150 hover:scale-105 active:scale-95 cursor-pointer opacity-85 sm:opacity-70 sm:group-hover:opacity-100"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={nextTopSlide}
                      aria-label="Sorotan galeri berikutnya"
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-[#091829]/65 hover:bg-[#091829]/95 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shadow-lg transition-all duration-150 hover:scale-105 active:scale-95 cursor-pointer opacity-85 sm:opacity-70 sm:group-hover:opacity-100"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}

                {/* Keterangan Detail di Bagian Bawah Slide */}
                <div className="absolute bottom-0 inset-x-0 z-10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentTopFoto.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="min-w-0 space-y-1 max-w-2xl"
                    >
                      <p className="text-xs font-semibold text-[#F3C653]">
                        {currentTopFoto.kegiatan} · {currentTopFoto.tanggal}
                      </p>
                      <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
                        {currentTopFoto.judul}
                      </h3>
                      <p className="text-xs sm:text-sm text-sky-100/90 line-clamp-2">
                        {currentTopFoto.deskripsi}
                      </p>
                    </motion.div>
                  </AnimatePresence>

                  <button
                    type="button"
                    onClick={() => openGalleryModal(currentTopFoto, GALERI_LENGKAP_MI)}
                    className="shrink-0 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-[#091829] text-xs font-extrabold shadow-md flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                  >
                    <span>Buka Tampilan Penuh</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Filter & Grid Galeri Foto Lengkap */}
          <section className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-7">
            {/* Bar Filter Kategori & Kolom Pencarian */}
            <div className="bg-white rounded-2xl border border-[#DFE7E2] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none max-w-full pb-1 lg:pb-0">
                {(
                  ['Semua', 'Tahfidz & Ibadah', 'Ekstrakurikuler', 'Olimpiade & Sains', 'Sarana Belajar'] as const
                ).map((kat) => {
                  const isActive = kategoriGaleri === kat;
                  return (
                    <button
                      key={kat}
                      type="button"
                      onClick={() => setKategoriGaleri(kat)}
                      className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer active:scale-95 ${
                        isActive
                          ? 'bg-[#123B66] text-white shadow-xs'
                          : 'bg-[#F8FBFA] text-slate-600 hover:bg-[#EDF6F2] hover:text-[#0E2440] border border-[#DFE7E2]'
                      }`}
                    >
                      {kat === 'Semua' ? 'Semua Foto' : kat}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-72 shrink-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchGaleri}
                  onChange={(e) => setSearchGaleri(e.target.value)}
                  placeholder="Cari dokumentasi kegiatan..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#DFE7E2] bg-[#F8FBFA] focus:bg-white focus:border-sky-500 focus:outline-none text-xs text-[#0E2440] placeholder:text-slate-400"
                />
              </div>
            </div>

            {(() => {
              const q = searchGaleri.trim().toLowerCase();
              const filteredFoto = GALERI_LENGKAP_MI.filter((f) => {
                const matchKat = kategoriGaleri === 'Semua' || f.kategori === kategoriGaleri;
                const matchQ =
                  !q ||
                  f.judul.toLowerCase().includes(q) ||
                  f.kegiatan.toLowerCase().includes(q) ||
                  f.deskripsi.toLowerCase().includes(q);
                return matchKat && matchQ;
              });

              if (filteredFoto.length === 0) {
                return (
                  <div className="bg-white rounded-2xl border border-[#DFE7E2] p-10 text-center space-y-3">
                    <p className="text-sm font-bold text-[#0E2440]">
                      Tidak ditemukan dokumentasi foto yang cocok dengan pencarian Anda.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setKategoriGaleri('Semua');
                        setSearchGaleri('');
                      }}
                      className="px-4 py-2 rounded-xl bg-[#123B66] text-white text-xs font-bold cursor-pointer"
                    >
                      Tampilkan Semua Foto
                    </button>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {filteredFoto.map((foto) => (
                    <article
                      key={foto.id}
                      className="group bg-white rounded-2xl border border-[#DFE7E2] overflow-hidden flex flex-col hover:border-sky-300 transition-colors shadow-2xs"
                    >
                      <button
                        type="button"
                        onClick={() => openGalleryModal(foto, filteredFoto)}
                        className="relative aspect-[4/3] overflow-hidden bg-[#0D2A47] text-left cursor-pointer"
                      >
                        <ImageWithFallback
                          src={foto.gambar}
                          alt={foto.judul}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#081527]/85 via-transparent to-transparent" />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/55 backdrop-blur-xs text-[10px] font-bold text-[#F3C653]">
                          {foto.kategori}
                        </span>
                      </button>

                      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <p className="text-[11px] font-semibold text-[#1F6FA8] mb-1">
                            {foto.kegiatan} · {foto.tanggal}
                          </p>
                          <h3 className="text-sm font-bold text-[#0E2440] leading-snug mb-2">
                            {foto.judul}
                          </h3>
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
                            {foto.deskripsi}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => openGalleryModal(foto, filteredFoto)}
                          className="w-full py-2 px-3 rounded-xl bg-[#F8FBFA] hover:bg-[#EDF6F2] border border-[#DFE7E2] text-[#0E2440] text-xs font-bold flex items-center justify-between transition-colors cursor-pointer"
                        >
                          <span>Lihat Foto Penuh</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#1F6FA8]" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              );
            })()}

            {/* Banner Ajakan & Navigasi Kembali */}
            <div className="rounded-2xl bg-gradient-to-r from-[#0D2A47] to-[#164C7A] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-sky-800/40">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#F3C653] mb-1">
                  Kunjungan Langsung Madrasah
                </p>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Ingin Melihat Lingkungan Belajar &amp; Fasilitas Kami Secara Langsung?
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleNavClick('beranda')}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Kembali ke Beranda
                </button>
                <button
                  type="button"
                  onClick={() => setShowWaModal(true)}
                  className="px-4 py-2.5 rounded-xl bg-[#EBB22E] hover:bg-[#d99f26] text-[#0E2440] text-xs font-extrabold inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                >
                  <span>Jadwalkan Kunjungan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </section>
        </div>
      ) : activeView === 'fasilitas' ? (
        /* ======================================================== */
        /* KONDISIONAL: TAMPILAN FASILITAS TERPISAH                 */
        /* ======================================================== */
        <div className="flex-1 bg-[#F5F8F6]">
          {/* Header Banner Hijau Gelap Fasilitas Madrasah */}
          <section className="bg-gradient-to-r from-[#0B2038] via-[#123B66] to-[#164C7A] text-white border-b border-sky-900/50">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#EBB22E] text-[#0E2440]">
                      <Building2 className="w-3.5 h-3.5" />
                      <span>Lingkungan Belajar Kondusif</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded bg-white/10 border border-white/15 text-sky-100">
                      Sarana &amp; Prasarana Madrasah
                    </span>
                  </div>

                  <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
                    Sarana &amp; Fasilitas Madrasah
                  </h1>
                  <p className="text-xs sm:text-sm text-sky-100/90 max-w-2xl">
                    Lingkungan belajar aman, bersih, ramah anak, dan dilengkapi ruang ibadah serta sudut literasi untuk mendukung tumbuh kembang siswa {sekolahInfo.nama_madrasah}.
                  </p>
                </div>

                <div className="lg:col-span-4">
                  <div className="rounded-2xl bg-black/20 backdrop-blur-sm border border-white/15 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center gap-3 pb-2.5 border-b border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Sarana Terpadu
                        </p>
                        <p className="text-sm font-bold text-white tabular-nums">
                          {FASILITAS_LENGKAP_MI.length} Fasilitas Utama Kampus
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pb-2.5 border-b border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <Users className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Standar Rombel Nyaman
                        </p>
                        <p className="text-sm font-bold text-white">
                          Maksimal 28 Siswa per Kelas
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Kenyamanan &amp; Keamanan
                        </p>
                        <p className="text-sm font-bold text-white">
                          Lingkungan Madrasah Ramah Anak
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Filter & Grid Fasilitas Lengkap */}
          <section className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-7">
            <div className="bg-white rounded-2xl border border-[#DFE7E2] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none max-w-full pb-1 lg:pb-0">
                {(
                  ['Semua', 'Ruang Belajar', 'Ibadah & Karakter', 'Literasi & Sains', 'Penunjang & Olahraga'] as const
                ).map((kat) => {
                  const isActive = kategoriFasilitas === kat;
                  return (
                    <button
                      key={kat}
                      type="button"
                      onClick={() => setKategoriFasilitas(kat)}
                      className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer active:scale-95 ${
                        isActive
                          ? 'bg-[#123B66] text-white shadow-xs'
                          : 'bg-[#F8FBFA] text-slate-600 hover:bg-[#EDF6F2] hover:text-[#0E2440] border border-[#DFE7E2]'
                      }`}
                    >
                      {kat === 'Semua' ? 'Semua Fasilitas' : kat}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-72 shrink-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchFasilitas}
                  onChange={(e) => setSearchFasilitas(e.target.value)}
                  placeholder="Cari nama ruang atau fasilitas..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#DFE7E2] bg-[#F8FBFA] focus:bg-white focus:border-sky-500 focus:outline-none text-xs text-[#0E2440] placeholder:text-slate-400"
                />
              </div>
            </div>

            {(() => {
              const q = searchFasilitas.trim().toLowerCase();
              const filteredFas = FASILITAS_LENGKAP_MI.filter((f) => {
                const matchKat = kategoriFasilitas === 'Semua' || f.kelompok === kategoriFasilitas;
                const matchQ =
                  !q ||
                  f.nama.toLowerCase().includes(q) ||
                  f.kategori.toLowerCase().includes(q) ||
                  f.deskripsi.toLowerCase().includes(q) ||
                  f.sorotan.toLowerCase().includes(q);
                return matchKat && matchQ;
              });

              if (filteredFas.length === 0) {
                return (
                  <div className="bg-white rounded-2xl border border-[#DFE7E2] p-10 text-center space-y-3">
                    <p className="text-sm font-bold text-[#0E2440]">
                      Tidak ditemukan fasilitas yang cocok dengan filter atau pencarian Anda.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setKategoriFasilitas('Semua');
                        setSearchFasilitas('');
                      }}
                      className="px-4 py-2 rounded-xl bg-[#123B66] text-white text-xs font-bold cursor-pointer"
                    >
                      Tampilkan Semua Fasilitas
                    </button>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredFas.map((fas) => (
                    <article
                      key={fas.id}
                      className="rounded-2xl border border-[#DFE7E2] bg-white overflow-hidden flex flex-col hover:border-sky-300 transition-colors shadow-2xs"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                        <ImageWithFallback
                          src={fas.gambar}
                          alt={fas.nama}
                          className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/55 backdrop-blur-xs text-[10px] font-bold text-[#F3C653]">
                          {fas.kelompok}
                        </span>
                        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-white/90 text-[#0E2440] text-[10px] font-bold tabular-nums">
                          {fas.kapasitas}
                        </span>
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <p className="text-[11px] font-semibold text-[#1F6FA8] mb-1">{fas.kategori}</p>
                          <h3 className="text-base font-bold text-[#0E2440] mb-2">{fas.nama}</h3>
                          <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed mb-4">
                            {fas.deskripsi}
                          </p>
                        </div>
                        <div className="pt-3 border-t border-slate-100 space-y-3">
                          <p className="text-[11px] font-medium text-slate-500">{fas.sorotan}</p>
                          <button
                            type="button"
                            onClick={() => setSelectedFacility(fas)}
                            className="w-full py-2 px-3 rounded-xl bg-[#F8FBFA] hover:bg-[#EDF6F2] border border-[#DFE7E2] text-[#0E2440] text-xs font-bold flex items-center justify-between transition-colors cursor-pointer"
                          >
                            <span>Lihat Detail Fasilitas</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#1F6FA8]" />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              );
            })()}

            {/* Banner Ajakan & Navigasi Kembali */}
            <div className="rounded-2xl bg-gradient-to-r from-[#0D2A47] to-[#164C7A] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-sky-800/40">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#F3C653] mb-1">
                  Survei Lingkungan Belajar
                </p>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Silakan Berkunjung Langsung ke Kampus {sekolahInfo.nama_madrasah}
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleNavClick('beranda')}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Kembali ke Beranda
                </button>
                <button
                  type="button"
                  onClick={() => setShowWaModal(true)}
                  className="px-4 py-2.5 rounded-xl bg-[#EBB22E] hover:bg-[#d99f26] text-[#0E2440] text-xs font-extrabold inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                >
                  <span>Hubungi Tata Usaha</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </section>
        </div>
      ) : activeView === 'ppdb' ? (
        /* ======================================================== */
        /* KONDISIONAL: TAMPILAN PPDB TERPISAH                      */
        /* ======================================================== */
        <div className="flex-1 bg-[#F5F8F6]">
          {/* Header Banner Hijau Gelap PPDB Online */}
          <section className="bg-gradient-to-r from-[#0B2038] via-[#123B66] to-[#164C7A] text-white border-b border-sky-900/50">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#EBB22E] text-[#0E2440]">
                      <FilePenLine className="w-3.5 h-3.5" />
                      <span>Penerimaan Santri Baru 2027/2028</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded bg-white/10 border border-white/15 text-sky-100">
                      Gelombang 1 Dibuka
                    </span>
                  </div>

                  <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
                    Informasi &amp; Pendaftaran PPDB Online
                  </h1>
                  <p className="text-xs sm:text-sm text-sky-100/90 max-w-2xl">
                    Panduan lengkap jadwal gelombang pendaftaran, persyaratan berkas calon siswa kelas I, jalur beasiswa tahfidz/afirmasi, dan formulir daring resmi {sekolahInfo.nama_madrasah}.
                  </p>
                </div>

                <div className="lg:col-span-4">
                  <div className="rounded-2xl bg-black/20 backdrop-blur-sm border border-white/15 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center gap-3 pb-2.5 border-b border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <Users className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Pendaftar Tercatat
                        </p>
                        <p className="text-sm font-bold text-white tabular-nums">
                          {ppdbPendaftar.length} Calon Siswa Baru
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pb-2.5 border-b border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <GraduationCap className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Daya Tampung Kelas I
                        </p>
                        <p className="text-sm font-bold text-white">
                          2 Rombel (Kelas 1A &amp; 1B)
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <Phone className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Hotline Panitia PPDB
                        </p>
                        <p className="text-sm font-bold text-white tabular-nums">
                          {sekolahInfo.telepon}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Konten Utama PPDB Terpisah */}
          <section className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-8">
            {/* Callout Aksi Cepat Pendaftaran */}
            <div className="rounded-3xl bg-gradient-to-br from-[#0D2A47] via-[#123B66] to-[#164C7A] text-white p-6 sm:p-8 shadow-md border border-sky-800/40">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7 space-y-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#F3C653]">
                    Pendaftaran Daring Resmi
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white leading-snug">
                    Daftarkan Putra-Putri Anda Secara Online, Cepat &amp; Terverifikasi
                  </h2>
                  <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed">
                    Setelah mengisi formulir daring dan mengunggah berkas, orang tua akan langsung memperoleh Nomor Registrasi dan Bukti Pendaftaran resmi yang dapat dipantau status seleksinya kapan saja.
                  </p>
                </div>

                <div className="lg:col-span-5 flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveRole('ppdb')}
                    className="w-full py-3.5 px-5 rounded-xl bg-[#EBB22E] hover:bg-[#d99f26] text-[#0E2440] text-sm font-extrabold flex items-center justify-between gap-2 transition-all active:scale-95 cursor-pointer shadow-sm"
                  >
                    <div className="text-left">
                      <span className="block leading-tight">Isi Formulir PPDB Online Sekarang</span>
                      <span className="block text-[11px] font-semibold text-[#0E2440]/80">
                        Buka Portal Formulir &amp; Cek Status Pendaftar
                      </span>
                    </div>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setShowWaModal(true)}
                      className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4 text-[#22A7E0]" />
                      <span>Chat Panitia</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setKategoriUnduhan('Brosur');
                        handleNavClick('unduhan');
                      }}
                      className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <FileDown className="w-4 h-4 text-[#F3C653]" />
                      <span>Unduh Brosur</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Daftar Gelombang & Sisa Kuota Langsung */}
            <div className="space-y-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#1F6FA8]">
                  Jadwal &amp; Kuota Penerimaan
                </p>
                <h2 className="font-serif text-2xl font-bold text-[#0E2440]">
                  Gelombang Pendaftaran PPDB 2027/2028
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {ppdbGelombang.map((gel) => {
                  const terpakai = ppdbPendaftar.filter(
                    (p) => p.gelombang_id === gel.id && p.status_seleksi !== 'Ditolak'
                  ).length;
                  const sisa = Math.max(0, gel.kuota_total - terpakai);
                  const isOpen = gel.status === 'Dibuka';
                  const fallbackImg =
                    gel.gambar ||
                    (gel.kode === 'G1'
                      ? '/src/assets/images/mi_ppdb_poster_1796119500473.jpg'
                      : gel.kode === 'G2'
                      ? '/src/assets/images/hero_madrasah_campus_1796029076128.jpg'
                      : '/src/assets/images/news_tahfidz_ceremony_1796029076247.jpg');

                  return (
                      <div
                        key={gel.id}
                        className={`rounded-2xl border overflow-hidden transition-all flex flex-col justify-between shadow-xs ${
                          isOpen
                            ? 'bg-white border-sky-400 shadow-sm ring-1 ring-sky-200'
                            : 'bg-white border-[#DFE7E2]'
                        }`}
                      >
                        <div>
                          {/* Banner Gelombang PPDB */}
                          <div className="relative aspect-[16/9] w-full bg-[#0D2A47] overflow-hidden">
                            <img
                              src={fallbackImg}
                              alt={gel.nama}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                            <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded bg-sky-600/95 text-white text-[11px] font-bold shadow-xs">
                                {gel.kode}
                              </span>
                              <span className="px-2 py-0.5 rounded bg-black/60 text-amber-300 text-[10px] font-semibold border border-white/20">
                                {gel.jalur}
                              </span>
                            </div>
                            <div className="absolute top-2.5 right-2.5">
                              <StatusBadge
                                label={gel.status}
                                tone={isOpen ? 'sky' : gel.status === 'Akan Datang' ? 'amber' : 'slate'}
                              />
                            </div>
                            <div className="absolute bottom-2 left-2.5 right-2.5 text-white">
                              <h3 className="text-xs sm:text-sm font-bold truncate drop-shadow-sm">{gel.nama}</h3>
                            </div>
                          </div>

                          <div className="p-4 sm:p-5">
                            <p className="text-xs text-slate-500 tabular-nums mb-2 font-medium flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{formatTanggalId(gel.tanggal_buka)} s.d. {formatTanggalId(gel.tanggal_tutup)}</span>
                            </p>
                            <p className="text-xs sm:text-[13px] text-slate-600 mb-2 leading-relaxed line-clamp-2">
                              {gel.keterangan}
                            </p>
                          </div>
                        </div>

                      <div>
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs sm:text-sm mb-3">
                          <span className="text-slate-600">Sisa Kuota Kursi</span>
                          <span className="font-bold text-[#0E2440] tabular-nums">
                            {sisa} / {gel.kuota_total} kursi
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveRole('ppdb')}
                          className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer ${
                            isOpen
                              ? 'bg-[#123B66] text-white hover:bg-[#195A8C]'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          <span>{isOpen ? 'Daftar di Gelombang Ini' : 'Buka Formulir PPDB'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Alur Pendaftaran & Syarat Berkas */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Kiri: 4 Langkah Alur */}
              <div className="lg:col-span-7 bg-white rounded-2xl border border-[#DFE7E2] p-6 space-y-5 shadow-2xs">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#1F6FA8]">
                    Alur Resmi Penerimaan
                  </p>
                  <h3 className="font-serif text-xl font-bold text-[#0E2440]">
                    4 Langkah Mudah Mendaftar di Madrasah
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    {
                      no: '01',
                      judul: 'Isi Formulir Daring',
                      ket: 'Lengkapi biodata calon siswa dan data orang tua pada Portal PPDB Online.',
                    },
                    {
                      no: '02',
                      judul: 'Lampirkan Berkas',
                      ket: 'Siapkan Akta Kelahiran, Kartu Keluarga, dan pas foto calon peserta didik.',
                    },
                    {
                      no: '03',
                      judul: 'Observasi & Pengenalan',
                      ket: 'Pemetaan kesiapan belajar calistung dasar dan hafalan surat pendek secara ramah anak.',
                    },
                    {
                      no: '04',
                      judul: 'Pengumuman & Daftar Ulang',
                      ket: 'Cek status kelulusan dengan nomor registrasi dan lakukan daftar ulang di Tata Usaha.',
                    },
                  ].map((step) => (
                    <div
                      key={step.no}
                      className="rounded-xl border border-[#DFE7E2] bg-[#F8FBFA] p-4 space-y-1.5"
                    >
                      <span className="font-serif text-lg font-bold text-[#D99B26] tabular-nums">
                        Langkah {step.no}
                      </span>
                      <h4 className="text-sm font-bold text-[#0E2440]">{step.judul}</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">{step.ket}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Kanan: Persyaratan Berkas */}
              <div className="lg:col-span-5 bg-white rounded-2xl border border-[#DFE7E2] p-6 space-y-4 shadow-2xs">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#1F6FA8]">
                    Dokumen Wajib
                  </p>
                  <h3 className="font-serif text-xl font-bold text-[#0E2440]">
                    Syarat Pendaftaran Kelas I MI
                  </h3>
                </div>

                <ul className="space-y-3 text-xs sm:text-[13px] text-slate-700">
                  {[
                    'Berusia minimal 6 tahun pada tanggal 1 Juli tahun berjalan (atau 5 tahun 6 bulan dengan kesiapan belajar).',
                    'Fotokopi Akta Kelahiran calon siswa (2 lembar).',
                    'Fotokopi Kartu Keluarga (KK) dan KTP Orang Tua/Wali (2 lembar).',
                    'Pas foto berwarna ukuran 3×4 latar merah/biru (4 lembar).',
                    'Surat Keterangan / Ijazah TK atau RA (jika berasal dari TK/RA).',
                    'Fotokopi Kartu KIP / PKH / KKS (khusus pendaftar jalur afirmasi).',
                  ].map((syarat, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#1F6FA8] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{syarat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Banner Ajakan Bawah */}
            <div className="rounded-2xl bg-gradient-to-r from-[#0D2A47] to-[#164C7A] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-sky-800/40">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#F3C653] mb-1">
                  Panitia PPDB {sekolahInfo.nama_madrasah}
                </p>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Siap Mendaftarkan Ananda untuk Tahun Ajaran Baru?
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleNavClick('beranda')}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Kembali ke Beranda
                </button>
                <button
                  type="button"
                  onClick={() => setActiveRole('ppdb')}
                  className="px-4 py-2.5 rounded-xl bg-[#EBB22E] hover:bg-[#d99f26] text-[#0E2440] text-xs font-extrabold inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                >
                  <span>Buka Formulir PPDB</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </section>
        </div>
      ) : activeView === 'unduhan' ? (
        /* ======================================================== */
        /* KONDISIONAL: TAMPILAN UNDUHAN TERPISAH                   */
        /* ======================================================== */
        <div className="flex-1 bg-[#F5F8F6] pb-14">
          {/* Header Banner Hijau Gelap Pusat Unduhan */}
          <section className="bg-gradient-to-r from-[#0B2038] via-[#123B66] to-[#164C7A] text-white border-b border-sky-900/50">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#EBB22E] text-[#0E2440]">
                      <FileDown className="w-3.5 h-3.5" />
                      <span>Pusat Unduhan Resmi</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded bg-white/10 border border-white/15 text-sky-100">
                      Dokumen &amp; Aplikasi Madrasah
                    </span>
                  </div>

                  <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
                    Pusat Unduhan &amp; Berkas Madrasah
                  </h1>
                  <p className="text-xs sm:text-sm text-sky-100/90 max-w-2xl">
                    Akses gratis brosur PPDB, kalender pendidikan Kemenag, panduan Kurikulum Merdeka MI, buku tata tertib santri, serta layanan digital {sekolahInfo.nama_madrasah}.
                  </p>
                </div>

                <div className="lg:col-span-4">
                  <div className="rounded-2xl bg-black/20 backdrop-blur-sm border border-white/15 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center gap-3 pb-2.5 border-b border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Arsip Berkas Resmi
                        </p>
                        <p className="text-sm font-bold text-white tabular-nums">
                          {DOKUMEN_UNDUHAN.length} Dokumen Siap Unduh
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pb-2.5 border-b border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <Smartphone className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Portal Layanan Mobile
                        </p>
                        <p className="text-sm font-bold text-white">
                          Syafi&apos;iyahCBT &amp; Pantauan Wali
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-4 h-4 text-[#F3C653]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200">
                          Akses Terbuka
                        </p>
                        <p className="text-sm font-bold text-white">
                          Format PDF Terverifikasi Tata Usaha
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-8 space-y-7">
            {/* Bar Filter Kategori & Pencarian Dokumen */}
            <div className="bg-white rounded-2xl border border-[#DFE7E2] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none max-w-full pb-1 lg:pb-0">
                {[
                  'Semua Kategori',
                  'Aplikasi',
                  'Kurikulum',
                  'Tata Tertib',
                  'Formulir',
                  'Brosur',
                  'Kalender Akademik',
                ].map((kat) => {
                  const isActive = kategoriUnduhan === kat;
                  return (
                    <button
                      key={kat}
                      type="button"
                      onClick={() =>
                        setKategoriUnduhan(
                          kat as
                            | 'Semua Kategori'
                            | 'Aplikasi'
                            | 'Kurikulum'
                            | 'Tata Tertib'
                            | 'Formulir'
                            | 'Brosur'
                            | 'Kalender Akademik'
                        )
                      }
                      className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer active:scale-95 ${
                        isActive
                          ? 'bg-[#123B66] text-white shadow-xs'
                          : 'bg-[#F8FBFA] text-slate-600 hover:bg-[#EDF6F2] hover:text-[#0E2440] border border-[#DFE7E2]'
                      }`}
                    >
                      {kat}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-72 shrink-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchUnduhan}
                  onChange={(e) => setSearchUnduhan(e.target.value)}
                  placeholder="Cari nama berkas atau panduan..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#DFE7E2] bg-[#F8FBFA] focus:bg-white focus:border-sky-500 focus:outline-none text-xs text-[#0E2440] placeholder:text-slate-400"
                />
              </div>
            </div>

            {downloadedDocName && (
              <div className="rounded-xl bg-sky-50 border border-sky-200 px-4 py-3 flex items-center justify-between gap-3 text-xs text-sky-900">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" />
                  <span>
                    Berkas <strong>{downloadedDocName}</strong> sedang dipersiapkan untuk diunduh.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setDownloadedDocName(null)}
                  className="text-sky-700 hover:text-sky-950 font-bold cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            )}

            {/* Preview Layanan Portal & Mobile Madrasah */}
            {(kategoriUnduhan === 'Semua Kategori' || kategoriUnduhan === 'Aplikasi') && (
              <section className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#1F6FA8]">
                      Ekosistem Layanan Digital
                    </p>
                    <h2 className="font-serif text-2xl font-bold text-[#0E2440] tracking-tight">
                      Akses Portal Syafi&apos;iyahCBT &amp; Wali Santri
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleStartDownload}
                      className="px-3.5 py-2 rounded-xl bg-[#123B66] hover:bg-[#195A8C] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Smartphone className="w-3.5 h-3.5 text-[#F3C653]" />
                      <span>Unduh Panduan Aplikasi</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowIosModal(true)}
                      className="px-3.5 py-2 rounded-xl border border-[#DFE7E2] bg-white hover:bg-[#F8FBFA] text-[#0E2440] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Apple className="w-3.5 h-3.5" />
                      <span>Panduan iOS / WebApp</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Card 1: Otentikasi Resmi */}
                  <div className="bg-white rounded-2xl border border-[#DFE7E2] shadow-2xs p-6 flex flex-col justify-between">
                    <div>
                      <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md mb-3">
                        OTENTIKASI RESMI
                      </span>
                      <h3 className="text-lg font-bold text-[#0E2440] mb-2">
                        Layar Login &amp; Keamanan Terpusat
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 mb-5 leading-relaxed">
                        Single Sign-On untuk Siswa, Ustadz/ah, dan Wali Murid dengan kontrol akses per peran madrasah.
                      </p>
                    </div>

                    <div
                      onClick={() => setShowLoginModal(true)}
                      className="rounded-xl bg-[#F8FBFA] border border-[#DFE7E2] p-4 space-y-3 cursor-pointer hover:border-sky-500 transition-all"
                      title="Buka Layar Login Syafi'iyahCBT"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-slate-200 text-xs text-slate-500">
                        <span className="font-semibold text-[#123B66]">Masuk Syafi&apos;iyahCBT</span>
                        <Lock className="w-3.5 h-3.5 text-[#123B66]" />
                      </div>
                      <div className="space-y-2 text-xs">
                        <div className="p-2 rounded bg-white border border-slate-200 text-slate-500">
                          NISN / NIP GTK
                        </div>
                        <div className="p-2 rounded bg-white border border-slate-200 text-slate-400">
                          •••••••• (Kata Sandi)
                        </div>
                      </div>
                      <div className="w-full py-2 rounded-lg bg-[#123B66] hover:bg-[#195A8C] text-white text-xs font-bold text-center transition-colors">
                        Buka Layar Login Portal
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Role Santri / Siswa */}
                  <div className="bg-white rounded-2xl border border-[#DFE7E2] shadow-2xs p-6 flex flex-col justify-between">
                    <div>
                      <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-sky-800 bg-sky-100 px-2.5 py-1 rounded-md mb-3">
                        PORTAL SANTRI MI
                      </span>
                      <h3 className="text-lg font-bold text-[#0E2440] mb-2">
                        Jadwal KBM &amp; Mutabaah Harian
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 mb-5 leading-relaxed">
                        Jadwal pelajaran kelas I–VI, catatan setoran Juz 30, dan absensi harian sholat dhuha siswa.
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#F8FBFA] border border-[#DFE7E2] p-4 space-y-2 text-xs">
                      <div className="flex items-center justify-between text-slate-500 pb-1 border-b border-slate-200">
                        <span className="font-semibold text-slate-700">Senin, Jam Ke-1</span>
                        <span className="text-[#123B66] font-bold">07:15 WIB</span>
                      </div>
                      <div className="p-2 rounded bg-white border border-slate-200">
                        <p className="font-bold text-[#0E2440]">Tahfidz Qur’an Juz 30</p>
                        <p className="text-[11px] text-slate-500">Ust. Muhammad Ridwan · Kelas 4A</p>
                      </div>
                      <div className="p-2 rounded bg-sky-50 border border-sky-200 text-sky-900 flex items-center justify-between">
                        <span>Status Kehadiran</span>
                        <span className="font-bold text-sky-700">✓ Hadir Sholat Dhuha</span>
                      </div>
                    </div>
                  </div>

                  {/* Card 3: Pantauan Wali Murid */}
                  <div className="bg-white rounded-2xl border border-[#DFE7E2] shadow-2xs p-6 flex flex-col justify-between">
                    <div>
                      <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2.5 py-1 rounded-md mb-3">
                        WALI SANTRI &amp; RAPOR
                      </span>
                      <h3 className="text-lg font-bold text-[#0E2440] mb-2">
                        Pantauan Perkembangan Anak
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 mb-5 leading-relaxed">
                        Orang tua memantau hasil asesmen Syafi&apos;iyahCBT, nilai rapor semester, dan catatan adab harian ananda.
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#F8FBFA] border border-[#DFE7E2] p-4 space-y-2 text-xs">
                      <div className="p-2 rounded bg-white border border-slate-200 text-slate-700">
                        <p className="text-[10px] text-slate-400 mb-0.5">Ringkasan Hafalan Juz 30:</p>
                        <p className="font-semibold text-[#0E2440]">An-Naba s.d. At-Tariq · Predikat Mumtaz</p>
                      </div>
                      <div className="p-2 rounded bg-amber-50 border border-amber-200 text-amber-950">
                        <p className="text-[10px] text-amber-700 font-bold mb-0.5">Catatan Wali Kelas:</p>
                        <p className="text-[11px] leading-tight">
                          Ananda aktif berdiskusi di kelas dan tertib mengikuti sholat dhuha berjamaah.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Daftar Berkas Dokumen Unduhan Resmi */}
            <section className="bg-white rounded-2xl border border-[#DFE7E2] p-6 sm:p-8 shadow-2xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 mb-6">
                <div>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#0E2440]">
                    Berkas &amp; Dokumen Resmi Madrasah
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    Silabus kurikulum, tata tertib, kalender akademik, dan formulir pendaftaran resmi yang dapat diunduh bebas.
                  </p>
                </div>
                <div className="text-xs font-bold text-[#123B66] bg-[#EDF6F2] px-3.5 py-2 rounded-xl shrink-0 tabular-nums">
                  Total {filteredDokumen.length} Dokumen Tersedia
                </div>
              </div>

              {filteredDokumen.length === 0 ? (
                <div className="py-10 text-center space-y-3">
                  <p className="text-sm font-bold text-[#0E2440]">
                    Tidak ditemukan dokumen yang sesuai dengan filter atau pencarian Anda.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setKategoriUnduhan('Semua Kategori');
                      setSearchUnduhan('');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#123B66] text-white text-xs font-bold cursor-pointer"
                  >
                    Tampilkan Semua Dokumen
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredDokumen.map((dok) => (
                    <div
                      key={dok.id}
                      className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#F8FBFA] px-3 rounded-xl transition-colors"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-sky-50 text-[#123B66] border border-sky-200 flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#EDF6F2] text-[#123B66]">
                              {dok.kategori}
                            </span>
                            <span className="text-xs text-slate-400 font-mono">
                              {dok.format} · {dok.ukuran} · {dok.tanggal}
                            </span>
                          </div>
                          <h4 className="text-base font-bold text-[#0E2440] leading-snug">
                            {dok.nama}
                          </h4>
                          <p className="text-xs text-slate-600 mt-1 max-w-2xl">{dok.deskripsi}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 self-start md:self-center">
                        <span className="text-xs text-slate-400 hidden sm:inline tabular-nums">
                          {dok.downloads}x diunduh
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            incrementDokumenDownload(dok.id);
                            setDownloadedDocName(`${dok.nama} (${dok.ukuran})`);
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#123B66] hover:bg-[#195A8C] text-white text-xs font-bold transition-colors cursor-pointer shadow-2xs"
                        >
                          <FileDown className="w-4 h-4 text-[#F3C653]" />
                          <span>Unduh Dokumen</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Banner Ajakan & Navigasi Kembali */}
            <div className="rounded-2xl bg-gradient-to-r from-[#0D2A47] to-[#164C7A] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-sky-800/40">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#F3C653] mb-1">
                  Layanan Administrasi Tata Usaha
                </p>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Memerlukan Dokumen Tambahan atau Surat Keterangan Resmi Madrasah?
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleNavClick('beranda')}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Kembali ke Beranda
                </button>
                <button
                  type="button"
                  onClick={() => setShowWaModal(true)}
                  className="px-4 py-2.5 rounded-xl bg-[#EBB22E] hover:bg-[#d99f26] text-[#0E2440] text-xs font-extrabold inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                >
                  <span>Hubungi Tata Usaha</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ================================================================ */
        /* TAMPILAN BERANDA MADRASAH IBTIDAIYAH (EDITORIAL & PROPORSIONAL)  */
        /* ================================================================ */
        <div className="flex-1 bg-[#F5F8F6]">
          {/* SECTION 1: HERO EDITORIAL + QUICK LINKS + STATS BAR */}
          <section id="beranda-publik" className="bg-white border-b border-[#DFE7E2]">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-10 pb-8 lg:pt-14 lg:pb-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
                {/* Kolom Kiri Hero */}
                <div className="lg:col-span-6 flex flex-col justify-center">
                  <div className="flex items-center gap-2.5 mb-3">
                    <span className="w-7 h-[2px] bg-[#D99B26] rounded-full shrink-0" aria-hidden="true" />
                    <p className="text-xs font-semibold tracking-wider text-[#1F6FA8]">
                      {sekolahInfo.hero_eyebrow || "Madrasah Ibtidaiyah · Salafiyah Syafi'iyyah"}
                    </p>
                  </div>

                  <h1 className="font-serif text-4xl sm:text-5xl lg:text-[50px] font-bold tracking-tight text-[#0E2440] leading-[1.1] mb-4 [text-wrap:balance]">
                    {sekolahInfo.hero_headline || 'Berilmu, Berakhlak, Berprestasi'}
                  </h1>

                  <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed mb-7 max-w-xl">
                    {sekolahInfo.hero_subheadline ||
                      `${sekolahInfo.nama_madrasah} mendampingi tumbuh kembang putra-putri usia dasar dalam lingkungan yang hangat, memadukan hafalan Al-Qur’an, literasi sains, dan pembiasaan ibadah harian.`}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 mb-7">
                    <button
                      type="button"
                      onClick={() => setActiveRole('ppdb')}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#123B66] hover:bg-[#195A8C] text-white font-semibold text-sm transition-all duration-150 active:scale-95 cursor-pointer shadow-xs whitespace-nowrap"
                    >
                      <FilePenLine className="w-4 h-4 text-[#F3C653] shrink-0" />
                      <span>Daftar Santri Baru</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick('program_mi')}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#0F2C4A] font-semibold text-sm transition-all duration-150 active:scale-95 cursor-pointer whitespace-nowrap"
                    >
                      <span>Jelajahi Program MI</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  </div>
                </div>

                {/* Kolom Kanan Hero: Carousel Visual Kampus & Kegiatan Madrasah */}
                <div className="lg:col-span-6">
                  <div
                    className="group relative h-80 sm:h-96 lg:h-full min-h-[380px] lg:min-h-[430px] rounded-2xl overflow-hidden border border-[#DFE7E2] shadow-sm bg-[#0D2A47] select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#123B66]"
                    tabIndex={0}
                    role="region"
                    aria-roledescription="carousel"
                    aria-label={`Galeri sorotan ${sekolahInfo.nama_madrasah}`}
                    onMouseEnter={() => setIsHeroHovered(true)}
                    onMouseLeave={() => setIsHeroHovered(false)}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowRight') {
                        e.preventDefault();
                        nextHeroSlide();
                      } else if (e.key === 'ArrowLeft') {
                        e.preventDefault();
                        prevHeroSlide();
                      }
                    }}
                  >
                    {/* Lapisan Slide Gambar dengan Transisi Geser + Scale Halus & Drag Swipe */}
                    <AnimatePresence initial={false} custom={heroSlideDirection} mode="sync">
                      <motion.div
                        key={currentHeroSlide.id}
                        custom={heroSlideDirection}
                        variants={heroSlideVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        drag={heroSlides.length > 1 ? 'x' : false}
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.18}
                        onDragEnd={(_, info) => {
                          if (info.offset.x < -45 || info.velocity.x < -280) {
                            nextHeroSlide();
                          } else if (info.offset.x > 45 || info.velocity.x > 280) {
                            prevHeroSlide();
                          }
                        }}
                        className="absolute inset-0 cursor-grab active:cursor-grabbing will-change-transform"
                      >
                        <ImageWithFallback
                          src={currentHeroSlide.image}
                          alt={currentHeroSlide.caption}
                          className="w-full h-full object-cover pointer-events-none"
                        />
                      </motion.div>
                    </AnimatePresence>

                    {/* Scrim Gradien untuk Keterbacaan Teks Overlay */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#091829]/95 via-[#091829]/30 to-[#091829]/20 z-[1]" />



                    {/* Penanda Legalitas Resmi di Sudut Kanan Atas Bingkai */}
                    <div className="pointer-events-none absolute top-4 right-4 z-10 bg-[#091829]/75 backdrop-blur-md border border-white/20 rounded-xl px-3 py-1.5 text-right text-white">
                      <p className="text-[10px] font-medium text-sky-200 tabular-nums">
                        NPSN {sekolahInfo.npsn}
                      </p>
                      <p className="text-[11px] font-bold text-[#F3C653]">
                        Terakreditasi {sekolahInfo.akreditasi.split('·')[0].trim()}
                      </p>
                    </div>

                    {/* Tombol Geser Kiri & Kanan */}
                    {heroSlides.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={prevHeroSlide}
                          aria-label="Slide gambar sebelumnya"
                          className="absolute left-3 top-[44%] -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#091829]/65 hover:bg-[#091829]/90 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shadow-md transition-all duration-150 hover:scale-105 active:scale-95 cursor-pointer opacity-90 sm:opacity-75 sm:group-hover:opacity-100 focus-visible:opacity-100"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={nextHeroSlide}
                          aria-label="Slide gambar berikutnya"
                          className="absolute right-3 top-[44%] -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#091829]/65 hover:bg-[#091829]/90 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shadow-md transition-all duration-150 hover:scale-105 active:scale-95 cursor-pointer opacity-90 sm:opacity-75 sm:group-hover:opacity-100 focus-visible:opacity-100"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </>
                    )}

                    {/* Sorotan Terintegrasi & Indikator Slide di Bagian Bawah Foto */}
                    <div className="absolute bottom-0 inset-x-0 z-10 p-4 sm:p-5">
                      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-2.5">
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={currentHeroSlide.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                            className="min-w-0"
                          >
                            <p className="text-[11px] font-semibold text-[#F3C653] tracking-wide">
                              {currentHeroSlide.kicker}
                            </p>
                            <p className="text-xs sm:text-[13px] font-medium text-white/95 truncate">
                              {currentHeroSlide.caption}
                            </p>
                          </motion.div>
                        </AnimatePresence>

                        {/* Indikator Slide Interaktif dengan Progres Otomatis */}
                        {heroSlides.length > 1 && (
                          <div className="flex items-center gap-1.5 shrink-0 pb-0.5">
                            {heroSlides.map((slide, idx) => {
                              const isActive = idx === safeHeroIdx;
                              return (
                                <button
                                  key={slide.id}
                                  type="button"
                                  onClick={() => goToHeroSlide(idx)}
                                  aria-label={`Pilih slide ${idx + 1}: ${slide.kicker}`}
                                  aria-current={isActive ? 'true' : undefined}
                                  className={`relative h-1.5 rounded-full overflow-hidden transition-all duration-300 cursor-pointer ${
                                    isActive
                                      ? 'w-8 bg-white/30'
                                      : 'w-2.5 bg-white/35 hover:bg-white/65'
                                  }`}
                                >
                                  {isActive && (
                                    <motion.span
                                      key={`progress-${slide.id}-${isHeroHovered}-${isHeroPaused}`}
                                      initial={{ scaleX: isHeroHovered || isHeroPaused || prefersReducedMotion ? 1 : 0 }}
                                      animate={{ scaleX: 1 }}
                                      transition={{
                                        duration: isHeroHovered || isHeroPaused || prefersReducedMotion ? 0 : 4.8,
                                        ease: 'linear',
                                      }}
                                      style={{ transformOrigin: 'left' }}
                                      className="absolute inset-0 bg-[#F3C653] rounded-full"
                                    />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-3 text-white">
                        <div>
                          <p className="text-[10px] text-sky-200">Tahfidz</p>
                          <p className="text-xs font-bold mt-0.5">Target Juz 30</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-sky-200">Kurikulum</p>
                          <p className="text-xs font-bold mt-0.5">Merdeka MI</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-sky-200">Ibadah</p>
                          <p className="text-xs font-bold mt-0.5">Dhuha Harian</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-sky-200">Rombel</p>
                          <p className="text-xs font-bold mt-0.5 tabular-nums">Maks 28 Anak</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Strip 5 Akses Cepat di Bawah Hero (Penuh di semua ukuran layar tanpa celah kosong) */}
              <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                <button
                  type="button"
                  onClick={() => setActiveRole('ppdb')}
                  className="group flex items-center justify-between gap-2 p-3.5 rounded-xl bg-[#F8FBFA] hover:bg-[#EDF6F2] border border-[#DFE7E2] text-left transition-all duration-150 active:scale-95 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-sky-100 text-[#123B66] flex items-center justify-center shrink-0">
                      <FileCheck2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0F2C4A] truncate">PPDB 2027</p>
                      <p className="text-[11px] text-slate-500 truncate">Daftar Siswa Baru</p>
                    </div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#123B66] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => setShowLoginModal(true)}
                  className="group flex items-center justify-between gap-2 p-3.5 rounded-xl bg-[#F8FBFA] hover:bg-[#EDF6F2] border border-[#DFE7E2] text-left transition-all duration-150 active:scale-95 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0F2C4A] truncate">Syafi&apos;iyahCBT</p>
                      <p className="text-[11px] text-slate-500 truncate">Portal &amp; Rapor</p>
                    </div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#123B66] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => handleNavClick('program_mi')}
                  className="group flex items-center justify-between gap-2 p-3.5 rounded-xl bg-[#F8FBFA] hover:bg-[#EDF6F2] border border-[#DFE7E2] text-left transition-all duration-150 active:scale-95 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-sky-100 text-[#123B66] flex items-center justify-center shrink-0">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0F2C4A] truncate">Tahfidz Juz 30</p>
                      <p className="text-[11px] text-slate-500 truncate">Murojaah Terbimbing</p>
                    </div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#123B66] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => handleNavClick('galeri')}
                  className="group flex items-center justify-between gap-2 p-3.5 rounded-xl bg-[#F8FBFA] hover:bg-[#EDF6F2] border border-[#DFE7E2] text-left transition-all duration-150 active:scale-95 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-sky-100 text-[#123B66] flex items-center justify-center shrink-0">
                      <Images className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0F2C4A] truncate">Kegiatan Santri</p>
                      <p className="text-[11px] text-slate-500 truncate">Galeri &amp; Pramuka</p>
                    </div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#123B66] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => handleNavClick('fasilitas')}
                  className="col-span-2 sm:col-span-2 lg:col-span-1 group flex items-center justify-between gap-2 p-3.5 rounded-xl bg-[#F8FBFA] hover:bg-[#EDF6F2] border border-[#DFE7E2] text-left transition-all duration-150 active:scale-95 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-sky-100 text-[#123B66] flex items-center justify-center shrink-0">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0F2C4A] truncate">Fasilitas MI</p>
                      <p className="text-[11px] text-slate-500 truncate">Kelas, Perpus &amp; Masjid</p>
                    </div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#123B66] shrink-0" />
                </button>
              </div>
            </div>

            {/* Pita Statistik Hijau Tua 4 Kolom */}
            <div className="bg-[#0D2A47] text-white border-t border-[#164C7A]">
              <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-4 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-0 lg:divide-x lg:divide-white/15">
                <div className="flex items-center gap-3 lg:pr-6">
                  <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4 text-[#F3C653]" />
                  </div>
                  <div>
                    <p className="text-base sm:text-lg font-bold leading-tight tabular-nums">15+ Ustadz/ah</p>
                    <p className="text-[11px] text-sky-200">Pendidik Tersertifikasi</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 lg:px-6">
                  <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                    <HeartHandshake className="w-4 h-4 text-[#F3C653]" />
                  </div>
                  <div>
                    <p className="text-base sm:text-lg font-bold leading-tight tabular-nums">100% Harian</p>
                    <p className="text-[11px] text-sky-200">Pembiasaan Dhuha &amp; Adab</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 lg:px-6">
                  <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                    <GraduationCap className="w-4 h-4 text-[#F3C653]" />
                  </div>
                  <div>
                    <p className="text-base sm:text-lg font-bold leading-tight">Kurikulum MI</p>
                    <p className="text-[11px] text-sky-200">Merdeka &amp; Kepesantrenan</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 lg:pl-6">
                  <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4 text-[#F3C653]" />
                  </div>
                  <div>
                    <p className="text-base sm:text-lg font-bold leading-tight tabular-nums">
                      {ppdbPendaftar.length} Pendaftar
                    </p>
                    <p className="text-[11px] text-sky-200">Calon Siswa Tahun 2027/2028</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 2: KABAR TERKINI, PRESTASI, SAMBUTAN, POSTER PPDB & AGENDA */}
          <section id="berita-madrasah" className="max-w-[1240px] mx-auto px-4 sm:px-6 py-12 lg:py-14">
            {/* Header Section + Filter Berita */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="w-6 h-[2px] bg-[#D99B26] rounded-full" aria-hidden="true" />
                  <p className="text-xs font-semibold text-[#1F6FA8]">Pusat Informasi &amp; Agenda</p>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0E2440] tracking-tight">
                  Kabar Terkini, Prestasi &amp; Agenda Madrasah
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1 p-1 bg-[#E7EFEA] rounded-xl overflow-x-auto scrollbar-none max-w-full">
                  {['Semua', 'Pengumuman', 'Prestasi', 'Kegiatan', 'PPDB'].map((kat) => (
                    <button
                      key={kat}
                      type="button"
                      onClick={() => setKategoriBerita(kat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer active:scale-95 ${
                        kategoriBerita === kat
                          ? 'bg-white text-[#0E2440] shadow-2xs'
                          : 'text-slate-600 hover:text-[#0E2440]'
                      }`}
                    >
                      {kat}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => handleNavClick('berita')}
                  className="px-3.5 py-2 rounded-xl border border-[#DFE7E2] bg-white hover:bg-[#F8FBFA] text-xs font-bold text-[#123B66] inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <span>Lihat Semua Berita</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
              {/* Kolom Kiri (8 cols): Berita Utama + Grid Kabar Adaptif Tanpa Bolong + Prestasi Terbaru + Banner Portal */}
              <div className="lg:col-span-8 flex flex-col gap-6">
                {filteredBerita.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#DFE7E2] p-8 sm:p-10 text-center">
                    <p className="text-sm font-semibold text-slate-700">
                      Belum ada berita pada kategori &quot;{kategoriBerita}&quot;.
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Anda dapat melihat berita madrasah lainnya atau mengklik tombol di bawah ini.
                    </p>
                    <button
                      type="button"
                      onClick={() => setKategoriBerita('Semua')}
                      className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#123B66] hover:bg-[#195A8C] text-white text-xs font-bold cursor-pointer transition-colors"
                    >
                      <span>Tampilkan Semua Berita</span>
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Kartu Headline Utama */}
                    {(() => {
                      const utama = filteredBerita[0];
                      return (
                        <article className="relative rounded-2xl overflow-hidden border border-[#DFE7E2] bg-[#0D2A47] min-h-[300px] sm:min-h-[340px] flex flex-col justify-end shadow-xs group">
                          <ImageWithFallback
                            src={utama.gambar_url}
                            alt={utama.judul}
                            className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#081527]/95 via-[#081527]/60 to-transparent" />
                          <div className="relative z-10 p-5 sm:p-7 text-white max-w-2xl">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-sky-200 mb-2">
                              <span className="font-bold text-[#F3C653]">Berita Utama</span>
                              <span aria-hidden="true">·</span>
                              <span>{utama.kategori}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{formatTanggalId(utama.tanggal)}</span>
                            </div>
                            <h3 className="font-serif text-xl sm:text-2xl lg:text-[26px] font-bold leading-snug text-white mb-2.5 [text-wrap:balance]">
                              {utama.judul}
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-200 line-clamp-2 mb-4 leading-relaxed">
                              {utama.ringkasan}
                            </p>
                            <button
                              type="button"
                              onClick={() => setSelectedBerita(utama)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#EBB22E] hover:bg-[#d99f26] text-[#0E2440] text-xs font-bold transition-all active:scale-95 cursor-pointer"
                            >
                              <span>Baca Selengkapnya</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </article>
                      );
                    })()}

                    {/* Grid Kartu Berita Sekunder (Layout adaptif 1/2/3/4 agar tidak pernah ada kolom bolong) */}
                    {(() => {
                      const secondary = filteredBerita.slice(1, 5);
                      if (secondary.length === 0) return null;

                      if (secondary.length === 1) {
                        const item = secondary[0];
                        return (
                          <article className="bg-white rounded-2xl border border-[#DFE7E2] overflow-hidden grid grid-cols-1 sm:grid-cols-12 hover:border-sky-300 transition-colors">
                            <div className="sm:col-span-5 h-48 sm:h-auto min-h-[180px] overflow-hidden bg-slate-100">
                              <ImageWithFallback
                                src={item.gambar_url}
                                alt={item.judul}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="sm:col-span-7 p-5 flex flex-col justify-between">
                              <div>
                                <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                                  <span className="font-semibold text-[#1F6FA8]">{item.kategori}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums">{formatTanggalId(item.tanggal)}</span>
                                </div>
                                <h3 className="text-base font-bold text-[#0E2440] leading-snug mb-2">
                                  {item.judul}
                                </h3>
                                <p className="text-xs sm:text-[13px] text-slate-600 line-clamp-3 leading-relaxed">
                                  {item.ringkasan}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => setSelectedBerita(item)}
                                className="mt-4 text-xs font-bold text-[#123B66] hover:text-[#1D6CA4] inline-flex items-center gap-1 cursor-pointer self-start"
                              >
                                <span>Baca Selengkapnya</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </article>
                        );
                      }

                      const gridCols =
                        secondary.length === 3
                          ? 'grid-cols-1 sm:grid-cols-3'
                          : 'grid-cols-1 sm:grid-cols-2';

                      return (
                        <div className={`grid gap-5 ${gridCols}`}>
                          {secondary.map((item) => (
                            <article
                              key={item.id}
                              className="bg-white rounded-2xl border border-[#DFE7E2] overflow-hidden flex flex-col hover:border-sky-300 transition-colors"
                            >
                              <div className="h-40 overflow-hidden bg-slate-100">
                                <ImageWithFallback
                                  src={item.gambar_url}
                                  alt={item.judul}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="p-4 sm:p-5 flex-1 flex flex-col">
                                <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                                  <span className="font-semibold text-[#1F6FA8]">{item.kategori}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums">{formatTanggalId(item.tanggal)}</span>
                                </div>
                                <h3 className="text-[15px] font-bold text-[#0E2440] leading-snug mb-2 line-clamp-2">
                                  {item.judul}
                                </h3>
                                <p className="text-xs sm:text-[13px] text-slate-600 line-clamp-2 mb-4 flex-1 leading-relaxed">
                                  {item.ringkasan}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => setSelectedBerita(item)}
                                  className="text-xs font-bold text-[#123B66] hover:text-[#1D6CA4] inline-flex items-center gap-1 cursor-pointer self-start"
                                >
                                  <span>Baca</span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </article>
                          ))}
                        </div>
                      );
                    })()}
                  </>
                )}

                {/* Panel Prestasi Terbaru Santri (Mengisi kolom kiri dengan bukti capaian nyata) */}
                <div className="bg-white rounded-2xl border border-[#DFE7E2] p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[#FDF8EC] border border-[#F3DFB0] text-[#9A6B11] flex items-center justify-center shrink-0">
                        <Award className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#0E2440]">
                          Prestasi Terbaru Santri &amp; Madrasah
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Capaian kejuaraan KSM, MHQ Tahfidz, dan PORSENI Tahun 2026
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleNavClick('prestasi')}
                      className="text-xs font-bold text-[#123B66] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <span>Semua Prestasi</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {PRESTASI_MI.slice(0, 3).map((pres) => (
                      <div
                        key={pres.id}
                        className="rounded-xl bg-[#F8FBFA] border border-[#DFE7E2] p-4 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#9A6B11] mb-1.5">
                            <span>{pres.peringkat}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-slate-500 font-medium">{pres.tingkat}</span>
                          </div>
                          <h4 className="text-xs sm:text-[13px] font-bold text-[#0E2440] leading-snug mb-2">
                            {pres.judul}
                          </h4>
                        </div>
                        <p className="text-[11px] text-[#1F6FA8] font-medium pt-2 border-t border-[#E6EEE9] truncate">
                          {pres.peraih}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Banner Portal Pembelajaran & Rapor Digital */}
                <div className="lg:mt-auto rounded-2xl bg-[#0D2A47] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#164C7A]">
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                      <GraduationCap className="w-5 h-5 text-[#F3C653]" />
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-sky-300">
                        Layanan Akademik &amp; Asesmen Digital
                      </p>
                      <h3 className="text-sm sm:text-base font-bold text-white">
                        Portal Syafi&apos;iyahCBT &amp; Pantauan Wali Santri Aktif
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowLoginModal(true)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EBB22E] hover:bg-[#d99f26] text-[#0E2440] text-xs font-extrabold whitespace-nowrap transition-all active:scale-95 cursor-pointer shrink-0"
                  >
                    <span>Masuk Portal</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Kolom Kanan (4 cols): Poster PPDB + Sambutan Kepala Madrasah + Agenda Terdekat */}
              <div className="lg:col-span-4 flex flex-col gap-6">
                {/* 1. Poster Penerimaan Siswa Baru Interaktif */}
                <div className="bg-white rounded-2xl border border-[#DFE7E2] p-4 shadow-2xs">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div>
                      <p className="text-[11px] font-semibold text-[#1F6FA8]">Informasi Resmi PPDB</p>
                      <h3 className="text-sm font-bold text-[#0E2440]">Penerimaan Santri Baru 2027/2028</h3>
                    </div>
                    <div className="flex items-center gap-1">
                      {[0, 1].map((idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setPpdbPosterIdx(idx)}
                          aria-label={`Slide Info PPDB ${idx + 1}`}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            ppdbPosterIdx === idx ? 'w-5 bg-[#123B66]' : 'w-2 bg-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="relative rounded-xl overflow-hidden aspect-[4/4] bg-[#0D2A47] border border-slate-200">
                    <ImageWithFallback
                      src={
                        ppdbPosterIdx === 0
                          ? '/src/assets/images/mi_ppdb_poster_1796119500473.jpg'
                          : '/src/assets/images/mi_gallery_tahfidz_1796119501095.jpg'
                      }
                      alt="Poster PPDB Madrasah Ibtidaiyah"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#081527]/95 via-[#081527]/30 to-transparent" />
                    <div className="absolute bottom-0 inset-x-0 p-4 text-white">
                      <p className="text-[11px] font-bold text-[#F3C653] mb-1">
                        {ppdbPosterIdx === 0
                          ? 'Gelombang 1 · Jalur Tahfidz & Prestasi'
                          : 'Program Unggulan · Kelas 1A & 1B'}
                      </p>
                      <p className="text-sm font-bold leading-snug mb-3">
                        {ppdbPosterIdx === 0
                          ? 'Pendaftaran Online Telah Dibuka Hingga 20 Desember 2026'
                          : 'Bimbingan Hafalan Juz 30 & Pembiasaan Ibadah Sejak Dini'}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveRole('ppdb')}
                        className="w-full py-2.5 px-3 rounded-lg bg-[#EBB22E] hover:bg-[#d99f26] text-[#0E2440] text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                      >
                        <span>Daftar Sekarang</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* 2. Sambutan Kepala Madrasah */}
                <div id="profil-madrasah" className="bg-white rounded-2xl border border-[#DFE7E2] p-5">
                  <div className="flex items-center gap-3.5 mb-3.5">
                    <div className="w-13 h-13 rounded-xl overflow-hidden border border-[#DFE7E2] shrink-0">
                      <ImageWithFallback
                        src={sekolahInfo.kepala_image}
                        alt={sekolahInfo.kepala_madrasah}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[#1F6FA8]">Sambutan Kepala Madrasah</p>
                      <h3 className="text-sm font-bold text-[#0E2440] truncate">{sekolahInfo.kepala_madrasah}</h3>
                      <p className="text-[11px] text-slate-500 font-mono-num">NIP. {sekolahInfo.nip_kepala}</p>
                    </div>
                  </div>
                  <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed mb-4 italic">
                    “
                    {sekolahInfo.sambutan ||
                      'Kami berkomitmen menghadirkan pendidikan dasar Islam yang hangat, tertib, dan terukur. Orang tua dapat memantau kehadiran, kedisiplinan, serta perkembangan nilai ananda secara terbuka.'}
                    ”
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowSambutanModal(true)}
                    className="w-full py-2 px-3 rounded-lg border border-[#DFE7E2] bg-[#F8FBFA] hover:bg-[#EDF6F2] text-[#0E2440] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Baca Sambutan &amp; Visi Misi</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 3. Agenda Terdekat & Rutin (Menyesuaikan tinggi sisa agar sejajar dengan kolom kiri) */}
                <div id="agenda-akademik" className="lg:flex-1 bg-white rounded-2xl border border-[#DFE7E2] p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-[#123B66]" />
                        <h3 className="text-sm font-bold text-[#0E2440]">Agenda Terdekat</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleNavClick('agenda')}
                        className="text-xs font-semibold text-[#1F6FA8] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Semua Agenda</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="space-y-4">
                      {agenda.map((item) => {
                        const badge = formatAgendaBadge(item.tanggal);
                        return (
                          <div key={item.id} className="flex items-start gap-3">
                            <div className="w-11 h-11 rounded-xl bg-[#0D2A47] text-white flex flex-col items-center justify-center shrink-0 tabular-nums">
                              <span className="text-sm font-extrabold leading-none">{badge.day}</span>
                              <span className="text-[9px] font-semibold text-[#F3C653] mt-0.5">{badge.month}</span>
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs sm:text-[13px] font-bold text-[#0E2440] leading-snug">
                                {item.judul}
                              </h4>
                              <p className="text-[11px] text-[#1F6FA8] font-medium mt-0.5">{item.lokasi}</p>
                              <p className="text-[11px] text-slate-600 line-clamp-2 mt-0.5 leading-relaxed">
                                {item.keterangan}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mb-3">
                      <span>Pembiasaan Harian</span>
                      <span className="font-semibold text-[#0E2440] tabular-nums">07.00 – 13.30 WIB</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleNavClick('agenda')}
                      className="w-full py-2 px-3 rounded-lg border border-[#DFE7E2] bg-[#F8FBFA] hover:bg-[#EDF6F2] text-[#0E2440] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>Lihat Kalender &amp; Jadwal Rutin</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 3: 4 PILAR PENDIDIKAN MADRASAH IBTIDAIYAH */}
          <section id="program-unggulan" className="bg-white border-y border-[#DFE7E2] py-12 lg:py-14">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-6 h-[2px] bg-[#D99B26] rounded-full" aria-hidden="true" />
                    <p className="text-xs font-semibold text-[#1F6FA8]">Kurikulum Terpadu Kemenag</p>
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0E2440] tracking-tight">
                    Empat Pilar Pendidikan Madrasah Ibtidaiyah
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setKategoriUnduhan('Kurikulum');
                    handleNavClick('unduhan');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#DFE7E2] bg-[#F8FBFA] hover:bg-[#EDF6F2] text-[#0E2440] text-xs font-bold transition-colors cursor-pointer self-start md:self-auto"
                >
                  <span>Unduh Panduan Kurikulum</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {PILAR_MI.map((pilar) => {
                  const IconComp = pilar.icon;
                  return (
                    <div
                      key={pilar.nomor}
                      className="rounded-2xl border border-[#DFE7E2] bg-[#F8FBFA] hover:bg-white p-5 flex flex-col justify-between transition-colors"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-4">
                          <span className="font-serif text-2xl font-bold text-[#D99B26] tabular-nums">
                            {pilar.nomor}
                          </span>
                          <div className="w-9 h-9 rounded-xl bg-white border border-[#DFE7E2] text-[#123B66] flex items-center justify-center shrink-0">
                            <IconComp className="w-4 h-4" />
                          </div>
                        </div>
                        <h3 className="text-base font-bold text-[#0E2440] mb-2 leading-snug">
                          {pilar.judul}
                        </h3>
                        <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed mb-4">
                          {pilar.deskripsi}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#DFE7E2] space-y-2.5">
                        <p className="text-[11px] font-medium text-slate-500">{pilar.highlights}</p>
                        <button
                          type="button"
                          onClick={() => {
                            setKategoriUnduhan(pilar.kategoriTarget);
                            handleNavClick('unduhan');
                          }}
                          className="text-xs font-bold text-[#123B66] hover:text-[#1D6CA4] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Lihat Silabus Program</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* SECTION 4: GALERI KEGIATAN SISWA & SANTRI */}
          <section id="galeri-kegiatan" className="max-w-[1240px] mx-auto px-4 sm:px-6 py-12 lg:py-14">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="w-6 h-[2px] bg-[#D99B26] rounded-full" aria-hidden="true" />
                  <p className="text-xs font-semibold text-[#1F6FA8]">Dokumentasi &amp; Momen</p>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0E2440] tracking-tight">
                  Galeri Kegiatan Siswa &amp; Santri
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-xs text-slate-500">Klik foto untuk melihat detail kegiatan</p>
                <button
                  type="button"
                  onClick={() => handleNavClick('galeri')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DFE7E2] bg-white hover:bg-[#F8FBFA] text-[#123B66] text-xs font-bold transition-colors cursor-pointer"
                >
                  <span>Lihat Semua Foto</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {GALERI_MI.map((foto) => (
                <button
                  key={foto.id}
                  type="button"
                  onClick={() => openGalleryModal(foto, GALERI_LENGKAP_MI)}
                  className="group relative rounded-2xl overflow-hidden border border-[#DFE7E2] aspect-[4/3] bg-[#0D2A47] text-left cursor-pointer"
                >
                  <ImageWithFallback
                    src={foto.gambar}
                    alt={foto.judul}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#081527]/95 via-[#081527]/30 to-transparent" />
                  <div className="absolute bottom-0 inset-x-0 p-4 text-white">
                    <p className="text-[10px] font-semibold text-[#F3C653] mb-0.5">
                      {foto.kegiatan} · {foto.tanggal}
                    </p>
                    <h3 className="text-sm font-bold leading-snug">{foto.judul}</h3>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* SECTION 5: SARANA & FASILITAS MADRASAH */}
          <section id="sarana-fasilitas" className="bg-white border-t border-[#DFE7E2] py-12 lg:py-14">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-6 h-[2px] bg-[#D99B26] rounded-full" aria-hidden="true" />
                    <p className="text-xs font-semibold text-[#1F6FA8]">Lingkungan Belajar Kondusif</p>
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0E2440] tracking-tight">
                    Sarana &amp; Fasilitas Madrasah
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Lingkungan yang aman, ramah anak, bersih, dan mendukung pembiasaan ibadah maupun literasi dasar.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleNavClick('fasilitas')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#DFE7E2] bg-[#F8FBFA] hover:bg-[#EDF6F2] text-[#123B66] text-xs font-bold transition-colors cursor-pointer self-start md:self-auto"
                >
                  <span>Lihat Semua Sarana</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {FASILITAS_MI.map((fas) => (
                  <article
                    key={fas.id}
                    className="rounded-2xl border border-[#DFE7E2] bg-[#F8FBFA] overflow-hidden flex flex-col hover:border-sky-300 transition-colors"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                      <ImageWithFallback
                        src={fas.gambar}
                        alt={fas.nama}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-[11px] font-semibold text-[#1F6FA8] mb-1">{fas.kategori}</p>
                        <h3 className="text-base font-bold text-[#0E2440] mb-2">{fas.nama}</h3>
                        <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed mb-4">
                          {fas.deskripsi}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-[#DFE7E2] space-y-3">
                        <p className="text-[11px] font-medium text-slate-500">{fas.sorotan}</p>
                        <button
                          type="button"
                          onClick={() => setSelectedFacility(fas)}
                          className="w-full py-2 px-3 rounded-xl bg-white hover:bg-[#EDF6F2] border border-[#DFE7E2] text-[#0E2440] text-xs font-bold flex items-center justify-between transition-colors cursor-pointer"
                        >
                          <span>Lihat Detail Fasilitas</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#1F6FA8]" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Akses Cepat Sarana Penunjang Lainnya */}
              {FASILITAS_LENGKAP_MI.length > 3 && (
                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                  {FASILITAS_LENGKAP_MI.slice(3, 6).map((fas) => (
                    <button
                      key={fas.id}
                      type="button"
                      onClick={() => setSelectedFacility(fas)}
                      className="flex items-center justify-between gap-3 p-4 rounded-2xl border border-[#DFE7E2] bg-[#F8FBFA] hover:bg-[#EDF6F2] text-left transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-[#1F6FA8]">{fas.kategori}</p>
                        <p className="text-xs sm:text-[13px] font-bold text-[#0E2440] truncate mt-0.5">
                          {fas.nama}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">{fas.kapasitas}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#1F6FA8] shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* SECTION 6: KARYA & INOVASI SISWA MADRASAH */}
          <section id="karya-siswa" className="bg-[#F5F8F6] border-t border-[#DFE7E2] py-12 lg:py-14">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-6 h-[2px] bg-[#D99B26] rounded-full" aria-hidden="true" />
                    <p className="text-xs font-semibold text-[#1F6FA8]">E-Portofolio &amp; Kreativitas Santri</p>
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0E2440] tracking-tight">
                    Karya &amp; Inovasi Siswa Madrasah
                  </h2>
                  <p className="text-sm text-slate-600 mt-1 max-w-2xl">
                    Rekam jejak kreativitas kaligrafi, eksperimen sains KSM, buku cerita islami, dan proyek P5 karya putra-putri madrasah.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleNavClick('karya_siswa')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#DFE7E2] bg-white hover:bg-[#EDF6F2] text-[#0E2440] text-xs font-bold transition-colors cursor-pointer self-start md:self-auto"
                >
                  <span>Lihat Seluruh Karya</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {KARYA_MI.slice(0, 4).map((karya) => {
                  const KaryaIcon =
                    karya.iconKey === 'kaligrafi'
                      ? Palette
                      : karya.iconKey === 'sains'
                      ? FlaskConical
                      : karya.iconKey === 'literasi'
                      ? BookOpen
                      : Sparkles;
                  return (
                    <article
                      key={karya.id}
                      className="rounded-2xl border border-[#DFE7E2] bg-white p-5 flex flex-col justify-between hover:border-sky-300 transition-colors"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-[#EDF6F2] text-[#123B66] flex items-center justify-center shrink-0">
                              <KaryaIcon className="w-4 h-4" />
                            </div>
                            <span className="text-xs font-bold text-[#1F6FA8] truncate">{karya.kategori}</span>
                          </div>
                        </div>

                        <p className="text-[11px] font-medium text-slate-500 tabular-nums mb-1.5">
                          {karya.periode}
                        </p>

                        <h3 className="text-[15px] font-bold text-[#0E2440] leading-snug mb-2">
                          {karya.judul}
                        </h3>

                        <p className="text-[11px] font-semibold text-[#9A6B11] py-1.5 border-y border-[#F3DFB0]/70 mb-3">
                          {karya.sorotan}
                        </p>

                        <p className="text-xs text-slate-600 leading-relaxed mb-4">
                          {karya.deskripsi}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 space-y-3">
                        <div>
                          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                            Penyusun Karya
                          </p>
                          <p className="text-xs font-bold text-[#0E2440] truncate">{karya.penyusun}</p>
                          <p className="text-[11px] text-slate-500 mt-1">{karya.kataKunci}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedKarya(karya)}
                          className="w-full py-2 px-3 rounded-xl bg-[#F8FBFA] hover:bg-[#EDF6F2] border border-[#DFE7E2] text-[#0E2440] text-xs font-bold flex items-center justify-between transition-colors cursor-pointer"
                        >
                          <span>Detail Karya Siswa</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#1F6FA8]" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* SECTION 7: SUARA WALI SANTRI, BANNER PPDB TERPADU & INFORMASI GELOMBANG */}
          <section id="portal-ppdb" className="bg-[#F5F8F6] pb-12 lg:pb-14">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-8">
              {/* Suara Wali Santri (Bukti Kepercayaan Keluarga) */}
              <div className="bg-white rounded-2xl border border-[#DFE7E2] p-6 sm:p-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="w-6 h-[2px] bg-[#D99B26] rounded-full" aria-hidden="true" />
                      <p className="text-xs font-semibold text-[#1F6FA8]">Kemitraan Orang Tua &amp; Madrasah</p>
                    </div>
                    <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#0E2440] tracking-tight">
                      Kepercayaan Wali Santri Terhadap Pembinaan Madrasah
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 max-w-sm">
                    Transparansi catatan ibadah, kehadiran harian, dan kemajuan tahfidz yang terpantau langsung oleh orang tua.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="rounded-xl bg-[#F8FBFA] border border-[#DFE7E2] p-5 flex flex-col justify-between">
                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed italic mb-4">
                      &ldquo;Sebelum masuk kelas 4, putra kami masih terbata membaca surat pendek. Setelah dibimbing halaqah pagi setiap hari, alhamdulillah sudah lancar menyetorkan 22 surat Juz 30 dan lebih tertib sholat di rumah.&rdquo;
                    </p>
                    <div className="pt-3 border-t border-[#E6EEE9]">
                      <p className="text-xs font-bold text-[#0E2440]">Hendra Wijaya</p>
                      <p className="text-[11px] text-[#1F6FA8]">Wali Santri Kelas 4A · Muhammad Zafran</p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#F8FBFA] border border-[#DFE7E2] p-5 flex flex-col justify-between">
                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed italic mb-4">
                      &ldquo;Sebagai orang tua yang bekerja, fitur pantauan absensi dan laporan wali kelas di portal sangat membantu. Setiap ada catatan kegiatan atau jadwal PAS, informasinya selalu rapi dan cepat kami terima.&rdquo;
                    </p>
                    <div className="pt-3 border-t border-[#E6EEE9]">
                      <p className="text-xs font-bold text-[#0E2440]">Rina Marlina</p>
                      <p className="text-[11px] text-[#1F6FA8]">Wali Santri Kelas 4A · Aisyah Humaira</p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#F8FBFA] border border-[#DFE7E2] p-5 flex flex-col justify-between">
                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed italic mb-4">
                      &ldquo;Lingkungan belajarnya hangat dan tidak menekan anak usia SD. Putri kami senang mengikuti klub KSM IPA dan Pramuka Siaga karena guru-gurunya sabar mendampingi dari dasar.&rdquo;
                    </p>
                    <div className="pt-3 border-t border-[#E6EEE9]">
                      <p className="text-xs font-bold text-[#0E2440]">Rahmat Hidayat</p>
                      <p className="text-[11px] text-[#1F6FA8]">Wali Santri Kelas 6A · Nabila Azka</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Banner Callout PPDB Gelap Hijau Zamrud */}
              <div className="rounded-3xl bg-gradient-to-br from-[#0D2A47] via-[#123B66] to-[#164C7A] text-white p-6 sm:p-9 lg:p-10 shadow-lg border border-sky-800/40">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  {/* Kiri Banner */}
                  <div className="lg:col-span-7 space-y-5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold tracking-wider uppercase">
                      <span className="px-3 py-1 rounded-md bg-white/10 border border-white/15 text-[#F3C653]">
                        Penerimaan Santri Baru 2027/2028
                      </span>
                      <span className="text-sky-200">· Gelombang 1 Dibuka</span>
                    </div>

                    <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight text-white [text-wrap:balance]">
                      Wujudkan Generasi Qur&apos;ani &amp; Berprestasi Bersama {sekolahInfo.nama_madrasah}
                    </h2>

                    <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed max-w-2xl">
                      Pendidikan dasar Islam terpadu dengan bimbingan tahfidz Juz 30, Kurikulum Merdeka Madrasah, penguatan literasi sains, dan pembiasaan akhlakul karimah dalam suasana belajar yang hangat serta aman.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div className="flex items-center gap-2.5 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-xs font-semibold">
                        <BookOpen className="w-4 h-4 text-[#F3C653] shrink-0" />
                        <span>Tahfidz Juz 30 &amp; Adab Harian</span>
                      </div>
                      <div className="flex items-center gap-2.5 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-xs font-semibold">
                        <Award className="w-4 h-4 text-[#F3C653] shrink-0" />
                        <span>Beasiswa Prestasi &amp; Yatim Dhuafa</span>
                      </div>
                      <div className="flex items-center gap-2.5 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-xs font-semibold">
                        <Users className="w-4 h-4 text-[#F3C653] shrink-0" />
                        <span>Rombel Nyaman Maks 28 Siswa</span>
                      </div>
                      <div className="flex items-center gap-2.5 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-xs font-semibold">
                        <GraduationCap className="w-4 h-4 text-[#F3C653] shrink-0" />
                        <span>Klub KSM, Pramuka &amp; Kaligrafi</span>
                      </div>
                    </div>
                  </div>

                  {/* Kanan Banner: Kotak Pendaftaran Cepat */}
                  <div className="lg:col-span-5">
                    <div className="rounded-2xl bg-black/20 backdrop-blur-sm border border-white/15 p-5 sm:p-6 space-y-3.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#F3C653]">
                        Pendaftaran Cepat
                      </p>

                      <button
                        type="button"
                        onClick={() => setActiveRole('ppdb')}
                        className="w-full py-3.5 px-4 rounded-xl bg-[#EBB22E] hover:bg-[#d99f26] text-[#0E2440] text-sm font-extrabold flex items-center justify-between gap-2 transition-all active:scale-95 cursor-pointer shadow-sm"
                      >
                        <div className="text-left">
                          <span className="block leading-tight">Daftar PPDB Online</span>
                          <span className="block text-[11px] font-semibold text-[#0E2440]/80">
                            Formulir Daring &amp; Cetak Kartu Resmi
                          </span>
                        </div>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowWaModal(true)}
                        className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4 text-[#22A7E0]" />
                        <span>Konsultasi Syarat via WhatsApp</span>
                      </button>

                      <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                        <button
                          type="button"
                          onClick={() => handleNavClick('ppdb')}
                          className="py-2 px-3 rounded-lg bg-white/5 hover:bg-white/15 text-sky-100 font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5 text-[#F3C653]" />
                          <span>Info &amp; Syarat PPDB</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setKategoriUnduhan('Brosur');
                            handleNavClick('unduhan');
                          }}
                          className="py-2 px-3 rounded-lg bg-white/5 hover:bg-white/15 text-sky-100 font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <FileDown className="w-3.5 h-3.5 text-[#F3C653]" />
                          <span>Unduh Brosur</span>
                        </button>
                      </div>

                      <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-sky-200">
                        <span>Hotline Informasi:</span>
                        <span className="font-bold text-white tabular-nums">{sekolahInfo.telepon}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Daftar Gelombang & Sisa Kuota Langsung */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {ppdbGelombang.map((gel) => {
                  const terpakai = ppdbPendaftar.filter(
                    (p) => p.gelombang_id === gel.id && p.status_seleksi !== 'Ditolak'
                  ).length;
                  const sisa = Math.max(0, gel.kuota_total - terpakai);
                  const isOpen = gel.status === 'Dibuka';
                  const fallbackImg =
                    gel.gambar ||
                    (gel.kode === 'G1'
                      ? '/src/assets/images/mi_ppdb_poster_1796119500473.jpg'
                      : gel.kode === 'G2'
                      ? '/src/assets/images/hero_madrasah_campus_1796029076128.jpg'
                      : '/src/assets/images/news_tahfidz_ceremony_1796029076247.jpg');

                  return (
                      <div
                        key={gel.id}
                        className={`rounded-2xl border overflow-hidden transition-all flex flex-col justify-between shadow-xs ${
                          isOpen
                            ? 'bg-white border-sky-400 shadow-sm ring-1 ring-sky-200'
                            : 'bg-white/95 border-[#DFE7E2]'
                        }`}
                      >
                        <div>
                          {/* Banner Gelombang PPDB */}
                          <div className="relative aspect-[16/9] w-full bg-[#0D2A47] overflow-hidden">
                            <img
                              src={fallbackImg}
                              alt={gel.nama}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                            <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded bg-sky-600/95 text-white text-[11px] font-bold shadow-xs">
                                {gel.kode}
                              </span>
                              <span className="px-2 py-0.5 rounded bg-black/60 text-amber-300 text-[10px] font-semibold border border-white/20">
                                {gel.jalur}
                              </span>
                            </div>
                            <div className="absolute top-2.5 right-2.5">
                              <StatusBadge
                                label={gel.status}
                                tone={isOpen ? 'sky' : gel.status === 'Akan Datang' ? 'amber' : 'slate'}
                              />
                            </div>
                            <div className="absolute bottom-2 left-2.5 right-2.5 text-white">
                              <h3 className="text-xs sm:text-sm font-bold truncate drop-shadow-sm">{gel.nama}</h3>
                            </div>
                          </div>

                          <div className="p-4 sm:p-5">
                            <p className="text-xs text-slate-500 tabular-nums mb-2 font-medium flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{formatTanggalId(gel.tanggal_buka)} s.d. {formatTanggalId(gel.tanggal_tutup)}</span>
                            </p>
                            <p className="text-xs sm:text-[13px] text-slate-600 mb-2 leading-relaxed line-clamp-2">
                              {gel.keterangan}
                            </p>
                          </div>
                        </div>

                      <div>
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs sm:text-sm mb-3">
                          <span className="text-slate-600">Sisa Kuota Kursi</span>
                          <span className="font-bold text-[#0E2440] tabular-nums">
                            {sisa} / {gel.kuota_total} kursi
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveRole('ppdb')}
                          className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer ${
                            isOpen
                              ? 'bg-[#123B66] text-white hover:bg-[#195A8C]'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          <span>{isOpen ? 'Daftar di Gelombang Ini' : 'Lihat Detail Persyaratan'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* SECTION 8: PERTANYAAN YANG SERING DIAJUKAN (FAQ) */}
          <section id="faq-madrasah" className="bg-white border-t border-[#DFE7E2] py-12 lg:py-16">
            <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
                {/* Kolom Kiri FAQ */}
                <div className="lg:col-span-4 flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <HelpCircle className="w-4 h-4 text-[#1F6FA8]" />
                      <p className="text-xs font-semibold text-[#1F6FA8]">Pusat Informasi &amp; Jawaban</p>
                    </div>
                    <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0E2440] tracking-tight leading-snug mb-2">
                      Pertanyaan yang Sering Diajukan
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      Temukan jawaban praktis mengenai pendaftaran santri baru, pembinaan tahfidz, penggunaan Syafi&apos;iyahCBT, dan tata tertib madrasah.
                    </p>
                  </div>

                  {/* Kartu Konsultasi Langsung & Jam Layanan */}
                  <div className="rounded-2xl border border-[#DFE7E2] bg-[#F8FBFA] p-5 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#123B66] text-white flex items-center justify-center shrink-0">
                        <MessageCircle className="w-5 h-5 text-[#F3C653]" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#1F6FA8]">
                          Konsultasi Langsung
                        </p>
                        <h3 className="text-sm font-bold text-[#0E2440]">Punya Pertanyaan Lain?</h3>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Tim panitia PPDB dan wali kelas siap memberikan penjelasan lengkap secara ramah melalui WhatsApp resmi madrasah.
                    </p>

                    <div className="pt-3 border-t border-[#DFE7E2] space-y-1.5 text-[11px]">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Loket Tata Usaha</span>
                        <span className="font-semibold text-[#0E2440] tabular-nums">Senin – Sabtu, 07.00 – 14.00</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Kontak Resmi</span>
                        <span className="font-semibold text-[#1F6FA8] tabular-nums">{sekolahInfo.telepon}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowWaModal(true)}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#22A7E0] hover:bg-[#1E93C4] text-white text-xs font-bold flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer shadow-xs"
                    >
                      <MessageCircle className="w-4 h-4 fill-white" />
                      <span>Chat WhatsApp Sekarang</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavClick('unduhan')}
                      className="w-full pt-2 border-t border-[#DFE7E2] inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[#123B66] hover:text-[#1D6CA4] cursor-pointer"
                    >
                      <span>Buka Pusat Unduhan &amp; Panduan</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Kolom Kanan Accordion FAQ */}
                <div className="lg:col-span-8 flex flex-col justify-between gap-3">
                  {FAQ_MI.map((item, idx) => {
                    const isOpen = openFaqIdx === idx;
                    return (
                      <div
                        key={item.nomor}
                        className={`rounded-2xl border transition-colors ${
                          isOpen
                            ? 'bg-[#F8FBFA] border-sky-300 shadow-2xs'
                            : 'bg-white border-[#DFE7E2] hover:border-sky-200'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                          aria-expanded={isOpen}
                          className="w-full px-4 sm:px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span
                              className={`w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 tabular-nums transition-colors ${
                                isOpen
                                  ? 'bg-[#123B66] text-white'
                                  : 'bg-[#FDF8EC] text-[#9A6B11] border border-[#F3DFB0]'
                              }`}
                            >
                              {item.nomor}
                            </span>
                            <span className="text-xs sm:text-sm font-bold text-[#0E2440] leading-snug">
                              {item.pertanyaan}
                            </span>
                          </div>
                          <ChevronDown
                            className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-[#123B66]' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="px-4 sm:px-5 pb-4 pl-[60px] sm:pl-[68px]">
                            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed border-t border-[#DFE7E2] pt-3">
                              {item.jawaban}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* 8. FOOTER RESMI MADRASAH */}
      <footer className="bg-[#0A1D33] text-slate-300 pt-14 pb-10 border-t border-[#113455] mt-auto">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-10 border-b border-white/10">
            {/* Kolom 1: Profil Singkat */}
            <div className="lg:col-span-3 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-white p-1 flex items-center justify-center shrink-0 shadow-md">
                  <img
                    src={logoSrc}
                    alt={`Logo ${sekolahInfo.nama_madrasah}`}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <h3 className="font-extrabold text-white text-sm tracking-tight leading-tight">
                    {sekolahInfo.nama_madrasah}
                  </h3>
                  <p className="text-[10px] text-sky-400 font-medium">MADRASAH IBTIDAIYAH TERPADU</p>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Lembaga Pendidikan Dasar Islam Terpadu yang memadukan pembinaan tahfidz Al-Qur&apos;an, Kurikulum Merdeka Madrasah, serta penanaman akhlakul karimah sejak dini.
              </p>
            </div>

            {/* Kolom 2: Navigasi Madrasah */}
            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-xs font-bold text-amber-400 uppercase tracking-widest">
                NAVIGASI MADRASAH
              </h4>
              <ul className="space-y-2 text-xs text-slate-300">
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveMenu('profil');
                      setActiveView('profil');
                      setProfilTab('profil_sejarah');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span className="text-sky-400 font-bold">›</span>
                    <span>Profil Madrasah</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveMenu('profil');
                      setActiveView('profil');
                      setProfilTab('visi_misi');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span className="text-sky-400 font-bold">›</span>
                    <span>Visi &amp; Misi Madrasah</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavClick('program_mi')}
                    className="hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span className="text-sky-400 font-bold">›</span>
                    <span>Kurikulum &amp; Program Tahfidz</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavClick('karya_siswa')}
                    className="hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span className="text-sky-400 font-bold">›</span>
                    <span>Karya &amp; Inovasi Siswa</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavClick('galeri')}
                    className="hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span className="text-sky-400 font-bold">›</span>
                    <span>Galeri Kegiatan Santri</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavClick('fasilitas')}
                    className="hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span className="text-sky-400 font-bold">›</span>
                    <span>Sarana &amp; Fasilitas</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavClick('berita')}
                    className="hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span className="text-sky-400 font-bold">›</span>
                    <span>Kabar &amp; Prestasi Siswa</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setShowWaModal(true)}
                    className="hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span className="text-sky-400 font-bold">›</span>
                    <span>Hubungi Kami</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* Kolom 3: Layanan Digital */}
            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-xs font-bold text-amber-400 uppercase tracking-widest">
                LAYANAN DIGITAL
              </h4>
              <ul className="space-y-2 text-xs text-slate-300">
                <li>
                  <button
                    type="button"
                    onClick={() => setShowLoginModal(true)}
                    className="hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span className="text-sky-400 font-bold">›</span>
                    <span>Portal Syafi&apos;iyahCBT</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavClick('ppdb')}
                    className="hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span className="text-sky-400 font-bold">›</span>
                    <span>Informasi PPDB Online</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavClick('fasilitas')}
                    className="hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span className="text-sky-400 font-bold">›</span>
                    <span>Perpustakaan &amp; Masjid</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavClick('unduhan')}
                    className="hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span className="text-sky-400 font-bold">›</span>
                    <span>Download Dokumen</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveView('beranda');
                      setTimeout(
                        () => document.getElementById('faq-madrasah')?.scrollIntoView({ behavior: 'smooth' }),
                        60
                      );
                    }}
                    className="hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span className="text-sky-400 font-bold">›</span>
                    <span>Tanya Jawab (FAQ)</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* Kolom 4: Alamat & Peta Google Maps */}
            <div className="lg:col-span-3 space-y-3">
              <div className="rounded-2xl bg-[#081629] border border-sky-500/30 p-4 shadow-lg">
                <p className="text-[10px] font-bold text-amber-400 uppercase tracking-widest mb-1">
                  ALAMAT RESMI
                </p>
                <h5 className="text-xs font-bold text-white mb-1">
                  {sekolahInfo.nama_madrasah}
                </h5>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(sekolahInfo.nama_madrasah + ' ' + sekolahInfo.alamat)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-slate-300 leading-relaxed mb-3 hover:text-white hover:underline block cursor-pointer"
                  title="Buka lokasi di Google Maps"
                >
                  {sekolahInfo.alamat}
                </a>

                <div className="rounded-xl overflow-hidden border border-sky-500/20 bg-[#E6F2EC] h-28 relative">
                  {/* Peta Visual Lingkungan Madrasah */}
                  <svg
                    viewBox="0 0 280 120"
                    className="absolute inset-0 w-full h-full opacity-75"
                    aria-hidden="true"
                  >
                    <rect width="280" height="120" fill="#E6F2EC" />
                    <path d="M0 32 L280 54 M0 88 L280 68" stroke="#FFFFFF" strokeWidth="7" fill="none" />
                    <path d="M72 0 L95 120 M198 0 L176 120" stroke="#FFFFFF" strokeWidth="6" fill="none" />
                    <rect x="108" y="34" width="56" height="38" rx="6" fill="#C8E4D5" />
                  </svg>
                  <div className="relative z-10 h-full flex flex-col items-center justify-center pb-7 px-2 text-center">
                    <div className="w-7 h-7 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-md mb-1 border-2 border-white">
                      <MapPin className="w-3.5 h-3.5" />
                    </div>
                    <p className="text-[10px] font-extrabold text-[#0E2440] bg-white/90 px-2 py-0.5 rounded shadow-2xs truncate max-w-full">
                      {sekolahInfo.nama_madrasah}
                    </p>
                  </div>
                  <div className="absolute bottom-2 left-2 right-2 z-10">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(sekolahInfo.nama_madrasah + ' ' + sekolahInfo.alamat)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full py-1.5 px-2.5 rounded bg-white hover:bg-slate-50 text-slate-900 text-[11px] font-bold shadow-xs flex items-center justify-center gap-1 transition-colors"
                    >
                      <span>Buka Google Maps</span>
                      <ExternalLink className="w-3 h-3 text-sky-600" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>© 2026 {sekolahInfo.nama_madrasah} · Seluruh Hak Cipta Dilindungi.</p>
            <p className="text-slate-400">
              Sistem Informasi Manajemen Madrasah Ibtidaiyah &amp; Syafi&apos;iyahCBT
            </p>
          </div>
        </div>
      </footer>

      {/* 9. FLOATING WHATSAPP BUTTON (Sesuai Tombol Pojok Kanan Bawah di Screenshot) */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 max-w-[calc(100vw-2rem)]">
        <button
          type="button"
          onClick={() => setShowWaModal(true)}
          className="flex items-center gap-2 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-full bg-[#22A7E0] hover:bg-[#1E93C4] text-white font-bold text-xs sm:text-sm shadow-xl transition-transform hover:scale-105 cursor-pointer"
          aria-label="Chat Panitia PPDB"
        >
          <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 fill-white shrink-0" />
          <span>Chat Panitia PPDB</span>
        </button>
      </div>

      {/* 10. MODAL SIMULASI UNDUH APK */}
      {showApkModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-sky-600" />
                <h3 className="font-bold text-base text-[#0F172A]">Mengunduh Al-Falah Mobile</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowApkModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-5 space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-600">AlFalah-Mobile-v2.4.0.apk (64.7 MB)</span>
                  <span className="text-sky-700 font-bold">{downloadProgress}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sky-500 rounded-full transition-all duration-300"
                    style={{ width: `${downloadProgress}%` }}
                  />
                </div>
              </div>

              {downloadProgress >= 100 ? (
                <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900 flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-bold">Unduhan Selesai!</strong>
                    File APK siap dipasang. Jika ada peringatan Google Play Protect, pilih &quot;Tetap instal&quot; untuk melanjutkan.
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 leading-relaxed">
                  Menghubungkan langsung ke server repositori resmi {sekolahInfo.nama_madrasah}...
                </p>
              )}

              <div className="rounded-lg bg-slate-50 p-3 text-[11px] font-mono text-slate-600 space-y-1">
                <p>Checksum: SHA-256 Terverifikasi</p>
                <p className="truncate text-slate-400">{hashString}</p>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShowApkModal(false)}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 11. MODAL PANDUAN PWA iOS */}
      {showIosModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Apple className="w-5 h-5 text-[#0F172A]" />
                <h3 className="font-bold text-base text-[#0F172A]">Panduan Pasang PWA iPhone & iPad</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIosModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 space-y-3.5 text-xs text-slate-700">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="w-6 h-6 rounded-full bg-sky-600 text-white font-bold flex items-center justify-center shrink-0 text-xs">
                  1
                </span>
                <div>
                  <strong className="text-slate-900">Buka di Browser Safari</strong>
                  <p className="text-slate-500 mt-0.5">Buka tautan website resmi madrasah ini melalui aplikasi Safari di iPhone/iPad Anda.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="w-6 h-6 rounded-full bg-sky-600 text-white font-bold flex items-center justify-center shrink-0 text-xs">
                  2
                </span>
                <div>
                  <strong className="text-slate-900">Tekan Tombol Bagikan (Share)</strong>
                  <p className="text-slate-500 mt-0.5">Tekan ikon persegi dengan panah mengarah ke atas di bagian bawah layar Safari.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="w-6 h-6 rounded-full bg-sky-600 text-white font-bold flex items-center justify-center shrink-0 text-xs">
                  3
                </span>
                <div>
                  <strong className="text-slate-900">Pilih &quot;Tambah ke Layar Utama&quot;</strong>
                  <p className="text-slate-500 mt-0.5">Gulir ke bawah dan pilih opsi <em>&quot;Add to Home Screen&quot;</em>. Ikon Al-Falah Mobile akan langsung terpasang di layar utama Anda tanpa melalui App Store.</p>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShowIosModal(false)}
                className="px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700"
              >
                Saya Mengerti
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 12. MODAL KONSULTASI WHATSAPP PANITIA PPDB */}
      {showWaModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#22A7E0] text-white flex items-center justify-center">
                  <MessageCircle className="w-4 h-4 fill-white" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#0F172A]">Panitia PPDB Madrasah</h3>
                  <p className="text-[11px] text-sky-600">Online · Layanan Konsultasi Cepat</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowWaModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 space-y-3">
              <p className="text-xs text-slate-600 leading-relaxed">
                Ada pertanyaan seputar persyaratan masuk, tes tahfidz, atau bantuan pendaftaran daring? Hubungi panitia resmi {sekolahInfo.nama_madrasah}:
              </p>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Nomor WhatsApp:</span>
                  <span className="font-bold text-[#0F172A]">{sekolahInfo.telepon}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Jam Layanan:</span>
                  <span className="font-semibold text-slate-700">07:30 – 15:30 WIB</span>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-sky-50 border border-sky-200 text-xs text-sky-900">
                Pesan otomatis disiapkan: <em>&quot;Assalamu&apos;alaikum Panitia PPDB {sekolahInfo.nama_madrasah}, saya ingin bertanya tentang pendaftaran siswa baru...&quot;</em>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowWaModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
              >
                Batal
              </button>
              <a
                href={`https://wa.me/62${sekolahInfo.telepon.replace(/^0/, '').replace(/\D/g, '')}?text=Assalamu%27alaikum%20Panitia%20PPDB%20${encodeURIComponent(sekolahInfo.nama_madrasah)}`}
                target="_blank"
                rel="noreferrer"
                onClick={() => setShowWaModal(false)}
                className="px-4 py-2 rounded-lg bg-[#22A7E0] hover:bg-[#1E93C4] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs"
              >
                <MessageCircle className="w-3.5 h-3.5 fill-white" />
                <span>Buka WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* 13. MODAL BACA BERITA */}
      {selectedBerita && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-lg">
            <div className="h-56 overflow-hidden bg-slate-100 relative">
              <ImageWithFallback
                src={selectedBerita.gambar_url}
                alt={selectedBerita.judul}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedBerita(null)}
                className="absolute top-3 right-3 p-2 rounded-lg bg-white/90 text-slate-900 hover:bg-white cursor-pointer"
                aria-label="Tutup berita"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                <span className="font-semibold text-sky-700">{selectedBerita.kategori}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{formatTanggalId(selectedBerita.tanggal)}</span>
                <span aria-hidden="true">·</span>
                <span>Oleh {selectedBerita.penulis}</span>
              </div>
              <h3 className="text-xl font-bold text-[#0F172A] mb-3">{selectedBerita.judul}</h3>
              <p className="text-[15px] text-slate-700 leading-relaxed whitespace-pre-line">
                {selectedBerita.isi}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 14. MODAL SAMBUTAN & VISI MISI MADRASAH */}
      {showSambutanModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 shrink-0">
                  <ImageWithFallback
                    src={sekolahInfo.kepala_image}
                    alt={sekolahInfo.kepala_madrasah}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#1F6FA8]">Sambutan &amp; Visi Misi</p>
                  <h3 className="text-base font-bold text-[#0E2440]">{sekolahInfo.kepala_madrasah}</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSambutanModal(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Tutup Sambutan"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-5 text-sm text-slate-700 leading-relaxed">
              <p className="italic bg-[#F5F8F6] border border-[#DFE7E2] rounded-xl p-4">
                “Assalamu&apos;alaikum warahmatullahi wabarakatuh.{' '}
                {sekolahInfo.sambutan ||
                  'Kami berkomitmen menghadirkan pendidikan dasar Islam yang hangat, tertib, dan terukur. Orang tua dapat memantau perkembangan hafalan Al-Qur’an, kehadiran, serta nilai akademik ananda secara terbuka bersama dewan guru.'}
                ”
              </p>

              <div>
                <h4 className="font-bold text-[#0E2440] mb-1.5">Visi Madrasah</h4>
                <p className="text-slate-700">{sekolahInfo.visi}</p>
              </div>

              <div>
                <h4 className="font-bold text-[#0E2440] mb-2">Misi Madrasah</h4>
                <ol className="space-y-2">
                  {sekolahInfo.misi.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="text-xs font-bold text-[#123B66] bg-sky-50 px-2 py-0.5 rounded mt-0.5 tabular-nums shrink-0">
                        0{idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 15. MODAL GALERI KEGIATAN (SLIDE KIRI/KANAN) */}
      {galleryModalState &&
        (() => {
          const { items, index, direction } = galleryModalState;
          const activeFoto = items[index] ?? items[0];
          if (!activeFoto) return null;

          return (
            <div
              className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
              onClick={(e) => {
                if (e.target === e.currentTarget) setGalleryModalState(null);
              }}
              role="dialog"
              aria-modal="true"
              aria-label={`Galeri: ${activeFoto.judul}`}
            >
              <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200">
                {/* Area Foto Slide Kanan / Kiri */}
                <div className="relative h-72 sm:h-96 bg-[#091829] overflow-hidden select-none">
                  <AnimatePresence initial={false} custom={direction} mode="sync">
                    <motion.div
                      key={activeFoto.id}
                      custom={direction}
                      variants={heroSlideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      drag={items.length > 1 ? 'x' : false}
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.18}
                      onDragEnd={(_, info) => {
                        if (info.offset.x < -45 || info.velocity.x < -280) {
                          nextGallerySlide();
                        } else if (info.offset.x > 45 || info.velocity.x > 280) {
                          prevGallerySlide();
                        }
                      }}
                      className="absolute inset-0 cursor-grab active:cursor-grabbing will-change-transform"
                    >
                      <ImageWithFallback
                        src={activeFoto.gambar}
                        alt={activeFoto.judul}
                        className="w-full h-full object-cover pointer-events-none"
                      />
                    </motion.div>
                  </AnimatePresence>

                  {/* Scrim Halus Atas & Bawah */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#091829]/75 via-transparent to-[#091829]/45 z-[1]" />

                  {/* Penghitung Slide & Kategori di Kiri Atas */}
                  <div className="pointer-events-none absolute top-3.5 left-3.5 z-10 flex items-center gap-2 bg-[#091829]/70 backdrop-blur-md border border-white/20 rounded-xl px-3 py-1.5 text-white">
                    <span className="text-[11px] font-bold tabular-nums text-[#F3C653]">
                      {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                    </span>
                    <span className="text-white/30" aria-hidden="true">·</span>
                    <span className="text-[11px] font-medium text-sky-100">
                      {activeFoto.kategori}
                    </span>
                  </div>

                  {/* Tombol Tutup di Kanan Atas */}
                  <button
                    type="button"
                    onClick={() => setGalleryModalState(null)}
                    className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-xl bg-[#091829]/75 hover:bg-[#091829] backdrop-blur-md border border-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
                    aria-label="Tutup galeri"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  {/* Tombol Slide Kiri & Kanan */}
                  {items.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={prevGallerySlide}
                        aria-label="Foto galeri sebelumnya"
                        className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#091829]/70 hover:bg-[#091829]/95 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shadow-lg transition-all duration-150 hover:scale-105 active:scale-95 cursor-pointer"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={nextGallerySlide}
                        aria-label="Foto galeri berikutnya"
                        className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#091829]/70 hover:bg-[#091829]/95 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shadow-lg transition-all duration-150 hover:scale-105 active:scale-95 cursor-pointer"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}
                </div>

                {/* Detail & Navigasi Thumbnail Strip */}
                <div className="p-5 space-y-4">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeFoto.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <p className="text-xs font-semibold text-[#1F6FA8] mb-1">
                        {activeFoto.kegiatan} · {activeFoto.tanggal}
                      </p>
                      <h3 className="text-lg font-bold text-[#0E2440] mb-1.5">
                        {activeFoto.judul}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {activeFoto.deskripsi}
                      </p>
                    </motion.div>
                  </AnimatePresence>

                  {items.length > 1 && (
                    <div className="pt-3 border-t border-slate-100">
                      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
                        {items.map((thumb, idx) => {
                          const isCurrent = idx === index;
                          return (
                            <button
                              key={thumb.id}
                              type="button"
                              onClick={() => goToGallerySlide(idx)}
                              aria-label={`Lihat foto ${idx + 1}: ${thumb.judul}`}
                              aria-current={isCurrent ? 'true' : undefined}
                              className={`relative w-16 h-12 rounded-lg overflow-hidden shrink-0 cursor-pointer transition-all duration-150 ${
                                isCurrent
                                  ? 'ring-2 ring-[#123B66] ring-offset-1 opacity-100 scale-100'
                                  : 'opacity-60 hover:opacity-95 border border-slate-200'
                              }`}
                            >
                              <ImageWithFallback
                                src={thumb.gambar}
                                alt={thumb.judul}
                                className="w-full h-full object-cover"
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })()}

      {/* 16. MODAL DETAIL FASILITAS */}
      {selectedFacility && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="relative h-64 bg-slate-100">
              <ImageWithFallback
                src={selectedFacility.gambar}
                alt={selectedFacility.nama}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedFacility(null)}
                className="absolute top-3 right-3 p-2 rounded-lg bg-white/90 text-slate-900 hover:bg-white cursor-pointer"
                aria-label="Tutup fasilitas"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">
              <p className="text-xs font-semibold text-[#1F6FA8] mb-1">{selectedFacility.kategori}</p>
              <h3 className="text-lg font-bold text-[#0E2440] mb-2">{selectedFacility.nama}</h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-3">{selectedFacility.deskripsi}</p>
              <p className="text-xs font-medium text-slate-500 pt-3 border-t border-slate-100">
                {selectedFacility.sorotan}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 16b. MODAL DETAIL KARYA SISWA MI */}
      {selectedKarya && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100 mb-4">
              <div>
                <p className="text-xs font-semibold text-[#1F6FA8]">
                  {selectedKarya.kategori} · {selectedKarya.periode}
                </p>
                <h3 className="text-lg font-bold text-[#0E2440] mt-0.5">{selectedKarya.judul}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedKarya(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Tutup detail karya"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-sm text-slate-700">
              <div className="rounded-xl bg-[#FDF8EC] border border-[#F3DFB0] px-3.5 py-2.5 text-xs font-bold text-[#9A6B11]">
                {selectedKarya.sorotan}
              </div>

              <p className="leading-relaxed text-slate-600">{selectedKarya.detailLengkap}</p>

              <div className="rounded-xl bg-[#F8FBFA] border border-[#DFE7E2] p-4 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Siswa Penyusun:</span>
                  <span className="font-bold text-[#0E2440]">{selectedKarya.penyusun}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Guru Pembimbing:</span>
                  <span className="font-semibold text-[#0E2440]">{selectedKarya.pembimbing}</span>
                </div>
                <div className="pt-2 border-t border-[#DFE7E2] text-slate-500">
                  {selectedKarya.kataKunci}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 17. MODAL LOGIN SYAFI'IYAH CBT */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="relative w-full max-w-6xl my-auto animate-in zoom-in-95 duration-200 rounded-3xl overflow-hidden shadow-2xl border border-sky-500/30">
            <button
              type="button"
              onClick={() => setShowLoginModal(false)}
              className="absolute top-4 right-4 sm:top-6 sm:right-6 z-50 p-2.5 rounded-full bg-black/60 text-slate-300 hover:text-white hover:bg-black/90 cursor-pointer border border-sky-500/40 transition-colors"
              aria-label="Tutup Layar Login"
              title="Tutup Layar Login"
            >
              <X className="w-5 h-5" />
            </button>
            <LoginPortal onClose={() => setShowLoginModal(false)} isModal={true} />
          </div>
        </div>
      )}
    </div>
  );
};
