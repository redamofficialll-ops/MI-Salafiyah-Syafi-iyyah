import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Building2,
  Calendar,
  Download,
  Edit3,
  ExternalLink,
  FileCheck2,
  FileText,
  HelpCircle,
  Image as ImageIcon,
  KeyRound,
  Landmark,
  Newspaper,
  Palette,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { ImageWithFallback } from './ui/ImageWithFallback';
import { useSimm } from '../context/SimmContext';
import { TODAY_ISO } from '../data/seedData';
import {
  AgendaAkademik,
  AppUserAccount,
  BeritaSekolah,
  DokumenKategoriKey,
  DokumenUnduhanItem,
  FaqItem,
  FasilitasItem,
  GaleriItem,
  InfoLainnyaConfig,
  InfoLainnyaKategoriKey,
  KaryaSiswaItem,
  PpdbGelombang,
  PrestasiItem,
  ProfileGtk,
  ProgramPilarItem,
  RoleId,
} from '../types/simm';
import { formatTanggalId } from '../utils/helpers';
import { downloadUploadedDokumenFile } from '../utils/dokumenDownload';

type CmsSection =
  | 'profil'
  | 'guru'
  | 'berita'
  | 'agenda'
  | 'prestasi'
  | 'galeri'
  | 'fasilitas'
  | 'karya'
  | 'program'
  | 'faq'
  | 'spmb'
  | 'unduhan'
  | 'akun';

const readImageAsDataUrl = (file: File, onLoad: (url: string) => void) => {
  const reader = new FileReader();
  reader.onload = () => {
    const rawResult = reader.result;
    if (typeof rawResult !== 'string') return;
    if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
      onLoad(rawResult);
      return;
    }
    const img = new Image();
    img.onload = () => {
      const maxDim = 1280;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        onLoad(rawResult);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      const compressed = canvas.toDataURL(outputType, 0.82);
      onLoad(compressed.length < rawResult.length ? compressed : rawResult);
    };
    img.onerror = () => onLoad(rawResult);
    img.src = rawResult;
  };
  reader.readAsDataURL(file);
};

export interface CmsUpdateCenterProps {
  activeSection?: CmsSection;
}

export const CmsUpdateCenter: React.FC<CmsUpdateCenterProps> = ({ activeSection }) => {
  const {
    adminMenu,
    setAdminMenu,
    sekolahInfo,
    updateSekolahInfo,
    berita,
    tambahBerita,
    editBerita,
    togglePublikasiBerita,
    hapusBerita,
    agenda,
    tambahAgenda,
    editAgenda,
    hapusAgenda,
    prestasiList,
    tambahPrestasi,
    editPrestasi,
    hapusPrestasi,
    galeriList,
    tambahGaleri,
    editGaleri,
    hapusGaleri,
    fasilitasList,
    tambahFasilitas,
    editFasilitas,
    hapusFasilitas,
    karyaList,
    tambahKarya,
    editKarya,
    hapusKarya,
    pilarProgramList,
    updateProgramPilar,
    faqList,
    tambahFaq,
    editFaq,
    hapusFaq,
    ppdbGelombang,
    updatePpdbGelombang,
    dokumenList,
    tambahDokumen,
    editDokumen,
    hapusDokumen,
    uploadDokumenFile,
    infoLainnyaConfig,
    updateInfoLainnyaConfig,
    profiles,
    tambahGtk,
    editGtk,
    hapusGtk,
    accounts,
    currentUser,
    ubahPasswordAkun,
    toggleStatusAkun,
    hapusAkun,
    tambahAkun,
    setActiveRole,
    flushPendingChanges,
    showToast,
  } = useSimm();

  const CMS_SECTIONS: CmsSection[] = [
    'profil',
    'guru',
    'berita',
    'agenda',
    'prestasi',
    'galeri',
    'fasilitas',
    'karya',
    'program',
    'faq',
    'spmb',
    'unduhan',
    'akun',
  ];
  const section: CmsSection =
    activeSection ??
    (CMS_SECTIONS.includes(adminMenu as CmsSection) ? (adminMenu as CmsSection) : 'profil');

  // 1. Profil & Identitas State
  const buildProfilFormFromSekolah = (info: typeof sekolahInfo) => ({
    nama_madrasah: info.nama_madrasah,
    yayasan: info.yayasan ?? 'Yayasan Pendidikan Islam Al-Fadly',
    nsm: info.nsm,
    npsn: info.npsn,
    akreditasi: info.akreditasi,
    tagline: info.tagline,
    alamat: info.alamat,
    telepon: info.telepon,
    email: info.email,
    website: info.website,
    kepala_madrasah: info.kepala_madrasah,
    nip_kepala: info.nip_kepala,
    hero_eyebrow: info.hero_eyebrow ?? "Madrasah Ibtidaiyah · Salafiyah Syafi'iyyah",
    hero_headline: info.hero_headline ?? 'Berilmu, Berakhlak, Berprestasi',
    hero_subheadline: info.hero_subheadline ?? '',
    visi: info.visi,
    misiText: info.misi.join('\n'),
    sambutan: info.sambutan ?? '',
    sejarah: info.sejarah ?? '',
    logo_url: info.logo_url ?? '/assets/aistudio/Dokumen_dari_Gilang_langgi07__ce34cc8e',
    hero_image: info.hero_image,
    kepala_image: info.kepala_image,
  });

  const [profilForm, setProfilFormRaw] = useState(() => buildProfilFormFromSekolah(sekolahInfo));
  const profilFormRef = useRef(profilForm);
  profilFormRef.current = profilForm;
  const profilDirtyRef = useRef(false);
  const profilSyncTimerRef = useRef<number | null>(null);
  const lastCommittedProfilJsonRef = useRef<string>('');
  const fallbackMisiRef = useRef(sekolahInfo.misi);
  fallbackMisiRef.current = sekolahInfo.misi;
  const updateSekolahInfoRef = useRef(updateSekolahInfo);
  updateSekolahInfoRef.current = updateSekolahInfo;

  const buildSekolahPatchFromForm = (form: typeof profilForm) => {
    const misiArr = form.misiText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    return {
      nama_madrasah: form.nama_madrasah.trim(),
      yayasan: form.yayasan.trim(),
      nsm: form.nsm.trim(),
      npsn: form.npsn.trim(),
      akreditasi: form.akreditasi.trim(),
      tagline: form.tagline.trim(),
      alamat: form.alamat.trim(),
      telepon: form.telepon.trim(),
      email: form.email.trim(),
      website: form.website.trim(),
      kepala_madrasah: form.kepala_madrasah.trim(),
      nip_kepala: form.nip_kepala.trim(),
      hero_eyebrow: form.hero_eyebrow.trim(),
      hero_headline: form.hero_headline.trim(),
      hero_subheadline: form.hero_subheadline.trim(),
      visi: form.visi.trim(),
      misi: misiArr.length > 0 ? misiArr : fallbackMisiRef.current,
      sambutan: form.sambutan.trim(),
      sejarah: form.sejarah.trim(),
      logo_url: form.logo_url.trim(),
      hero_image: form.hero_image.trim(),
      kepala_image: form.kepala_image.trim(),
    };
  };

  const commitProfilFormToContext = useCallback((silent: boolean) => {
    if (profilSyncTimerRef.current !== null) {
      window.clearTimeout(profilSyncTimerRef.current);
      profilSyncTimerRef.current = null;
    }
    const patch = buildSekolahPatchFromForm(profilFormRef.current);
    lastCommittedProfilJsonRef.current = JSON.stringify(patch);
    profilDirtyRef.current = false;
    updateSekolahInfoRef.current(patch, { silent });
  }, []);

  const setProfilForm: React.Dispatch<React.SetStateAction<typeof profilForm>> = (updater) => {
    setProfilFormRaw((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      profilFormRef.current = next;
      return next;
    });
    profilDirtyRef.current = true;
    if (profilSyncTimerRef.current !== null) {
      window.clearTimeout(profilSyncTimerRef.current);
    }
    profilSyncTimerRef.current = window.setTimeout(() => {
      profilSyncTimerRef.current = null;
      commitProfilFormToContext(true);
    }, 200);
  };

  useEffect(() => {
    if (profilDirtyRef.current) return;
    const incomingForm = buildProfilFormFromSekolah(sekolahInfo);
    const incomingPatchJson = JSON.stringify(buildSekolahPatchFromForm(incomingForm));
    if (incomingPatchJson === lastCommittedProfilJsonRef.current) {
      return;
    }
    lastCommittedProfilJsonRef.current = incomingPatchJson;
    profilFormRef.current = incomingForm;
    setProfilFormRaw(incomingForm);
  }, [sekolahInfo]);

  useEffect(() => {
    return () => {
      if (profilDirtyRef.current || profilSyncTimerRef.current !== null) {
        commitProfilFormToContext(true);
        void flushPendingChanges();
      }
    };
  }, [commitProfilFormToContext, flushPendingChanges]);

  // 1. Profil Modal State
  const [showEditProfilModal, setShowEditProfilModal] = useState(false);

  // 2. Berita State
  const [showAddBeritaModal, setShowAddBeritaModal] = useState(false);
  const [editingBerita, setEditingBerita] = useState<BeritaSekolah | null>(null);
  const [beritaForm, setBeritaForm] = useState<{
    judul: string;
    kategori: BeritaSekolah['kategori'];
    tanggal: string;
    penulis: string;
    ringkasan: string;
    isi: string;
    gambar_url: string;
    dipublikasikan: boolean;
  }>({
    judul: '',
    kategori: 'Pengumuman',
    tanggal: TODAY_ISO,
    penulis: currentUser?.nama ?? 'Admin Madrasah',
    ringkasan: '',
    isi: '',
    gambar_url: '/src/assets/images/hero_madrasah_campus_1796029076128.jpg',
    dipublikasikan: true,
  });

  // 3. Agenda State
  const [showAddAgendaModal, setShowAddAgendaModal] = useState(false);
  const [editingAgenda, setEditingAgenda] = useState<AgendaAkademik | null>(null);
  const [agendaForm, setAgendaForm] = useState<Omit<AgendaAkademik, 'id'>>({
    tanggal: TODAY_ISO,
    judul: '',
    keterangan: '',
    lokasi: 'Lingkungan Madrasah',
  });

  // 4. Prestasi State
  const [showAddPrestasiModal, setShowAddPrestasiModal] = useState(false);
  const [editingPrestasi, setEditingPrestasi] = useState<PrestasiItem | null>(null);
  const [prestasiForm, setPrestasiForm] = useState<Omit<PrestasiItem, 'id'>>({
    kategori: 'KSM & Sains',
    peringkat: 'Juara 1',
    tingkat: 'Tingkat Kabupaten',
    tahun: '2026',
    judul: '',
    peraih: '',
    pembimbing: '',
    deskripsi: '',
  });

  // 5. Galeri State
  const [showAddGaleriModal, setShowAddGaleriModal] = useState(false);
  const [editingGaleri, setEditingGaleri] = useState<GaleriItem | null>(null);
  const [galeriForm, setGaleriForm] = useState<Omit<GaleriItem, 'id'>>({
    judul: '',
    kegiatan: '',
    kategori: 'Tahfidz & Ibadah',
    tanggal: 'Desember 2026',
    gambar: '/src/assets/images/mi_gallery_tahfidz_1796119501095.jpg',
    deskripsi: '',
  });

  // 6. Fasilitas State
  const [showAddFasilitasModal, setShowAddFasilitasModal] = useState(false);
  const [editingFasilitas, setEditingFasilitas] = useState<FasilitasItem | null>(null);
  const [fasilitasForm, setFasilitasForm] = useState<Omit<FasilitasItem, 'id'>>({
    kategori: 'Ruang Belajar',
    kelompok: 'Ruang Belajar',
    nama: '',
    deskripsi: '',
    sorotan: '',
    kapasitas: '',
    gambar: '/src/assets/images/mi_fasilitas_kelas_1796119501881.jpg',
  });

  // 7. Karya Siswa State
  const [showAddKaryaModal, setShowAddKaryaModal] = useState(false);
  const [editingKarya, setEditingKarya] = useState<KaryaSiswaItem | null>(null);
  const [karyaForm, setKaryaForm] = useState<Omit<KaryaSiswaItem, 'id'>>({
    kategori: 'Seni Kaligrafi',
    periode: '2026 · Kelas V-A',
    judul: '',
    sorotan: '',
    deskripsi: '',
    penyusun: '',
    pembimbing: '',
    kataKunci: '',
    iconKey: 'kaligrafi',
    detailLengkap: '',
  });

  // 8. Program MI State
  const [editingPilar, setEditingPilar] = useState<ProgramPilarItem | null>(null);

  // 9. Gelombang SPMB State
  const [editingGelombang, setEditingGelombang] = useState<PpdbGelombang | null>(null);

  // 10. Informasi lainnya (Kategori & Dokumen) State
  const INFO_KATEGORI_ORDER: InfoLainnyaKategoriKey[] = [
    'Semua Kategori',
    'Kurikulum',
    'Tata Tertib',
    'Formulir',
    'Brosur',
    'Kalender Akademik',
  ];
  const DOK_KATEGORI_ORDER: DokumenKategoriKey[] = [
    'Kurikulum',
    'Tata Tertib',
    'Formulir',
    'Brosur',
    'Kalender Akademik',
  ];
  const [activeInfoKategori, setActiveInfoKategori] =
    useState<InfoLainnyaKategoriKey>('Semua Kategori');
  const [showAddDokumenModal, setShowAddDokumenModal] = useState(false);
  const [editingDokumen, setEditingDokumen] = useState<DokumenUnduhanItem | null>(null);
  const [dokumenToDelete, setDokumenToDelete] = useState<DokumenUnduhanItem | null>(null);
  const addDokFileInputRef = useRef<HTMLInputElement | null>(null);
  const editDokFileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingDokMode, setUploadingDokMode] = useState<'add' | 'edit' | null>(null);
  const [downloadingDokKey, setDownloadingDokKey] = useState<string | null>(null);
  const [dokUploadError, setDokUploadError] = useState<string | null>(null);
  const [dokForm, setDokForm] = useState<Omit<DokumenUnduhanItem, 'id'>>({
    nama: '',
    kategori: 'Kurikulum',
    ukuran: '1,2 MB',
    format: 'PDF',
    tanggal: 'Des 2026',
    deskripsi: '',
    downloads: 0,
    fileUrl: undefined,
    fileName: undefined,
    fileMimeType: undefined,
  });

  const [showEditInfoConfigModal, setShowEditInfoConfigModal] = useState(false);
  const [infoConfigForm, setInfoConfigForm] = useState<InfoLainnyaConfig>(infoLainnyaConfig);

  // 1b. Dewan Guru & Tenaga Kependidikan State
  const [showAddGuruModal, setShowAddGuruModal] = useState(false);
  const [editingGuru, setEditingGuru] = useState<ProfileGtk | null>(null);
  const [searchGuru, setSearchGuru] = useState('');
  const [guruToDelete, setGuruToDelete] = useState<ProfileGtk | null>(null);
  const [guruForm, setGuruForm] = useState<Omit<ProfileGtk, 'id'>>({
    nama: '',
    nip_nuptk: '',
    peran: 'Guru Kelas',
    jabatan: '',
    no_hp: '',
    email: '',
    status_kehadiran_hari_ini: 'Hadir',
  });

  // 11. Akun & Password State
  const [showChangePassModal, setShowChangePassModal] = useState(false);
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');

  const navItems: {
    id: CmsSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }[] = [
    { id: 'profil', label: 'Profil & Hero', icon: Landmark },
    { id: 'guru', label: 'Dewan Guru & Tendik', icon: Users, count: profiles.length },
    { id: 'berita', label: 'Berita', icon: Newspaper, count: berita.length },
    { id: 'agenda', label: 'Agenda', icon: Calendar, count: agenda.length },
    { id: 'prestasi', label: 'Prestasi', icon: Award, count: prestasiList.length },
    { id: 'galeri', label: 'Galeri Foto', icon: ImageIcon, count: galeriList.length },
    { id: 'fasilitas', label: 'Fasilitas', icon: Building2, count: fasilitasList.length },
    { id: 'karya', label: 'Karya Siswa', icon: Palette, count: karyaList.length },
    { id: 'program', label: 'Program MI', icon: BookOpen, count: pilarProgramList.length },
    { id: 'faq', label: 'Tanya Jawab (FAQ)', icon: HelpCircle, count: faqList.length },
    { id: 'spmb', label: 'Gelombang SPMB', icon: FileCheck2, count: ppdbGelombang.length },
    { id: 'unduhan', label: 'Informasi lainnya', icon: Download, count: dokumenList.length },
    { id: 'akun', label: 'Akun & Password', icon: KeyRound, count: accounts.length },
  ];

  const resetGuruForm = () => {
    setGuruForm({
      nama: '',
      nip_nuptk: '',
      peran: 'Guru Kelas',
      jabatan: '',
      no_hp: '',
      email: '',
      status_kehadiran_hari_ini: 'Hadir',
    });
  };

  const handleSubmitGuru = async (e: React.FormEvent) => {
    e.preventDefault();
    const nama = guruForm.nama.trim();
    const jabatan = guruForm.jabatan.trim() || guruForm.peran;
    if (!nama) return;
    tambahGtk({
      nama,
      nip_nuptk: guruForm.nip_nuptk.trim() || '-',
      peran: guruForm.peran,
      jabatan,
      no_hp: guruForm.no_hp.trim(),
      email: guruForm.email.trim(),
      status_kehadiran_hari_ini: guruForm.status_kehadiran_hari_ini,
    });
    resetGuruForm();
    setShowAddGuruModal(false);
    await flushPendingChanges();
  };

  const handleSaveEditGuru = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGuru || !editingGuru.nama.trim()) return;
    editGtk(editingGuru.id, {
      nama: editingGuru.nama.trim(),
      nip_nuptk: editingGuru.nip_nuptk.trim() || '-',
      peran: editingGuru.peran,
      jabatan: editingGuru.jabatan.trim() || editingGuru.peran,
      no_hp: editingGuru.no_hp.trim(),
      email: editingGuru.email.trim(),
      status_kehadiran_hari_ini: editingGuru.status_kehadiran_hari_ini,
    });
    setEditingGuru(null);
    await flushPendingChanges();
  };

  const handleSaveProfil = async (e: React.FormEvent) => {
    e.preventDefault();
    commitProfilFormToContext(false);
    setShowEditProfilModal(false);
    await flushPendingChanges();
  };

  const handleSubmitBerita = (e: React.FormEvent) => {
    e.preventDefault();
    if (!beritaForm.judul.trim()) return;
    tambahBerita(beritaForm);
    setBeritaForm({
      judul: '',
      kategori: 'Pengumuman',
      tanggal: TODAY_ISO,
      penulis: currentUser?.nama ?? 'Admin Madrasah',
      ringkasan: '',
      isi: '',
      gambar_url: '/src/assets/images/hero_madrasah_campus_1796029076128.jpg',
      dipublikasikan: true,
    });
    setShowAddBeritaModal(false);
  };

  const handleSaveEditBerita = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBerita || !editingBerita.judul.trim()) return;
    editBerita(editingBerita.id, {
      judul: editingBerita.judul.trim(),
      kategori: editingBerita.kategori,
      tanggal: editingBerita.tanggal,
      penulis: editingBerita.penulis.trim() || 'Admin Madrasah',
      ringkasan: editingBerita.ringkasan.trim(),
      isi: editingBerita.isi.trim() || editingBerita.ringkasan.trim(),
      gambar_url: editingBerita.gambar_url.trim() || '/src/assets/images/hero_madrasah_campus_1796029076128.jpg',
      dipublikasikan: editingBerita.dipublikasikan,
    });
    setEditingBerita(null);
  };

  const handleSubmitAgenda = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agendaForm.judul.trim()) return;
    tambahAgenda(agendaForm);
    setAgendaForm({
      tanggal: TODAY_ISO,
      judul: '',
      keterangan: '',
      lokasi: 'Lingkungan Madrasah',
    });
    setShowAddAgendaModal(false);
  };

  const handleSaveEditAgenda = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAgenda || !editingAgenda.judul.trim()) return;
    editAgenda(editingAgenda.id, {
      tanggal: editingAgenda.tanggal,
      judul: editingAgenda.judul.trim(),
      keterangan: editingAgenda.keterangan.trim(),
      lokasi: editingAgenda.lokasi.trim() || 'Lingkungan Madrasah',
    });
    setEditingAgenda(null);
    await flushPendingChanges();
  };

  const handleSubmitPrestasi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prestasiForm.judul.trim()) return;
    tambahPrestasi(prestasiForm);
    setPrestasiForm({
      kategori: 'KSM & Sains',
      peringkat: 'Juara 1',
      tingkat: 'Tingkat Kabupaten',
      tahun: '2026',
      judul: '',
      peraih: '',
      pembimbing: '',
      deskripsi: '',
    });
    setShowAddPrestasiModal(false);
  };

  const handleSaveEditPrestasi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPrestasi || !editingPrestasi.judul.trim()) return;
    editPrestasi(editingPrestasi.id, {
      kategori: editingPrestasi.kategori,
      peringkat: editingPrestasi.peringkat.trim(),
      tingkat: editingPrestasi.tingkat.trim(),
      tahun: editingPrestasi.tahun.trim(),
      judul: editingPrestasi.judul.trim(),
      peraih: editingPrestasi.peraih.trim(),
      pembimbing: editingPrestasi.pembimbing.trim(),
      deskripsi: editingPrestasi.deskripsi.trim(),
    });
    setEditingPrestasi(null);
    await flushPendingChanges();
  };

  const handleSubmitGaleri = (e: React.FormEvent) => {
    e.preventDefault();
    if (!galeriForm.judul.trim()) return;
    tambahGaleri(galeriForm);
    setGaleriForm({
      judul: '',
      kegiatan: '',
      kategori: 'Tahfidz & Ibadah',
      tanggal: 'Desember 2026',
      gambar: '/src/assets/images/mi_gallery_tahfidz_1796119501095.jpg',
      deskripsi: '',
    });
    setShowAddGaleriModal(false);
  };

  const handleSaveEditGaleri = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGaleri || !editingGaleri.judul.trim()) return;
    editGaleri(editingGaleri.id, {
      judul: editingGaleri.judul.trim(),
      kegiatan: editingGaleri.kegiatan.trim(),
      kategori: editingGaleri.kategori,
      tanggal: editingGaleri.tanggal.trim(),
      gambar: editingGaleri.gambar.trim() || '/src/assets/images/mi_gallery_tahfidz_1796119501095.jpg',
      deskripsi: editingGaleri.deskripsi.trim(),
    });
    setEditingGaleri(null);
    await flushPendingChanges();
  };

  const handleSubmitFasilitas = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fasilitasForm.nama.trim()) return;
    tambahFasilitas(fasilitasForm);
    setFasilitasForm({
      kategori: 'Ruang Belajar',
      kelompok: 'Ruang Belajar',
      nama: '',
      deskripsi: '',
      sorotan: '',
      kapasitas: '',
      gambar: '/src/assets/images/mi_fasilitas_kelas_1796119501881.jpg',
    });
    setShowAddFasilitasModal(false);
  };

  const handleSaveEditFasilitas = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFasilitas || !editingFasilitas.nama.trim()) return;
    editFasilitas(editingFasilitas.id, {
      kategori: editingFasilitas.kategori.trim(),
      kelompok: editingFasilitas.kelompok,
      nama: editingFasilitas.nama.trim(),
      deskripsi: editingFasilitas.deskripsi.trim(),
      sorotan: editingFasilitas.sorotan.trim(),
      kapasitas: editingFasilitas.kapasitas.trim(),
      gambar: editingFasilitas.gambar.trim() || '/src/assets/images/mi_fasilitas_kelas_1796119501881.jpg',
    });
    setEditingFasilitas(null);
    await flushPendingChanges();
  };

  const handleSubmitKarya = (e: React.FormEvent) => {
    e.preventDefault();
    if (!karyaForm.judul.trim()) return;
    tambahKarya(karyaForm);
    setKaryaForm({
      kategori: 'Seni Kaligrafi',
      periode: '2026 · Kelas V-A',
      judul: '',
      sorotan: '',
      deskripsi: '',
      penyusun: '',
      pembimbing: '',
      kataKunci: '',
      iconKey: 'kaligrafi',
      detailLengkap: '',
    });
    setShowAddKaryaModal(false);
  };

  const handleSaveEditKarya = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingKarya || !editingKarya.judul.trim()) return;
    editKarya(editingKarya.id, {
      kategori: editingKarya.kategori,
      periode: editingKarya.periode.trim(),
      judul: editingKarya.judul.trim(),
      sorotan: editingKarya.sorotan.trim(),
      deskripsi: editingKarya.deskripsi.trim(),
      penyusun: editingKarya.penyusun.trim(),
      pembimbing: editingKarya.pembimbing.trim(),
      kataKunci: editingKarya.kataKunci.trim(),
      iconKey: editingKarya.iconKey,
      detailLengkap: editingKarya.detailLengkap.trim(),
    });
    setEditingKarya(null);
    await flushPendingChanges();
  };

  const handleSaveEditPilar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPilar || !editingPilar.judul.trim()) return;
    updateProgramPilar(editingPilar.id, {
      judul: editingPilar.judul.trim(),
      highlights: editingPilar.highlights.trim(),
      deskripsi: editingPilar.deskripsi.trim(),
      kategoriTarget: editingPilar.kategoriTarget,
    });
    setEditingPilar(null);
    showToast('Pilar Program MI berhasil diperbarui.');
    await flushPendingChanges();
  };

  const handleSaveEditGelombang = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGelombang || !editingGelombang.nama.trim()) return;
    updatePpdbGelombang(editingGelombang.id, {
      nama: editingGelombang.nama.trim(),
      jalur: editingGelombang.jalur.trim(),
      tanggal_buka: editingGelombang.tanggal_buka,
      tanggal_tutup: editingGelombang.tanggal_tutup,
      kuota_total: Number(editingGelombang.kuota_total) || 1,
      status: editingGelombang.status,
      keterangan: editingGelombang.keterangan.trim(),
      gambar: editingGelombang.gambar?.trim() || '',
    });
    setEditingGelombang(null);
    showToast('Pengaturan Gelombang SPMB berhasil diperbarui.');
    await flushPendingChanges();
  };

  const prettifyFileTitle = (rawName: string) =>
    rawName
      .replace(/\.[^.]+$/, '')
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const handleUploadDokFileForAdd = async (file: File) => {
    setDokUploadError(null);
    setUploadingDokMode('add');
    const res = await uploadDokumenFile(file);
    setUploadingDokMode(null);
    if (!res.ok) {
      setDokUploadError(res.error || 'Gagal mengunggah berkas.');
      return;
    }
    setDokForm((prev) => ({
      ...prev,
      nama: prev.nama.trim() ? prev.nama : prettifyFileTitle(res.fileName || file.name),
      format: res.format || prev.format,
      ukuran: res.ukuran || prev.ukuran,
      fileUrl: res.fileUrl,
      fileName: res.fileName,
      fileMimeType: res.fileMimeType,
    }));
  };

  const handleUploadDokFileForEdit = async (file: File) => {
    setDokUploadError(null);
    setUploadingDokMode('edit');
    const res = await uploadDokumenFile(file);
    setUploadingDokMode(null);
    if (!res.ok) {
      setDokUploadError(res.error || 'Gagal mengunggah berkas.');
      return;
    }
    setEditingDokumen((prev) =>
      prev
        ? {
            ...prev,
            format: res.format || prev.format,
            ukuran: res.ukuran || prev.ukuran,
            fileUrl: res.fileUrl,
            fileName: res.fileName,
            fileMimeType: res.fileMimeType,
          }
        : prev
    );
  };

  const handleQuickDownloadDokumen = async (
    key: string,
    params: {
      fileUrl?: string;
      fileName?: string;
      fallbackTitle?: string;
      format?: string;
      mimeType?: string;
    }
  ) => {
    if (!params.fileUrl) return;
    setDownloadingDokKey(key);
    const res = await downloadUploadedDokumenFile({
      fileUrl: params.fileUrl,
      fileName: params.fileName,
      fallbackTitle: params.fallbackTitle,
      format: params.format,
      mimeType: params.mimeType,
    });
    setDownloadingDokKey(null);
    if (!res.ok) {
      showToast(res.error || 'Gagal mengunduh berkas.');
    }
  };

  const handleOpenAddDokumen = () => {
    const defaultKat: DokumenKategoriKey =
      activeInfoKategori === 'Semua Kategori' ? 'Kurikulum' : activeInfoKategori;
    setDokUploadError(null);
    setDokForm({
      nama: '',
      kategori: defaultKat,
      ukuran: '1,2 MB',
      format: 'PDF',
      tanggal: 'Des 2026',
      deskripsi: '',
      downloads: 0,
      fileUrl: undefined,
      fileName: undefined,
      fileMimeType: undefined,
    });
    setShowAddDokumenModal(true);
  };

  const handleSubmitDokumen = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dokForm.nama.trim()) return;
    tambahDokumen({
      ...dokForm,
      nama: dokForm.nama.trim(),
      ukuran: dokForm.ukuran.trim() || '1,2 MB',
      tanggal: dokForm.tanggal.trim() || 'Des 2026',
      deskripsi: dokForm.deskripsi.trim(),
      fileUrl: dokForm.fileUrl,
      fileName: dokForm.fileName,
      fileMimeType: dokForm.fileMimeType,
    });
    setDokForm({
      nama: '',
      kategori: 'Kurikulum',
      ukuran: '1,2 MB',
      format: 'PDF',
      tanggal: 'Des 2026',
      deskripsi: '',
      downloads: 0,
      fileUrl: undefined,
      fileName: undefined,
      fileMimeType: undefined,
    });
    setDokUploadError(null);
    setShowAddDokumenModal(false);
    await flushPendingChanges();
  };

  const handleSaveEditDokumen = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDokumen || !editingDokumen.nama.trim()) return;
    editDokumen(editingDokumen.id, {
      nama: editingDokumen.nama.trim(),
      kategori: editingDokumen.kategori,
      format: editingDokumen.format,
      ukuran: editingDokumen.ukuran.trim() || '1,2 MB',
      tanggal: editingDokumen.tanggal.trim() || 'Des 2026',
      deskripsi: editingDokumen.deskripsi.trim(),
      fileUrl: editingDokumen.fileUrl,
      fileName: editingDokumen.fileName,
      fileMimeType: editingDokumen.fileMimeType,
    });
    setDokUploadError(null);
    setEditingDokumen(null);
    await flushPendingChanges();
  };

  const handleOpenEditInfoConfig = () => {
    setInfoConfigForm({
      ...infoLainnyaConfig,
      kategoriLabels: { ...infoLainnyaConfig.kategoriLabels },
    });
    setShowEditInfoConfigModal(true);
  };

  const handleSaveInfoConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanLabels = { ...infoConfigForm.kategoriLabels };
    for (const k of INFO_KATEGORI_ORDER) {
      cleanLabels[k] = cleanLabels[k].trim() || k;
    }
    updateInfoLainnyaConfig({
      heroBadge: infoConfigForm.heroBadge.trim() || 'Informasi lainnya',
      heroJudul: infoConfigForm.heroJudul.trim() || 'Informasi lainnya & Berkas Madrasah',
      heroDeskripsi: infoConfigForm.heroDeskripsi.trim(),
      dokumenJudul: infoConfigForm.dokumenJudul.trim() || 'Berkas & Dokumen Resmi Madrasah',
      dokumenDeskripsi: infoConfigForm.dokumenDeskripsi.trim(),
      kategoriLabels: cleanLabels,
    });
    setShowEditInfoConfigModal(false);
    await flushPendingChanges();
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const res = await ubahPasswordAkun(currentUser.userId, oldPass, newPass);
    if (!res.ok) {
      showToast(res.message);
      return;
    }
    setOldPass('');
    setNewPass('');
    setShowChangePassModal(false);
  };

  // State Manajemen Akun Administrator
  const [accountToDelete, setAccountToDelete] = useState<AppUserAccount | null>(null);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [showAddAccountModal, setShowAddAccountModal] = useState(false);
  const [newAccForm, setNewAccForm] = useState({
    username: '',
    password: '',
    nama: '',
    jabatan: 'Admin Website & SPMB',
    role: 'tata_usaha' as RoleId,
  });
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreatingAccount(true);
    const res = await tambahAkun(newAccForm);
    setIsCreatingAccount(false);
    if (res.ok) {
      setNewAccForm({
        username: '',
        password: '',
        nama: '',
        jabatan: 'Admin Website & SPMB',
        role: 'tata_usaha',
      });
      setShowAddAccountModal(false);
    }
  };

  // 12. Tanya Jawab (FAQ) State
  const [showAddFaqModal, setShowAddFaqModal] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);
  const [faqForm, setFaqForm] = useState({
    nomor: '',
    pertanyaan: '',
    jawaban: '',
  });
  const [faqToDelete, setFaqToDelete] = useState<FaqItem | null>(null);

  const resetFaqForm = () => {
    setFaqForm({
      nomor: '',
      pertanyaan: '',
      jawaban: '',
    });
  };

  const handleSubmitFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!faqForm.pertanyaan.trim() || !faqForm.jawaban.trim()) {
      showToast('Pertanyaan dan jawaban wajib diisi!');
      return;
    }

    const computedNomor =
      faqForm.nomor.trim() || String(faqList.length + 1).padStart(2, '0');

    tambahFaq({
      nomor: computedNomor,
      pertanyaan: faqForm.pertanyaan.trim(),
      jawaban: faqForm.jawaban.trim(),
    });
    showToast('Pertanyaan FAQ baru berhasil ditambahkan.');
    resetFaqForm();
    setShowAddFaqModal(false);
    await flushPendingChanges();
  };

  const handleSaveEditFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFaq) return;
    if (!editingFaq.pertanyaan.trim() || !editingFaq.jawaban.trim()) {
      showToast('Pertanyaan dan jawaban wajib diisi!');
      return;
    }
    editFaq(editingFaq.id, {
      nomor: editingFaq.nomor.trim() || '01',
      pertanyaan: editingFaq.pertanyaan.trim(),
      jawaban: editingFaq.jawaban.trim(),
    });
    showToast('Pertanyaan FAQ berhasil diperbarui.');
    setEditingFaq(null);
    await flushPendingChanges();
  };

  return (
    <div className="space-y-6">
      {/* Header Pusat Update Aplikasi */}
      <div className="bg-gradient-to-r from-[#0F3255] to-[#164E7E] rounded-2xl p-6 text-white shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-sky-200 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
            <span>PUSAT UPDATE SELURUH APLIKASI &amp; WEBSITE</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            Kelola Konten Terbaru {sekolahInfo.nama_madrasah}
          </h2>
          <p className="text-xs sm:text-sm text-sky-100/90 mt-1">
            Setiap perubahan yang disimpan di sini langsung tampil di Website Publik dan Portal SIMM.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={async () => {
              if (profilDirtyRef.current || profilSyncTimerRef.current !== null) {
                commitProfilFormToContext(true);
              }
              await flushPendingChanges();
              setActiveRole('publik');
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-bold shadow-md cursor-pointer transition-colors"
          >
            <span>Lihat Website Publik</span>
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Label Bagian Konten yang Sedang Aktif */}
      <div className="flex items-center justify-between bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-2xs">
        <div className="flex items-center gap-3">
          {(() => {
            const currentItem = navItems.find((n) => n.id === section);
            if (!currentItem) return null;
            const Icon = currentItem.icon;
            return (
              <>
                <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0 border border-sky-100">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{currentItem.label}</h3>
                  <p className="text-[11px] text-slate-500">
                    Modul aktif terpilih dari menu bilah samping sebelah kiri.
                  </p>
                </div>
              </>
            );
          })()}
        </div>
      </div>

      {/* Top Global Save & Publish Bar */}
      <div className="bg-gradient-to-r from-sky-900 via-slate-900 to-indigo-950 text-white rounded-2xl p-4 sm:p-5 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4 border border-sky-500/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center shrink-0 border border-sky-500/30">
            <Save className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Panel Aksi &amp; Publikasi Instan</h4>
            <p className="text-xs text-sky-200">
              Tekan tombol di samping untuk menyimpan dan langsung mempublikasikan perubahan ke website publik.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={async () => {
            if (profilDirtyRef.current || profilSyncTimerRef.current !== null) {
              commitProfilFormToContext(true);
            }
            await flushPendingChanges();
            showToast('Perubahan berhasil disimpan dan dipublikasikan secara instan ke website publik!');
          }}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-black text-sm shadow-md transition-all cursor-pointer active:scale-95"
        >
          <Save className="w-4 h-4" />
          <span>Simpan &amp; Publikasikan</span>
        </button>
      </div>

      {/* SECTION 1: PROFIL & IDENTITAS */}
      {section === 'profil' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-lg font-bold text-[#0F172A]">
                Identitas Madrasah, Hero Beranda, Visi-Misi &amp; Sambutan
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Ringkasan identitas madrasah, narasi beranda, dan aset media resmi yang tampil di Website Publik.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAdminMenu('guru')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-bold cursor-pointer transition-colors"
              >
                <Users className="w-4 h-4" />
                <span>Kelola Dewan Guru ({profiles.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setShowEditProfilModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0EA5E9] hover:bg-sky-600 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
              >
                <Edit3 className="w-4 h-4" />
                <span>Update Profil &amp; Identitas</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Ringkasan Identitas & Kontak */}
            <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
                Identitas &amp; Kontak Resmi
              </p>
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-slate-500 block">Nama Madrasah</span>
                  <span className="font-bold text-slate-900">{profilForm.nama_madrasah}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Yayasan Naungan</span>
                  <span className="font-semibold text-slate-800">{profilForm.yayasan}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div>
                    <span className="text-slate-500 block">NSM</span>
                    <span className="font-mono-num font-semibold text-slate-800">{profilForm.nsm}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">NPSN</span>
                    <span className="font-mono-num font-semibold text-slate-800">{profilForm.npsn}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Akreditasi</span>
                    <span className="font-bold text-sky-700">{profilForm.akreditasi}</span>
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 block">Kepala Madrasah</span>
                  <span className="font-semibold text-slate-800">{profilForm.kepala_madrasah}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Telepon / Email</span>
                  <span className="font-medium text-slate-800">
                    {profilForm.telepon} · {profilForm.email}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Alamat Madrasah</span>
                  <span className="text-slate-700 leading-relaxed">{profilForm.alamat}</span>
                </div>
              </div>
            </div>

            {/* Ringkasan Hero, Visi Misi & Sambutan */}
            <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
                Beranda, Visi-Misi &amp; Sambutan
              </p>
              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-slate-500 block">Label Atas &amp; Judul Hero</span>
                  <p className="font-semibold text-sky-800">{profilForm.hero_eyebrow}</p>
                  <p className="font-bold text-slate-900 mt-0.5">{profilForm.hero_headline}</p>
                  <p className="text-slate-600 line-clamp-2 mt-0.5">{profilForm.hero_subheadline}</p>
                </div>
                <div className="pt-1 border-t border-slate-200/80">
                  <span className="text-slate-500 block">Visi Madrasah</span>
                  <p className="text-slate-700 line-clamp-3 leading-relaxed">{profilForm.visi}</p>
                </div>
                <div className="pt-1 border-t border-slate-200/80">
                  <span className="text-slate-500 block">Sambutan Kepala Madrasah</span>
                  <p className="text-slate-700 line-clamp-2 leading-relaxed">{profilForm.sambutan}</p>
                </div>
              </div>
            </div>

            {/* Ringkasan Media Resmi */}
            <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
                Aset Media Resmi Website
              </p>
              <div className="space-y-2.5">
                {[
                  { key: 'logo_url' as const, label: 'Logo Madrasah' },
                  { key: 'hero_image' as const, label: 'Foto Utama Kampus / Hero' },
                  { key: 'kepala_image' as const, label: 'Foto Kepala Madrasah' },
                ].map((imgField) => (
                  <div
                    key={imgField.key}
                    className="flex items-center gap-3 p-2 rounded-lg bg-white border border-slate-200"
                  >
                    <div className="w-12 h-12 rounded-lg bg-slate-50 border border-slate-100 overflow-hidden flex items-center justify-center shrink-0 p-0.5">
                      <ImageWithFallback
                        src={profilForm[imgField.key]}
                        alt={imgField.label}
                        compact
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800">{imgField.label}</p>
                      <p className="text-[11px] text-slate-500 truncate">{profilForm[imgField.key]}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 1b: DEWAN GURU & TENAGA KEPENDIDIKAN */}
      {section === 'guru' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Daftar Dewan Guru &amp; Tenaga Kependidikan ({profiles.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Seluruh data di bawah otomatis tampil pada halaman Profil → Dewan Guru di mode publik.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                type="text"
                value={searchGuru}
                onChange={(e) => setSearchGuru(e.target.value)}
                placeholder="Cari nama atau jabatan..."
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs w-full sm:w-56"
              />
              <button
                type="button"
                onClick={() => setShowAddGuruModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0EA5E9] hover:bg-sky-600 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Dewan Guru</span>
              </button>
            </div>
          </div>

          {(() => {
            const q = searchGuru.trim().toLowerCase();
            const filtered = profiles.filter(
              (g) =>
                !q ||
                g.nama.toLowerCase().includes(q) ||
                g.jabatan.toLowerCase().includes(q) ||
                g.peran.toLowerCase().includes(q) ||
                g.nip_nuptk.toLowerCase().includes(q)
            );

            if (filtered.length === 0) {
              return (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-8 text-center text-xs text-slate-500">
                  {profiles.length === 0
                    ? 'Belum ada data dewan guru. Klik tombol "Tambah Dewan Guru" di kanan atas untuk menambahkan.'
                    : 'Tidak ada dewan guru yang cocok dengan kata kunci pencarian.'}
                </div>
              );
            }

            return (
              <div className="divide-y divide-slate-100">
                {filtered.map((guru) => (
                  <div
                    key={guru.id}
                    className="py-3.5 flex items-start justify-between gap-3 rounded-xl transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#123B66] text-white font-bold text-xs flex items-center justify-center shrink-0">
                        {(guru.nama || '')
                          .split(' ')
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((part) => part[0])
                          .join('')
                          .toUpperCase() || 'GR'}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-[#0F172A] truncate">{guru.nama}</p>
                        <p className="text-xs font-semibold text-sky-700 mt-0.5">
                          {guru.jabatan}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                          {guru.peran}
                          {guru.nip_nuptk?.trim() && guru.nip_nuptk.trim() !== '-'
                            ? ` · NIP/NUPTK ${guru.nip_nuptk}`
                            : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingGuru({
                            ...guru,
                            nip_nuptk: guru.nip_nuptk === '-' ? '' : guru.nip_nuptk,
                            no_hp: guru.no_hp || '',
                            email: guru.email || '',
                            status_kehadiran_hari_ini: guru.status_kehadiran_hari_ini || 'Hadir',
                          })
                        }
                        title={`Edit ${guru.nama}`}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-sky-700 hover:bg-sky-50 cursor-pointer"
                        aria-label={`Edit ${guru.nama}`}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setGuruToDelete(guru)}
                        title={`Hapus ${guru.nama}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        aria-label={`Hapus ${guru.nama}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      )}

      {/* SECTION 2: BERITA */}
      {section === 'berita' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Daftar Berita &amp; Pengumuman ({berita.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Kelola berita, prestasi, kegiatan, dan pengumuman resmi madrasah yang tampil di Website Publik.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddBeritaModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0EA5E9] hover:bg-sky-600 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Terbitkan Berita Baru</span>
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {berita.map((b) => (
              <div key={b.id} className="py-3.5 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <ImageWithFallback
                    src={b.gambar_url}
                    alt={b.judul}
                    compact
                    className="w-16 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
                  />
                  <div>
                    <p className="text-[11px] font-semibold text-sky-700">
                      {b.kategori} · {formatTanggalId(b.tanggal)}
                    </p>
                    <p className="font-bold text-sm text-[#0F172A] leading-snug">{b.judul}</p>
                    <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{b.ringkasan}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => togglePublikasiBerita(b.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                      b.dipublikasikan
                        ? 'bg-sky-50 text-sky-800 border-sky-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {b.dipublikasikan ? 'Tayang' : 'Arsip'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingBerita({ ...b })}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 hover:text-sky-700 hover:border-sky-300 hover:bg-sky-50 text-xs font-semibold cursor-pointer transition-colors"
                    title="Edit berita"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-sky-600" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => hapusBerita(b.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="Hapus berita"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: AGENDA */}
      {section === 'agenda' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Agenda Terjadwal ({agenda.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Daftar kegiatan dan agenda madrasah yang tampil pada kalender website publik.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddAgendaModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0EA5E9] hover:bg-sky-600 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Agenda Baru</span>
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {agenda.map((ag) => (
              <div key={ag.id} className="py-3.5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-sky-700">
                    {formatTanggalId(ag.tanggal)} · {ag.lokasi}
                  </p>
                  <p className="font-bold text-sm text-[#0F172A]">{ag.judul}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{ag.keterangan}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingAgenda({ ...ag })}
                    title={`Edit ${ag.judul}`}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-sky-700 hover:bg-sky-50 cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => hapusAgenda(ag.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 4: PRESTASI */}
      {section === 'prestasi' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Daftar Prestasi Madrasah ({prestasiList.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Rekam jejak kejuaraan siswa dan lembaga yang ditampilkan di halaman Prestasi.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddPrestasiModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0EA5E9] hover:bg-sky-600 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Prestasi Baru</span>
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {prestasiList.map((p) => (
              <div key={p.id} className="py-3.5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-amber-700">
                    {p.peringkat} · {p.tingkat} ({p.tahun}) · {p.kategori}
                  </p>
                  <p className="font-bold text-sm text-[#0F172A]">{p.judul}</p>
                  <p className="text-xs text-slate-600 mt-0.5">Peraih: {p.peraih}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingPrestasi({ ...p })}
                    title={`Edit ${p.judul}`}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-sky-700 hover:bg-sky-50 cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => hapusPrestasi(p.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 5: GALERI FOTO */}
      {section === 'galeri' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Daftar Foto Galeri ({galeriList.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Dokumentasi foto kegiatan madrasah yang tampil pada menu Galeri Website Publik.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddGaleriModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0EA5E9] hover:bg-sky-600 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Foto Kegiatan</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {galeriList.map((g) => (
              <div
                key={g.id}
                className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 flex flex-col"
              >
                <ImageWithFallback
                  src={g.gambar}
                  alt={g.judul}
                  compact
                  className="w-full h-36 object-cover"
                />
                <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold text-sky-700">
                      {g.kategori} · {g.tanggal}
                    </p>
                    <p className="font-bold text-sm text-[#0F172A]">{g.judul}</p>
                  </div>
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingGaleri({ ...g })}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-sky-300 hover:bg-sky-50 text-xs font-semibold text-slate-700 hover:text-sky-700 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-sky-600" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => hapusGaleri(g.id)}
                      className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 6: FASILITAS */}
      {section === 'fasilitas' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Daftar Fasilitas Kampus ({fasilitasList.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Informasi sarana, ruang belajar, ibadah, dan fasilitas penunjang madrasah.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddFasilitasModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0EA5E9] hover:bg-sky-600 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Fasilitas Kampus</span>
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {fasilitasList.map((f) => (
              <div key={f.id} className="py-3.5 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <ImageWithFallback
                    src={f.gambar}
                    alt={f.nama}
                    compact
                    className="w-16 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
                  />
                  <div>
                    <p className="text-xs font-semibold text-sky-700">
                      {f.kelompok} · Kapasitas {f.kapasitas}
                    </p>
                    <p className="font-bold text-sm text-[#0F172A]">{f.nama}</p>
                    <p className="text-xs text-slate-500 line-clamp-1">{f.deskripsi}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingFasilitas({ ...f })}
                    title={`Edit ${f.nama}`}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-sky-700 hover:bg-sky-50 cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => hapusFasilitas(f.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 7: KARYA SISWA */}
      {section === 'karya' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Daftar Karya Siswa ({karyaList.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Etalase karya seni, sains, literasi, dan kriya siswa yang tampil di halaman Prestasi &amp; Karya.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddKaryaModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0EA5E9] hover:bg-sky-600 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Karya Siswa</span>
            </button>
          </div>
          <div className="divide-y divide-slate-100">
              {karyaList.map((k) => (
                <div key={k.id} className="py-3 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-sky-700">
                      {k.kategori} · {k.periode}
                    </p>
                    <p className="font-bold text-sm text-[#0F172A]">{k.judul}</p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {k.penyusun} · {k.sorotan}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingKarya({ ...k })}
                      title={`Edit ${k.judul}`}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-sky-700 hover:bg-sky-50 cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => hapusKarya(k.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* SECTION 8: PROGRAM MI (4 PILAR) */}
      {section === 'program' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-4">
          <div className="pb-4 border-b border-slate-100">
            <h3 className="text-base font-bold text-[#0F172A]">
              4 Pilar Program Unggulan Madrasah ({pilarProgramList.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Klik tombol Update Pilar pada salah satu kartu untuk mengubah judul, sorotan, atau deskripsi program.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {pilarProgramList.map((pilar) => (
              <div
                key={pilar.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 flex flex-col justify-between gap-4 hover:border-sky-200 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-sky-100 text-sky-800 text-xs font-bold">
                      Pilar {pilar.nomor}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      Target: {pilar.kategoriTarget}
                    </span>
                  </div>
                  <h4 className="font-bold text-base text-[#0F172A]">{pilar.judul}</h4>
                  <p className="text-xs font-semibold text-sky-700">{pilar.highlights}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{pilar.deskripsi}</p>
                </div>
                <div className="pt-3 border-t border-slate-200/80 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setEditingPilar({ ...pilar })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-sky-300 hover:bg-sky-50 text-xs font-bold text-slate-700 hover:text-sky-700 cursor-pointer transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-sky-600" />
                    <span>Update Pilar</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION: TANYA JAWAB (FAQ) */}
      {section === 'faq' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-sky-600" />
                <span>Daftar Pertanyaan yang Sering Diajukan</span>
                <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 text-xs font-bold">
                  {faqList.length} Item
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                FAQ ini otomatis tersaji pada section Pertanyaan yang Sering Diajukan di Website Publik.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddFaqModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0EA5E9] hover:bg-sky-600 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Pertanyaan FAQ</span>
            </button>
          </div>

          {faqList.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-sm">
              Belum ada pertanyaan FAQ. Klik tombol "Tambah Pertanyaan FAQ" untuk membuat item pertama.
            </div>
          ) : (
            <div className="space-y-3">
              {faqList.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-slate-300 transition-all"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-[#123B66] text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                        {item.nomor || String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-[#0E2440] leading-snug">
                          {item.pertanyaan}
                        </h4>
                        <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                          {item.jawaban}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingFaq({ ...item })}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:text-sky-700 hover:border-sky-300 hover:bg-sky-50 text-xs font-semibold cursor-pointer transition-colors shadow-2xs"
                        title="Edit pertanyaan FAQ"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-sky-600" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setFaqToDelete(item)}
                        className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-400 hover:text-rose-600 hover:border-rose-300 hover:bg-rose-50 cursor-pointer transition-colors shadow-2xs"
                        title="Hapus pertanyaan FAQ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SECTION 9: GELOMBANG SPMB */}
      {section === 'spmb' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3 text-xs text-sky-900">
            Seluruh perubahan jadwal, kuota, jalur, dan status Gelombang SPMB di bawah ini{' '}
            <strong>otomatis tersinkron</strong> ke Supabase (<span className="font-mono">ppdb_gelombang</span>)
            serta ke Google Spreadsheet (tab <span className="font-mono">Gelombang SPMB</span>) bila
            Auto-Sync aktif.
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {ppdbGelombang.map((g) => {
              const fallbackGambar =
                g.gambar ||
                (g.kode === 'G1'
                  ? '/src/assets/images/mi_ppdb_poster_1796119500473.jpg'
                  : g.kode === 'G2'
                  ? '/src/assets/images/hero_madrasah_campus_1796029076128.jpg'
                  : '/src/assets/images/news_tahfidz_ceremony_1796029076247.jpg');

              return (
                <div
                  key={g.id}
                  className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden flex flex-col justify-between"
                >
                  {/* Banner / Poster Gelombang SPMB */}
                  <div className="relative aspect-[16/10] w-full bg-[#0D2A47] overflow-hidden border-b border-slate-100 group">
                    <ImageWithFallback
                      src={fallbackGambar}
                      alt={g.nama}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/30" />

                    {/* Badge Kode & Jalur */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="px-2.5 py-1 rounded-lg bg-sky-600/95 backdrop-blur-xs text-white text-xs font-bold shadow-xs">
                        {g.kode}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-xs text-amber-300 text-[11px] font-semibold border border-white/20">
                        {g.jalur}
                      </span>
                    </div>

                    {/* Badge Status di Kanan Atas */}
                    <div className="absolute top-3 right-3">
                      <span
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold backdrop-blur-md border shadow-xs ${
                          g.status === 'Dibuka'
                            ? 'bg-emerald-600/90 text-white border-emerald-300/40'
                            : g.status === 'Akan Datang'
                            ? 'bg-amber-500/90 text-slate-950 border-amber-200/50'
                            : 'bg-slate-800/90 text-slate-200 border-white/20'
                        }`}
                      >
                        {g.status}
                      </span>
                    </div>

                    {/* Info Gelombang & Kuota di Bawah Foto */}
                    <div className="absolute bottom-2.5 left-3 right-3 text-white">
                      <p className="text-xs font-bold truncate drop-shadow-sm">{g.nama}</p>
                      <p className="text-[11px] text-sky-200 font-medium tabular-nums">
                        Kuota: {g.kuota_total} Kursi · {formatTanggalId(g.tanggal_buka)} s.d.{' '}
                        {formatTanggalId(g.tanggal_tutup)}
                      </p>
                    </div>
                  </div>

                  <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2 text-slate-500">
                        <span>Jadwal Pendaftaran</span>
                        <span className="font-semibold text-slate-800 tabular-nums">
                          {formatTanggalId(g.tanggal_buka)} - {formatTanggalId(g.tanggal_tutup)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-slate-500">
                        <span>Kuota Santri Baru</span>
                        <span className="font-bold text-sky-700 tabular-nums">
                          {g.kuota_total} Kursi
                        </span>
                      </div>
                      <p className="text-slate-600 leading-relaxed pt-1 border-t border-slate-100">
                        {g.keterangan}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setEditingGelombang({ ...g })}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0EA5E9] hover:bg-sky-600 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Update Gelombang</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 10: INFORMASI LAINNYA (TERPADU: KATEGORI & DOKUMEN) */}
      {section === 'unduhan' && (() => {
        const filteredAdminDocs =
          activeInfoKategori === 'Semua Kategori'
            ? dokumenList
            : dokumenList.filter((d) => d.kategori === activeInfoKategori);

        const countByCategory = (kat: InfoLainnyaKategoriKey) => {
          if (kat === 'Semua Kategori') {
            return dokumenList.length;
          }
          return dokumenList.filter((d) => d.kategori === kat).length;
        };

        return (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-5">
            {/* Header & Tombol Aksi Utama */}
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">
                  Kelola Informasi lainnya ({dokumenList.length} Dokumen)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Semua kategori menu (Semua Kategori, Kurikulum, Tata Tertib, Formulir, Brosur, Kalender Akademik) beserta isinya dapat dikelola di satu menu ini.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleOpenEditInfoConfig}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-2xs cursor-pointer transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5 text-sky-600" />
                  <span>Edit Nama Kategori &amp; Header</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenAddDokumen}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0EA5E9] hover:bg-sky-600 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    Tambah{' '}
                    {activeInfoKategori === 'Semua Kategori'
                      ? 'Dokumen'
                      : infoLainnyaConfig.kategoriLabels[activeInfoKategori] || activeInfoKategori}
                  </span>
                </button>
              </div>
            </div>

            {/* Bar Tombol Menu Kategori Terpadu (1 Menu Informasi lainnya) */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 flex flex-wrap items-center gap-1.5">
              {INFO_KATEGORI_ORDER.map((kat) => {
                const isActive = activeInfoKategori === kat;
                const label = infoLainnyaConfig.kategoriLabels[kat] || kat;
                const totalItem = countByCategory(kat);
                return (
                  <button
                    key={kat}
                    type="button"
                    onClick={() => setActiveInfoKategori(kat)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#123B66] text-white shadow-xs'
                        : 'bg-white text-slate-700 hover:bg-sky-50 hover:text-[#123B66] border border-slate-200'
                    }`}
                  >
                    <span>{label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums ${
                        isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {totalItem}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Daftar Berkas & Dokumen Berdasarkan Kategori Terpilih */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-[#0F172A]">
                    {activeInfoKategori === 'Semua Kategori'
                      ? `${infoLainnyaConfig.dokumenJudul} (${filteredAdminDocs.length} Berkas)`
                      : `Daftar Item Kategori "${infoLainnyaConfig.kategoriLabels[activeInfoKategori]}" (${filteredAdminDocs.length} Berkas)`}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Klik tombol pensil pada baris berkas untuk mengubah nama, kategori, ukuran, tanggal, atau deskripsi lewat pop-up.
                  </p>
                </div>
              </div>

              {filteredAdminDocs.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center space-y-2">
                  <FileText className="w-6 h-6 text-slate-400 mx-auto" />
                  <p className="text-xs font-semibold text-slate-600">
                    Belum ada dokumen di kategori &quot;{infoLainnyaConfig.kategoriLabels[activeInfoKategori]}&quot;.
                  </p>
                  <button
                    type="button"
                    onClick={handleOpenAddDokumen}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0EA5E9] text-white text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Dokumen di Kategori Ini</span>
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredAdminDocs.map((d) => (
                    <div key={d.id} className="py-3.5 flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-sky-700">
                          {infoLainnyaConfig.kategoriLabels[d.kategori] || d.kategori} · {d.format} ({d.ukuran}) · {d.tanggal} · {d.downloads} unduhan
                        </p>
                        <p className="font-bold text-sm text-[#0F172A] mt-0.5">{d.nama}</p>
                        <p className="text-xs text-slate-600 mt-0.5">{d.deskripsi}</p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          {d.fileUrl ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-semibold">
                              <FileCheck2 className="w-3 h-3" />
                              <span>File tersedia: {d.fileName || 'Berkas terlampir'}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-semibold">
                              <Upload className="w-3 h-3" />
                              <span>Belum ada file terlampir (klik Upload / Edit)</span>
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {d.fileUrl ? (
                          <button
                            type="button"
                            disabled={downloadingDokKey === d.id}
                            onClick={() =>
                              void handleQuickDownloadDokumen(d.id, {
                                fileUrl: d.fileUrl,
                                fileName: d.fileName,
                                fallbackTitle: d.nama,
                                format: d.format,
                                mimeType: d.fileMimeType,
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 disabled:opacity-60 text-emerald-700 border border-emerald-200 text-xs font-semibold cursor-pointer"
                            title={`Unduh ${d.fileName || d.nama}`}
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">
                              {downloadingDokKey === d.id ? 'Mengunduh...' : 'Unduh'}
                            </span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setDokUploadError(null);
                              setEditingDokumen({ ...d });
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-xs font-semibold cursor-pointer"
                            title={`Upload file untuk ${d.nama}`}
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Upload File</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setDokUploadError(null);
                            setEditingDokumen({ ...d });
                          }}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-sky-700 hover:bg-sky-50 cursor-pointer"
                          title={`Edit ${d.nama}`}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDokumenToDelete(d)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title={`Hapus ${d.nama}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* SECTION 11: AKUN & PASSWORD */}
      {section === 'akun' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Daftar Akun Terdaftar ({accounts.length})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Kelola status aktif, tambah admin baru, atau ubah password akun yang sedang Anda gunakan.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {currentUser && (
                <button
                  type="button"
                  onClick={() => setShowChangePassModal(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer transition-colors"
                >
                  <KeyRound className="w-3.5 h-3.5 text-sky-600" />
                  <span>Ubah Password Saya</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowAddAccountModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                <span>Tambah Akun Admin</span>
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {accounts.map((acc) => {
              const isCurrent = acc.id === currentUser?.userId;
              return (
                <div key={acc.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold text-sm text-[#0F172A] truncate">
                        {acc.nama}
                      </p>
                      <span className="text-xs font-mono font-medium text-slate-500">
                        (@{acc.username})
                      </span>
                      {isCurrent && (
                        <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[10px] font-bold">
                          Akun Anda Saat Ini
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {acc.jabatan} · <span className="font-mono text-slate-500">Peran: {acc.role}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleStatusAkun(acc.id)}
                      disabled={isCurrent}
                      title={isCurrent ? 'Tidak dapat menonaktifkan akun sendiri' : 'Klik untuk mengubah status'}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors ${
                        acc.aktif
                          ? 'bg-sky-50 text-sky-800 border-sky-200 hover:bg-sky-100'
                          : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                      }`}
                    >
                      {acc.aktif ? 'Aktif' : 'Nonaktif'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setAccountToDelete(acc)}
                      disabled={isCurrent}
                      title={
                        isCurrent
                          ? 'Tidak dapat menghapus akun yang sedang Anda gunakan saat ini'
                          : `Hapus akun ${acc.nama}`
                      }
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      aria-label={`Hapus akun ${acc.nama}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* POP-UP MODAL: UPDATE PROFIL & IDENTITAS MADRASAH */}
      {showEditProfilModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowEditProfilModal(false);
          }}
        >
          <form
            onSubmit={handleSaveProfil}
            className="bg-white rounded-2xl border border-slate-200 max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  Update Profil &amp; Identitas Madrasah
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ubah teks utama, logo, foto kampus, sambutan kepala madrasah, atau kontak resmi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowEditProfilModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up update profil"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Madrasah
                </label>
                <input
                  type="text"
                  required
                  value={profilForm.nama_madrasah}
                  onChange={(e) => setProfilForm({ ...profilForm, nama_madrasah: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Yayasan Naungan
                </label>
                <input
                  type="text"
                  value={profilForm.yayasan}
                  onChange={(e) => setProfilForm({ ...profilForm, yayasan: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Badge Tagline Header (NSM/NPSN)
                </label>
                <input
                  type="text"
                  value={profilForm.tagline}
                  onChange={(e) => setProfilForm({ ...profilForm, tagline: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">NSM</label>
                <input
                  type="text"
                  value={profilForm.nsm}
                  onChange={(e) => setProfilForm({ ...profilForm, nsm: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">NPSN</label>
                <input
                  type="text"
                  value={profilForm.npsn}
                  onChange={(e) => setProfilForm({ ...profilForm, npsn: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Akreditasi
                </label>
                <input
                  type="text"
                  value={profilForm.akreditasi}
                  onChange={(e) => setProfilForm({ ...profilForm, akreditasi: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Kepala Madrasah
                </label>
                <input
                  type="text"
                  value={profilForm.kepala_madrasah}
                  onChange={(e) => setProfilForm({ ...profilForm, kepala_madrasah: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Telepon / WhatsApp Resmi
                </label>
                <input
                  type="text"
                  value={profilForm.telepon}
                  onChange={(e) => setProfilForm({ ...profilForm, telepon: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Resmi
                </label>
                <input
                  type="email"
                  value={profilForm.email}
                  onChange={(e) => setProfilForm({ ...profilForm, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="md:col-span-2 lg:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Alamat Lengkap Madrasah
                </label>
                <input
                  type="text"
                  value={profilForm.alamat}
                  onChange={(e) => setProfilForm({ ...profilForm, alamat: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Teks Label Atas Hero
                </label>
                <input
                  type="text"
                  value={profilForm.hero_eyebrow}
                  onChange={(e) => setProfilForm({ ...profilForm, hero_eyebrow: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Judul Utama Hero (Headline)
                </label>
                <input
                  type="text"
                  value={profilForm.hero_headline}
                  onChange={(e) => setProfilForm({ ...profilForm, hero_headline: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Deskripsi Sub-Judul Hero
                </label>
                <textarea
                  rows={2}
                  value={profilForm.hero_subheadline}
                  onChange={(e) =>
                    setProfilForm({ ...profilForm, hero_subheadline: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Visi Madrasah
                </label>
                <textarea
                  rows={3}
                  value={profilForm.visi}
                  onChange={(e) => setProfilForm({ ...profilForm, visi: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Misi Madrasah (1 baris per poin misi)
                </label>
                <textarea
                  rows={3}
                  value={profilForm.misiText}
                  onChange={(e) => setProfilForm({ ...profilForm, misiText: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Sambutan Kepala Madrasah
                </label>
                <textarea
                  rows={3}
                  value={profilForm.sambutan}
                  onChange={(e) => setProfilForm({ ...profilForm, sambutan: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Sejarah &amp; Profil Singkat Madrasah
                </label>
                <textarea
                  rows={3}
                  value={profilForm.sejarah}
                  onChange={(e) => setProfilForm({ ...profilForm, sejarah: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
              {[
                { key: 'logo_url' as const, label: 'Logo Madrasah' },
                { key: 'hero_image' as const, label: 'Foto Utama Kampus / Hero' },
                { key: 'kepala_image' as const, label: 'Foto Kepala Madrasah' },
              ].map((imgField) => (
                <div key={imgField.key} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <p className="text-xs font-semibold text-slate-700">{imgField.label}</p>
                  <div className="h-24 rounded-lg bg-white border border-slate-200 overflow-hidden flex items-center justify-center p-1">
                    <ImageWithFallback
                      src={profilForm[imgField.key]}
                      alt={imgField.label}
                      compact
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <input
                    type="text"
                    value={profilForm[imgField.key]}
                    onChange={(e) =>
                      setProfilForm({ ...profilForm, [imgField.key]: e.target.value })
                    }
                    placeholder="URL gambar..."
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-sky-700" />
                    <span>Unggah Gambar Baru</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          readImageAsDataUrl(file, (url) =>
                            setProfilForm((prev) => ({ ...prev, [imgField.key]: url }))
                          );
                        }
                      }}
                    />
                  </label>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowEditProfilModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Profil Madrasah</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: TAMBAH DEWAN GURU */}
      {showAddGuruModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddGuruModal(false);
          }}
        >
          <form
            onSubmit={handleSubmitGuru}
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Tambah Dewan Guru &amp; Tendik</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tambahkan data pendidik atau tenaga kependidikan baru untuk tampil di Website Publik.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddGuruModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up tambah guru"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Lengkap &amp; Gelar *
                </label>
                <input
                  type="text"
                  required
                  value={guruForm.nama}
                  onChange={(e) => setGuruForm({ ...guruForm, nama: e.target.value })}
                  placeholder="Contoh: Siti Nurhaliza, S.Pd.I"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Peran Utama
                  </label>
                  <select
                    value={guruForm.peran}
                    onChange={(e) =>
                      setGuruForm({ ...guruForm, peran: e.target.value as ProfileGtk['peran'] })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="Kepala Madrasah">Kepala Madrasah</option>
                    <option value="Guru Kelas">Guru Kelas</option>
                    <option value="Guru Mapel">Guru Mapel</option>
                    <option value="Guru Piket">Guru Piket</option>
                    <option value="Tata Usaha">Tata Usaha</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    NIP / NUPTK
                  </label>
                  <input
                    type="text"
                    value={guruForm.nip_nuptk}
                    onChange={(e) => setGuruForm({ ...guruForm, nip_nuptk: e.target.value })}
                    placeholder="Kosongkan bila tidak ada"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Jabatan / Bidang Mengajar *
                </label>
                <input
                  type="text"
                  required
                  value={guruForm.jabatan}
                  onChange={(e) => setGuruForm({ ...guruForm, jabatan: e.target.value })}
                  placeholder="Contoh: Guru Kelas IV-A / Guru Bahasa Arab"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    No. HP / WhatsApp (Opsional)
                  </label>
                  <input
                    type="text"
                    value={guruForm.no_hp}
                    onChange={(e) => setGuruForm({ ...guruForm, no_hp: e.target.value })}
                    placeholder="0812-xxxx-xxxx"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email (Opsional)
                  </label>
                  <input
                    type="email"
                    value={guruForm.email}
                    onChange={(e) => setGuruForm({ ...guruForm, email: e.target.value })}
                    placeholder="guru@madrasah.sch.id"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddGuruModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Simpan Dewan Guru</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: TAMBAH BERITA MADRASAH */}
      {showAddBeritaModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddBeritaModal(false);
          }}
        >
          <form
            onSubmit={handleSubmitBerita}
            className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Terbitkan Berita &amp; Pengumuman Baru</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Publikasikan informasi terbaru untuk langsung ditampilkan di halaman Berita Website Resmi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddBeritaModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up tambah berita"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Judul Berita *
                </label>
                <input
                  type="text"
                  required
                  value={beritaForm.judul}
                  onChange={(e) => setBeritaForm({ ...beritaForm, judul: e.target.value })}
                  placeholder="Judul berita atau pengumuman..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Kategori</label>
                  <select
                    value={beritaForm.kategori}
                    onChange={(e) =>
                      setBeritaForm({
                        ...beritaForm,
                        kategori: e.target.value as BeritaSekolah['kategori'],
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="Pengumuman">Pengumuman</option>
                    <option value="Prestasi">Prestasi</option>
                    <option value="Kegiatan">Kegiatan</option>
                    <option value="SPMB">SPMB</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Tanggal Terbit
                  </label>
                  <input
                    type="date"
                    value={beritaForm.tanggal}
                    onChange={(e) => setBeritaForm({ ...beritaForm, tanggal: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Ringkasan Singkat
                </label>
                <input
                  type="text"
                  value={beritaForm.ringkasan}
                  onChange={(e) => setBeritaForm({ ...beritaForm, ringkasan: e.target.value })}
                  placeholder="Ringkasan singkat (1-2 kalimat)..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Isi Berita Lengkap
                </label>
                <textarea
                  rows={4}
                  value={beritaForm.isi}
                  onChange={(e) => setBeritaForm({ ...beritaForm, isi: e.target.value })}
                  placeholder="Tulis isi berita lengkap..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <label className="block text-xs font-semibold text-slate-600">
                  Gambar Berita (URL atau Upload Foto)
                </label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <ImageWithFallback
                    src={beritaForm.gambar_url}
                    alt="Preview berita baru"
                    compact
                    className="w-24 h-16 rounded-lg object-cover border border-slate-200 bg-white shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={beritaForm.gambar_url}
                      onChange={(e) => setBeritaForm({ ...beritaForm, gambar_url: e.target.value })}
                      placeholder="URL gambar..."
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-sky-700" />
                      <span>Pilih Foto dari Perangkat</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            readImageAsDataUrl(file, (url) =>
                              setBeritaForm((prev) => ({ ...prev, gambar_url: url }))
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddBeritaModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Terbitkan Berita</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: TAMBAH AGENDA MADRASAH */}
      {showAddAgendaModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddAgendaModal(false);
          }}
        >
          <form
            onSubmit={handleSubmitAgenda}
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Tambah Agenda Baru</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tambahkan jadwal kegiatan baru untuk ditampilkan di Website Publik.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddAgendaModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up tambah agenda"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nama Agenda / Kegiatan *
                </label>
                <input
                  type="text"
                  required
                  value={agendaForm.judul}
                  onChange={(e) => setAgendaForm({ ...agendaForm, judul: e.target.value })}
                  placeholder="Nama agenda / kegiatan..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Tanggal Pelaksanaan *
                  </label>
                  <input
                    type="date"
                    required
                    value={agendaForm.tanggal}
                    onChange={(e) => setAgendaForm({ ...agendaForm, tanggal: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Lokasi Pelaksanaan *
                  </label>
                  <input
                    type="text"
                    required
                    value={agendaForm.lokasi}
                    onChange={(e) => setAgendaForm({ ...agendaForm, lokasi: e.target.value })}
                    placeholder="Lokasi pelaksanaan..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Keterangan Singkat Agenda *
                </label>
                <textarea
                  rows={3}
                  required
                  value={agendaForm.keterangan}
                  onChange={(e) => setAgendaForm({ ...agendaForm, keterangan: e.target.value })}
                  placeholder="Keterangan singkat agenda..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddAgendaModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambahkan Agenda</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: TAMBAH PRESTASI MADRASAH */}
      {showAddPrestasiModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddPrestasiModal(false);
          }}
        >
          <form
            onSubmit={handleSubmitPrestasi}
            className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Tambah Prestasi Baru</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Catat capaian kejuaraan siswa atau madrasah untuk ditampilkan di Website Publik.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddPrestasiModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up tambah prestasi"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nama Lomba / Kejuaraan *
                </label>
                <input
                  type="text"
                  required
                  value={prestasiForm.judul}
                  onChange={(e) => setPrestasiForm({ ...prestasiForm, judul: e.target.value })}
                  placeholder="Nama lomba / kejuaraan..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Kategori</label>
                  <select
                    value={prestasiForm.kategori}
                    onChange={(e) =>
                      setPrestasiForm({
                        ...prestasiForm,
                        kategori: e.target.value as PrestasiItem['kategori'],
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="KSM & Sains">KSM &amp; Sains</option>
                    <option value="Tahfidz & MTQ">Tahfidz &amp; MTQ</option>
                    <option value="PORSENI & Seni">PORSENI &amp; Seni</option>
                    <option value="Kelembagaan">Kelembagaan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Peringkat *
                  </label>
                  <input
                    type="text"
                    required
                    value={prestasiForm.peringkat}
                    onChange={(e) => setPrestasiForm({ ...prestasiForm, peringkat: e.target.value })}
                    placeholder="Peringkat (mis: Juara 1)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Tingkat *
                  </label>
                  <input
                    type="text"
                    required
                    value={prestasiForm.tingkat}
                    onChange={(e) => setPrestasiForm({ ...prestasiForm, tingkat: e.target.value })}
                    placeholder="Tingkat (Kabupaten/Provinsi)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Tahun *
                  </label>
                  <input
                    type="text"
                    required
                    value={prestasiForm.tahun}
                    onChange={(e) => setPrestasiForm({ ...prestasiForm, tahun: e.target.value })}
                    placeholder="Tahun"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nama Siswa / Tim Peraih *
                </label>
                <input
                  type="text"
                  required
                  value={prestasiForm.peraih}
                  onChange={(e) => setPrestasiForm({ ...prestasiForm, peraih: e.target.value })}
                  placeholder="Nama siswa / tim peraih..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Guru Pembimbing
                </label>
                <input
                  type="text"
                  value={prestasiForm.pembimbing}
                  onChange={(e) => setPrestasiForm({ ...prestasiForm, pembimbing: e.target.value })}
                  placeholder="Guru pembimbing..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Deskripsi Prestasi
                </label>
                <textarea
                  rows={3}
                  value={prestasiForm.deskripsi}
                  onChange={(e) => setPrestasiForm({ ...prestasiForm, deskripsi: e.target.value })}
                  placeholder="Deskripsi prestasi..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddPrestasiModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambahkan Prestasi</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: TAMBAH GALERI FOTO */}
      {showAddGaleriModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddGaleriModal(false);
          }}
        >
          <form
            onSubmit={handleSubmitGaleri}
            className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Tambah Foto Kegiatan</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Unggah dokumentasi foto kegiatan terbaru untuk ditampilkan pada Galeri Website Publik.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddGaleriModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up tambah galeri"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Judul Dokumentasi *
                </label>
                <input
                  type="text"
                  required
                  value={galeriForm.judul}
                  onChange={(e) => setGaleriForm({ ...galeriForm, judul: e.target.value })}
                  placeholder="Judul dokumentasi..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Kategori</label>
                  <select
                    value={galeriForm.kategori}
                    onChange={(e) =>
                      setGaleriForm({
                        ...galeriForm,
                        kategori: e.target.value as GaleriItem['kategori'],
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="Tahfidz & Ibadah">Tahfidz &amp; Ibadah</option>
                    <option value="Ekstrakurikuler">Ekstrakurikuler</option>
                    <option value="Olimpiade & Sains">Olimpiade &amp; Sains</option>
                    <option value="Sarana Belajar">Sarana Belajar</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Bulan &amp; Tahun
                  </label>
                  <input
                    type="text"
                    value={galeriForm.tanggal}
                    onChange={(e) => setGaleriForm({ ...galeriForm, tanggal: e.target.value })}
                    placeholder="Bulan & Tahun..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Label Kegiatan
                </label>
                <input
                  type="text"
                  value={galeriForm.kegiatan}
                  onChange={(e) => setGaleriForm({ ...galeriForm, kegiatan: e.target.value })}
                  placeholder="Label kegiatan..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Deskripsi Foto
                </label>
                <textarea
                  rows={3}
                  value={galeriForm.deskripsi}
                  onChange={(e) => setGaleriForm({ ...galeriForm, deskripsi: e.target.value })}
                  placeholder="Deskripsi foto..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <label className="block text-xs font-semibold text-slate-600">
                  Foto Galeri (URL atau Upload Foto)
                </label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <ImageWithFallback
                    src={galeriForm.gambar}
                    alt="Preview galeri"
                    compact
                    className="w-24 h-16 rounded-lg object-cover border border-slate-200 bg-white shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={galeriForm.gambar}
                      onChange={(e) => setGaleriForm({ ...galeriForm, gambar: e.target.value })}
                      placeholder="URL gambar..."
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-sky-700" />
                      <span>Unggah Foto</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            readImageAsDataUrl(file, (url) =>
                              setGaleriForm((prev) => ({ ...prev, gambar: url }))
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddGaleriModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambahkan Foto Galeri</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: TAMBAH FASILITAS KAMPUS */}
      {showAddFasilitasModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddFasilitasModal(false);
          }}
        >
          <form
            onSubmit={handleSubmitFasilitas}
            className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Tambah Fasilitas Kampus</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tambahkan sarana, ruang belajar, atau fasilitas baru pada Website Publik.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddFasilitasModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up tambah fasilitas"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nama Ruang / Fasilitas *
                </label>
                <input
                  type="text"
                  required
                  value={fasilitasForm.nama}
                  onChange={(e) => setFasilitasForm({ ...fasilitasForm, nama: e.target.value })}
                  placeholder="Nama ruang / fasilitas..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Kelompok Fasilitas
                  </label>
                  <select
                    value={fasilitasForm.kelompok}
                    onChange={(e) =>
                      setFasilitasForm({
                        ...fasilitasForm,
                        kelompok: e.target.value as FasilitasItem['kelompok'],
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="Ruang Belajar">Ruang Belajar</option>
                    <option value="Ibadah & Karakter">Ibadah &amp; Karakter</option>
                    <option value="Literasi & Sains">Literasi &amp; Sains</option>
                    <option value="Penunjang & Olahraga">Penunjang &amp; Olahraga</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Kapasitas
                  </label>
                  <input
                    type="text"
                    value={fasilitasForm.kapasitas}
                    onChange={(e) => setFasilitasForm({ ...fasilitasForm, kapasitas: e.target.value })}
                    placeholder="Kapasitas (mis: 30 Siswa)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Label Badge Kategori
                </label>
                <input
                  type="text"
                  value={fasilitasForm.kategori}
                  onChange={(e) => setFasilitasForm({ ...fasilitasForm, kategori: e.target.value })}
                  placeholder="Label badge (mis: Literasi & Pustaka)"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Sorotan Fitur
                </label>
                <input
                  type="text"
                  value={fasilitasForm.sorotan}
                  onChange={(e) => setFasilitasForm({ ...fasilitasForm, sorotan: e.target.value })}
                  placeholder="Sorotan fitur (dipisah · )"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Deskripsi Fasilitas
                </label>
                <textarea
                  rows={3}
                  value={fasilitasForm.deskripsi}
                  onChange={(e) => setFasilitasForm({ ...fasilitasForm, deskripsi: e.target.value })}
                  placeholder="Deskripsi fasilitas..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <label className="block text-xs font-semibold text-slate-600">
                  Foto Fasilitas (URL atau Upload Foto)
                </label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <ImageWithFallback
                    src={fasilitasForm.gambar}
                    alt="Preview fasilitas"
                    compact
                    className="w-24 h-16 rounded-lg object-cover border border-slate-200 bg-white shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={fasilitasForm.gambar}
                      onChange={(e) => setFasilitasForm({ ...fasilitasForm, gambar: e.target.value })}
                      placeholder="URL gambar..."
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-sky-700" />
                      <span>Unggah Foto</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            readImageAsDataUrl(file, (url) =>
                              setFasilitasForm((prev) => ({ ...prev, gambar: url }))
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddFasilitasModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambahkan Fasilitas</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: TAMBAH KARYA SISWA */}
      {showAddKaryaModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddKaryaModal(false);
          }}
        >
          <form
            onSubmit={handleSubmitKarya}
            className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Tambah Karya Siswa Baru</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tambahkan karya unggulan siswa untuk ditampilkan di halaman Prestasi &amp; Karya.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddKaryaModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up tambah karya"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Judul Karya Siswa *
                </label>
                <input
                  type="text"
                  required
                  value={karyaForm.judul}
                  onChange={(e) => setKaryaForm({ ...karyaForm, judul: e.target.value })}
                  placeholder="Judul karya siswa..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Kategori</label>
                  <select
                    value={karyaForm.kategori}
                    onChange={(e) => {
                      const kat = e.target.value as KaryaSiswaItem['kategori'];
                      const iconMap: Record<KaryaSiswaItem['kategori'], KaryaSiswaItem['iconKey']> = {
                        'Seni Kaligrafi': 'kaligrafi',
                        'Sains & KSM': 'sains',
                        'Literasi & Adab': 'literasi',
                        'Kriya & Robotik': 'kriya',
                      };
                      setKaryaForm({ ...karyaForm, kategori: kat, iconKey: iconMap[kat] });
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="Seni Kaligrafi">Seni Kaligrafi</option>
                    <option value="Sains & KSM">Sains &amp; KSM</option>
                    <option value="Literasi & Adab">Literasi &amp; Adab</option>
                    <option value="Kriya & Robotik">Kriya &amp; Robotik</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Periode &amp; Kelas
                  </label>
                  <input
                    type="text"
                    value={karyaForm.periode}
                    onChange={(e) => setKaryaForm({ ...karyaForm, periode: e.target.value })}
                    placeholder="Periode & Kelas..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Sorotan / Pencapaian
                </label>
                <input
                  type="text"
                  value={karyaForm.sorotan}
                  onChange={(e) => setKaryaForm({ ...karyaForm, sorotan: e.target.value })}
                  placeholder="Sorotan / pencapaian..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Nama Penyusun
                  </label>
                  <input
                    type="text"
                    value={karyaForm.penyusun}
                    onChange={(e) => setKaryaForm({ ...karyaForm, penyusun: e.target.value })}
                    placeholder="Nama penyusun..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Guru Pembimbing
                  </label>
                  <input
                    type="text"
                    value={karyaForm.pembimbing}
                    onChange={(e) => setKaryaForm({ ...karyaForm, pembimbing: e.target.value })}
                    placeholder="Guru pembimbing..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Ringkasan Karya
                </label>
                <textarea
                  rows={2}
                  value={karyaForm.deskripsi}
                  onChange={(e) => setKaryaForm({ ...karyaForm, deskripsi: e.target.value })}
                  placeholder="Ringkasan karya..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Detail Lengkap Karya
                </label>
                <textarea
                  rows={3}
                  value={karyaForm.detailLengkap}
                  onChange={(e) => setKaryaForm({ ...karyaForm, detailLengkap: e.target.value })}
                  placeholder="Detail lengkap karya..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddKaryaModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambahkan Karya Siswa</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: UPDATE PILAR PROGRAM MI */}
      {editingPilar && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingPilar(null);
          }}
        >
          <form
            onSubmit={handleSaveEditPilar}
            className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  Update Pilar Program {editingPilar.nomor}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perbarui judul, sorotan singkat, atau deskripsi pilar program unggulan madrasah.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingPilar(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up update pilar program"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Judul Pilar Program *
                </label>
                <input
                  type="text"
                  required
                  value={editingPilar.judul}
                  onChange={(e) => setEditingPilar({ ...editingPilar, judul: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Target Dokumen Program
                </label>
                <select
                  value={editingPilar.kategoriTarget}
                  onChange={(e) =>
                    setEditingPilar({
                      ...editingPilar,
                      kategoriTarget: e.target.value as ProgramPilarItem['kategoriTarget'],
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="Kurikulum">Kurikulum</option>
                  <option value="Tata Tertib">Tata Tertib</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Highlights / Tagline Singkat
                </label>
                <input
                  type="text"
                  value={editingPilar.highlights}
                  onChange={(e) => setEditingPilar({ ...editingPilar, highlights: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Deskripsi Program
                </label>
                <textarea
                  rows={3}
                  value={editingPilar.deskripsi}
                  onChange={(e) => setEditingPilar({ ...editingPilar, deskripsi: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingPilar(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Pilar Program</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: TAMBAH PERTANYAAN FAQ */}
      {showAddFaqModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddFaqModal(false);
          }}
        >
          <form
            onSubmit={handleSubmitFaq}
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Tambah Pertanyaan FAQ Baru</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tambahkan pertanyaan yang sering diajukan beserta jawaban resmi madrasah.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddFaqModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up tambah faq"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nomor Urut (Opsional)
                </label>
                <input
                  type="text"
                  value={faqForm.nomor}
                  onChange={(e) => setFaqForm({ ...faqForm, nomor: e.target.value })}
                  placeholder={`Contoh: ${String(faqList.length + 1).padStart(2, '0')}`}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Pertanyaan *
                </label>
                <input
                  type="text"
                  required
                  value={faqForm.pertanyaan}
                  onChange={(e) => setFaqForm({ ...faqForm, pertanyaan: e.target.value })}
                  placeholder="Tulis pertanyaan yang sering diajukan..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Jawaban Resmi *
                </label>
                <textarea
                  rows={4}
                  required
                  value={faqForm.jawaban}
                  onChange={(e) => setFaqForm({ ...faqForm, jawaban: e.target.value })}
                  placeholder="Tulis jawaban lengkap untuk wali santri / pengunjung..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm leading-relaxed"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddFaqModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Simpan Pertanyaan FAQ</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: UPDATE GELOMBANG SPMB */}
      {editingGelombang && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingGelombang(null);
          }}
        >
          <form
            onSubmit={handleSaveEditGelombang}
            className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  Update Gelombang SPMB ({editingGelombang.kode})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perbarui poster, status pendaftaran, jadwal buka-tutup, kuota kursi, dan keterangan gelombang.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingGelombang(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up update gelombang spmb"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-700">
                    Gambar / Poster Gelombang
                  </label>
                  <span className="text-[10px] text-sky-700 font-semibold">Tampil di Web &amp; SPMB</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <ImageWithFallback
                    src={
                      editingGelombang.gambar ||
                      (editingGelombang.kode === 'G1'
                        ? '/src/assets/images/mi_ppdb_poster_1796119500473.jpg'
                        : editingGelombang.kode === 'G2'
                        ? '/src/assets/images/hero_madrasah_campus_1796029076128.jpg'
                        : '/src/assets/images/news_tahfidz_ceremony_1796029076247.jpg')
                    }
                    alt={editingGelombang.nama}
                    compact
                    className="w-28 h-20 rounded-lg object-cover border border-slate-200 bg-white shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={editingGelombang.gambar || ''}
                      onChange={(e) =>
                        setEditingGelombang({ ...editingGelombang, gambar: e.target.value })
                      }
                      placeholder="URL gambar atau poster gelombang..."
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono"
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer shadow-2xs">
                        <Upload className="w-3.5 h-3.5 text-sky-700" />
                        <span>Unggah Foto dari Perangkat</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              readImageAsDataUrl(file, (url) =>
                                setEditingGelombang((prev) =>
                                  prev ? { ...prev, gambar: url } : null
                                )
                              );
                            }
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingGelombang({
                            ...editingGelombang,
                            gambar: '/src/assets/images/mi_ppdb_poster_1796119500473.jpg',
                          })
                        }
                        className="px-2 py-1 rounded bg-slate-200/80 hover:bg-slate-300 text-[10px] font-semibold text-slate-700 cursor-pointer"
                      >
                        Poster Resmi
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingGelombang({
                            ...editingGelombang,
                            gambar: '/src/assets/images/hero_madrasah_campus_1796029076128.jpg',
                          })
                        }
                        className="px-2 py-1 rounded bg-slate-200/80 hover:bg-slate-300 text-[10px] font-semibold text-slate-700 cursor-pointer"
                      >
                        Kampus MI
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Nama Gelombang *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingGelombang.nama}
                    onChange={(e) => setEditingGelombang({ ...editingGelombang, nama: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Status Pendaftaran
                  </label>
                  <select
                    value={editingGelombang.status}
                    onChange={(e) =>
                      setEditingGelombang({
                        ...editingGelombang,
                        status: e.target.value as PpdbGelombang['status'],
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-semibold bg-white"
                  >
                    <option value="Dibuka">Dibuka</option>
                    <option value="Akan Datang">Akan Datang</option>
                    <option value="Ditutup">Ditutup</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Jalur Pilihan
                  </label>
                  <input
                    type="text"
                    value={editingGelombang.jalur}
                    onChange={(e) => setEditingGelombang({ ...editingGelombang, jalur: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Kuota Kursi Santri Baru
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editingGelombang.kuota_total}
                    onChange={(e) =>
                      setEditingGelombang({
                        ...editingGelombang,
                        kuota_total: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Tanggal Buka
                  </label>
                  <input
                    type="date"
                    value={editingGelombang.tanggal_buka}
                    onChange={(e) =>
                      setEditingGelombang({ ...editingGelombang, tanggal_buka: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Tanggal Tutup
                  </label>
                  <input
                    type="date"
                    value={editingGelombang.tanggal_tutup}
                    onChange={(e) =>
                      setEditingGelombang({ ...editingGelombang, tanggal_tutup: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Keterangan &amp; Ketentuan Seleksi
                </label>
                <textarea
                  rows={3}
                  value={editingGelombang.keterangan}
                  onChange={(e) =>
                    setEditingGelombang({ ...editingGelombang, keterangan: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingGelombang(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Perubahan Gelombang</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: TAMBAH DOKUMEN INFORMASI LAINNYA */}
      {showAddDokumenModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddDokumenModal(false);
          }}
        >
          <form
            onSubmit={handleSubmitDokumen}
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Tambah Dokumen Informasi lainnya</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tambahkan berkas kurikulum, tata tertib, formulir, brosur, atau kalender akademik untuk tampil di Website Publik.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddDokumenModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up tambah dokumen"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              {/* Upload File Berkas (PDF, DOCX, XLSX, JPG, PNG, WebP) */}
              <div className="rounded-xl border border-dashed border-sky-300 bg-sky-50/70 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-[#0F172A]">
                      Upload File Berkas / Brosur
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Format didukung: PDF, DOCX, XLSX, JPG, PNG, WebP · Maks. 15 MB
                    </p>
                  </div>
                  <input
                    ref={addDokFileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (file) void handleUploadDokFileForAdd(file);
                    }}
                  />
                  <button
                    type="button"
                    disabled={uploadingDokMode === 'add'}
                    onClick={() => addDokFileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#123B66] hover:bg-[#195A8C] disabled:opacity-60 text-white text-xs font-bold cursor-pointer shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {uploadingDokMode === 'add'
                        ? 'Mengunggah...'
                        : dokForm.fileUrl
                          ? 'Ganti File'
                          : 'Pilih File'}
                    </span>
                  </button>
                </div>

                {dokUploadError && (
                  <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5">
                    {dokUploadError}
                  </p>
                )}

                {dokForm.fileUrl && (
                  <div className="flex items-center justify-between gap-2 rounded-lg bg-white border border-emerald-200 px-3 py-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileCheck2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate">
                          {dokForm.fileName || 'Berkas terlampir'}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {dokForm.format} · {dokForm.ukuran} · Siap diunduh
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={downloadingDokKey === 'modal-add'}
                        onClick={() =>
                          void handleQuickDownloadDokumen('modal-add', {
                            fileUrl: dokForm.fileUrl,
                            fileName: dokForm.fileName,
                            fallbackTitle: dokForm.nama || 'berkas',
                            format: dokForm.format,
                            mimeType: dokForm.fileMimeType,
                          })
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 disabled:opacity-60 text-emerald-700 text-[11px] font-bold cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        <span>{downloadingDokKey === 'modal-add' ? 'Mengunduh...' : 'Unduh'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDokForm((prev) => ({
                            ...prev,
                            fileUrl: undefined,
                            fileName: undefined,
                            fileMimeType: undefined,
                          }))
                        }
                        className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Hapus lampiran file"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nama Dokumen / Berkas *
                </label>
                <input
                  type="text"
                  required
                  value={dokForm.nama}
                  onChange={(e) => setDokForm({ ...dokForm, nama: e.target.value })}
                  placeholder="Nama dokumen / berkas..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Kategori</label>
                  <select
                    value={dokForm.kategori}
                    onChange={(e) =>
                      setDokForm({
                        ...dokForm,
                        kategori: e.target.value as DokumenKategoriKey,
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {DOK_KATEGORI_ORDER.map((kat) => (
                      <option key={kat} value={kat}>
                        {infoLainnyaConfig.kategoriLabels[kat] || kat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Format File
                  </label>
                  <select
                    value={dokForm.format}
                    onChange={(e) =>
                      setDokForm({
                        ...dokForm,
                        format: e.target.value as DokumenUnduhanItem['format'],
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="PDF">PDF</option>
                    <option value="DOCX">DOCX</option>
                    <option value="XLSX">XLSX</option>
                    <option value="JPG">JPG</option>
                    <option value="PNG">PNG</option>
                    <option value="WEBP">WEBP</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Ukuran Berkas
                  </label>
                  <input
                    type="text"
                    value={dokForm.ukuran}
                    onChange={(e) => setDokForm({ ...dokForm, ukuran: e.target.value })}
                    placeholder="Contoh: 1,2 MB"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Bulan &amp; Tahun
                  </label>
                  <input
                    type="text"
                    value={dokForm.tanggal}
                    onChange={(e) => setDokForm({ ...dokForm, tanggal: e.target.value })}
                    placeholder="Contoh: Des 2026"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Deskripsi Dokumen
                </label>
                <textarea
                  rows={3}
                  value={dokForm.deskripsi}
                  onChange={(e) => setDokForm({ ...dokForm, deskripsi: e.target.value })}
                  placeholder="Deskripsi dokumen..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddDokumenModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambahkan Dokumen</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: EDIT DOKUMEN INFORMASI LAINNYA */}
      {editingDokumen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingDokumen(null);
          }}
        >
          <form
            onSubmit={handleSaveEditDokumen}
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Edit Dokumen Informasi lainnya</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perbarui nama berkas, kategori, format, ukuran, tanggal, atau deskripsi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingDokumen(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up edit dokumen"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              {/* Upload / Ganti File Berkas */}
              <div className="rounded-xl border border-dashed border-sky-300 bg-sky-50/70 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-[#0F172A]">
                      File Lampiran (Untuk Diunduh Pengunjung)
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Format: PDF, DOCX, XLSX, JPG, PNG, WebP · Maks. 15 MB
                    </p>
                  </div>
                  <input
                    ref={editDokFileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (file) void handleUploadDokFileForEdit(file);
                    }}
                  />
                  <button
                    type="button"
                    disabled={uploadingDokMode === 'edit'}
                    onClick={() => editDokFileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#123B66] hover:bg-[#195A8C] disabled:opacity-60 text-white text-xs font-bold cursor-pointer shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {uploadingDokMode === 'edit'
                        ? 'Mengunggah...'
                        : editingDokumen.fileUrl
                          ? 'Ganti File'
                          : 'Upload File'}
                    </span>
                  </button>
                </div>

                {dokUploadError && (
                  <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5">
                    {dokUploadError}
                  </p>
                )}

                {editingDokumen.fileUrl ? (
                  <div className="flex items-center justify-between gap-2 rounded-lg bg-white border border-emerald-200 px-3 py-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileCheck2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate">
                          {editingDokumen.fileName || 'Berkas terlampir'}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {editingDokumen.format} · {editingDokumen.ukuran} · Siap diunduh
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={downloadingDokKey === 'modal-edit'}
                        onClick={() =>
                          void handleQuickDownloadDokumen('modal-edit', {
                            fileUrl: editingDokumen.fileUrl,
                            fileName: editingDokumen.fileName,
                            fallbackTitle: editingDokumen.nama || 'berkas',
                            format: editingDokumen.format,
                            mimeType: editingDokumen.fileMimeType,
                          })
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 disabled:opacity-60 text-emerald-700 text-[11px] font-bold cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        <span>{downloadingDokKey === 'modal-edit' ? 'Mengunduh...' : 'Unduh'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingDokumen({
                            ...editingDokumen,
                            fileUrl: undefined,
                            fileName: undefined,
                            fileMimeType: undefined,
                          })
                        }
                        className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Hapus lampiran file"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                    Belum ada file terlampir. Klik &quot;Upload File&quot; untuk menambahkan berkas agar dapat diunduh.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nama Dokumen / Berkas *
                </label>
                <input
                  type="text"
                  required
                  value={editingDokumen.nama}
                  onChange={(e) =>
                    setEditingDokumen({ ...editingDokumen, nama: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Kategori</label>
                  <select
                    value={editingDokumen.kategori}
                    onChange={(e) =>
                      setEditingDokumen({
                        ...editingDokumen,
                        kategori: e.target.value as DokumenKategoriKey,
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {DOK_KATEGORI_ORDER.map((kat) => (
                      <option key={kat} value={kat}>
                        {infoLainnyaConfig.kategoriLabels[kat] || kat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Format File
                  </label>
                  <select
                    value={editingDokumen.format}
                    onChange={(e) =>
                      setEditingDokumen({
                        ...editingDokumen,
                        format: e.target.value as DokumenUnduhanItem['format'],
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="PDF">PDF</option>
                    <option value="DOCX">DOCX</option>
                    <option value="XLSX">XLSX</option>
                    <option value="JPG">JPG</option>
                    <option value="PNG">PNG</option>
                    <option value="WEBP">WEBP</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Ukuran Berkas
                  </label>
                  <input
                    type="text"
                    value={editingDokumen.ukuran}
                    onChange={(e) =>
                      setEditingDokumen({ ...editingDokumen, ukuran: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Bulan &amp; Tahun
                  </label>
                  <input
                    type="text"
                    value={editingDokumen.tanggal}
                    onChange={(e) =>
                      setEditingDokumen({ ...editingDokumen, tanggal: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Deskripsi Dokumen
                </label>
                <textarea
                  rows={3}
                  value={editingDokumen.deskripsi}
                  onChange={(e) =>
                    setEditingDokumen({ ...editingDokumen, deskripsi: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingDokumen(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Perubahan</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: KONFIRMASI HAPUS DOKUMEN */}
      {dokumenToDelete && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDokumenToDelete(null);
          }}
        >
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Konfirmasi Hapus Dokumen</h3>
                <p className="text-xs text-slate-500">Berkas akan terhapus dari menu Informasi lainnya</p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1">
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                {infoLainnyaConfig.kategoriLabels[dokumenToDelete.kategori] || dokumenToDelete.kategori}
              </p>
              <p className="text-sm font-bold text-slate-900">{dokumenToDelete.nama}</p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDokumenToDelete(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={async () => {
                  const targetId = dokumenToDelete.id;
                  hapusDokumen(targetId);
                  if (editingDokumen?.id === targetId) setEditingDokumen(null);
                  setDokumenToDelete(null);
                  await flushPendingChanges();
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Ya, Hapus Dokumen</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POP-UP MODAL: EDIT NAMA KATEGORI & HEADER INFORMASI LAINNYA */}
      {showEditInfoConfigModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowEditInfoConfigModal(false);
          }}
        >
          <form
            onSubmit={handleSaveInfoConfig}
            className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  Edit Nama Kategori &amp; Header Menu Informasi lainnya
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Sesuaikan teks tombol menu kategori (Semua Kategori, Kurikulum, Tata Tertib, Formulir, Brosur, Kalender Akademik) dan judul halaman Informasi lainnya.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowEditInfoConfigModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up edit kategori informasi lainnya"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                  Nama Tombol Menu Kategori
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {INFO_KATEGORI_ORDER.map((kat) => (
                    <div key={kat}>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Tombol Menu: {kat}
                      </label>
                      <input
                        type="text"
                        required
                        value={infoConfigForm.kategoriLabels[kat] ?? kat}
                        onChange={(e) =>
                          setInfoConfigForm({
                            ...infoConfigForm,
                            kategoriLabels: {
                              ...infoConfigForm.kategoriLabels,
                              [kat]: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-3">
                <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Judul &amp; Deskripsi Halaman Publik
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Badge Atas Halaman
                    </label>
                    <input
                      type="text"
                      value={infoConfigForm.heroBadge}
                      onChange={(e) =>
                        setInfoConfigForm({ ...infoConfigForm, heroBadge: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Judul Utama Halaman
                    </label>
                    <input
                      type="text"
                      value={infoConfigForm.heroJudul}
                      onChange={(e) =>
                        setInfoConfigForm({ ...infoConfigForm, heroJudul: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Deskripsi Singkat Halaman
                  </label>
                  <textarea
                    rows={2}
                    value={infoConfigForm.heroDeskripsi}
                    onChange={(e) =>
                      setInfoConfigForm({ ...infoConfigForm, heroDeskripsi: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-3">
                <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Judul &amp; Sub-Judul Daftar Dokumen
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Judul Seksi Dokumen
                    </label>
                    <input
                      type="text"
                      value={infoConfigForm.dokumenJudul}
                      onChange={(e) =>
                        setInfoConfigForm({ ...infoConfigForm, dokumenJudul: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Sub-Judul Seksi Dokumen
                    </label>
                    <input
                      type="text"
                      value={infoConfigForm.dokumenDeskripsi}
                      onChange={(e) =>
                        setInfoConfigForm({ ...infoConfigForm, dokumenDeskripsi: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowEditInfoConfigModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Pengaturan</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: UBAH PASSWORD SAYA */}
      {showChangePassModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowChangePassModal(false);
          }}
        >
          <form
            onSubmit={handleChangePassword}
            className="bg-white rounded-2xl border border-slate-200 max-w-md w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Ubah Password Akun Saya</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perbarui kata sandi untuk akun <strong>{currentUser?.nama}</strong> (@{currentUser?.username}).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowChangePassModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up ubah password"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Password Lama *
                </label>
                <input
                  type="password"
                  required
                  value={oldPass}
                  onChange={(e) => setOldPass(e.target.value)}
                  placeholder="Masukkan password lama..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Password Baru (min. 6 karakter) *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="Masukkan password baru..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowChangePassModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                <span>Perbarui Password</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: TAMBAH AKUN ADMIN BARU */}
      {showAddAccountModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isCreatingAccount) {
              setShowAddAccountModal(false);
            }
          }}
        >
          <form
            onSubmit={handleCreateAccount}
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Buat Akun Pengelola Baru</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tambahkan akun admin baru untuk akses panel pengelola aplikasi &amp; website madrasah.
                </p>
              </div>
              <button
                type="button"
                disabled={isCreatingAccount}
                onClick={() => setShowAddAccountModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer disabled:opacity-50"
                aria-label="Tutup pop up tambah akun"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  value={newAccForm.nama}
                  onChange={(e) => setNewAccForm({ ...newAccForm, nama: e.target.value })}
                  placeholder="Contoh: Ahmad Fauzi"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Username Login *
                  </label>
                  <input
                    type="text"
                    required
                    value={newAccForm.username}
                    onChange={(e) => setNewAccForm({ ...newAccForm, username: e.target.value })}
                    placeholder="Contoh: admin2"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Password Awal (min. 6 karakter) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newAccForm.password}
                    onChange={(e) => setNewAccForm({ ...newAccForm, password: e.target.value })}
                    placeholder="Minimal 6 karakter"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Jabatan / Keterangan
                  </label>
                  <input
                    type="text"
                    required
                    value={newAccForm.jabatan}
                    onChange={(e) => setNewAccForm({ ...newAccForm, jabatan: e.target.value })}
                    placeholder="Admin Website & SPMB"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Hak Akses Peran
                  </label>
                  <select
                    value={newAccForm.role}
                    onChange={(e) =>
                      setNewAccForm({ ...newAccForm, role: e.target.value as RoleId })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="tata_usaha">Admin Tata Usaha &amp; Konten</option>
                    <option value="kepala_sekolah">Kepala Madrasah</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                disabled={isCreatingAccount}
                onClick={() => setShowAddAccountModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isCreatingAccount}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                <UserPlus className="w-4 h-4" />
                <span>{isCreatingAccount ? 'Menyimpan...' : 'Buat Akun Admin'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: EDIT BERITA MADRASAH */}
      {editingBerita && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingBerita(null);
          }}
        >
          <form
            onSubmit={handleSaveEditBerita}
            className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Edit Berita Madrasah</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perbarui konten berita dan pengumuman untuk langsung ditampilkan di Website Resmi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingBerita(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up edit berita"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Judul Berita
                </label>
                <input
                  type="text"
                  required
                  value={editingBerita.judul}
                  onChange={(e) =>
                    setEditingBerita({ ...editingBerita, judul: e.target.value })
                  }
                  placeholder="Judul berita..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Kategori
                  </label>
                  <select
                    value={editingBerita.kategori}
                    onChange={(e) =>
                      setEditingBerita({
                        ...editingBerita,
                        kategori: e.target.value as BeritaSekolah['kategori'],
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    <option value="Pengumuman">Pengumuman</option>
                    <option value="Prestasi">Prestasi</option>
                    <option value="Kegiatan">Kegiatan</option>
                    <option value="SPMB">SPMB</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Tanggal Terbit
                  </label>
                  <input
                    type="date"
                    required
                    value={editingBerita.tanggal}
                    onChange={(e) =>
                      setEditingBerita({ ...editingBerita, tanggal: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Status Publikasi
                  </label>
                  <select
                    value={editingBerita.dipublikasikan ? 'tayang' : 'arsip'}
                    onChange={(e) =>
                      setEditingBerita({
                        ...editingBerita,
                        dipublikasikan: e.target.value === 'tayang',
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    <option value="tayang">Tayang di Website</option>
                    <option value="arsip">Arsip (Disembunyikan)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Penulis / Kontributor
                </label>
                <input
                  type="text"
                  value={editingBerita.penulis}
                  onChange={(e) =>
                    setEditingBerita({ ...editingBerita, penulis: e.target.value })
                  }
                  placeholder="Penulis berita..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Ringkasan Singkat
                </label>
                <input
                  type="text"
                  value={editingBerita.ringkasan}
                  onChange={(e) =>
                    setEditingBerita({ ...editingBerita, ringkasan: e.target.value })
                  }
                  placeholder="Ringkasan singkat (1-2 kalimat)..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Isi Berita Lengkap
                </label>
                <textarea
                  rows={5}
                  value={editingBerita.isi}
                  onChange={(e) =>
                    setEditingBerita({ ...editingBerita, isi: e.target.value })
                  }
                  placeholder="Isi berita lengkap..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm leading-relaxed"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <label className="block text-xs font-semibold text-slate-600">
                  Gambar Berita (URL atau Upload Foto)
                </label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <ImageWithFallback
                    src={editingBerita.gambar_url}
                    alt={editingBerita.judul}
                    compact
                    className="w-24 h-16 rounded-lg object-cover border border-slate-200 bg-white shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={editingBerita.gambar_url}
                      onChange={(e) =>
                        setEditingBerita({ ...editingBerita, gambar_url: e.target.value })
                      }
                      placeholder="URL gambar berita..."
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-sky-700" />
                      <span>Pilih Foto dari Perangkat</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            readImageAsDataUrl(file, (url) =>
                              setEditingBerita((prev) => (prev ? { ...prev, gambar_url: url } : null))
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingBerita(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Perubahan Berita</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: EDIT DEWAN GURU */}
      {editingGuru && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingGuru(null);
          }}
        >
          <form
            onSubmit={handleSaveEditGuru}
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Edit Data Dewan Guru</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perbarui data pendidik atau tenaga kependidikan untuk ditampilkan di Website Resmi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingGuru(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up edit guru"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Lengkap &amp; Gelar *
                </label>
                <input
                  type="text"
                  required
                  value={editingGuru.nama}
                  onChange={(e) => setEditingGuru({ ...editingGuru, nama: e.target.value })}
                  placeholder="Nama lengkap & gelar..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Peran Utama
                  </label>
                  <select
                    value={editingGuru.peran}
                    onChange={(e) =>
                      setEditingGuru({
                        ...editingGuru,
                        peran: e.target.value as ProfileGtk['peran'],
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    <option value="Kepala Madrasah">Kepala Madrasah</option>
                    <option value="Guru Kelas">Guru Kelas</option>
                    <option value="Guru Mapel">Guru Mapel</option>
                    <option value="Guru Piket">Guru Piket</option>
                    <option value="Tata Usaha">Tata Usaha</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    NIP / NUPTK
                  </label>
                  <input
                    type="text"
                    value={editingGuru.nip_nuptk}
                    onChange={(e) => setEditingGuru({ ...editingGuru, nip_nuptk: e.target.value })}
                    placeholder="NIP / NUPTK"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Jabatan / Bidang Mengajar *
                </label>
                <input
                  type="text"
                  required
                  value={editingGuru.jabatan}
                  onChange={(e) => setEditingGuru({ ...editingGuru, jabatan: e.target.value })}
                  placeholder="Jabatan atau bidang mengajar..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    No. HP / WhatsApp (Opsional)
                  </label>
                  <input
                    type="text"
                    value={editingGuru.no_hp}
                    onChange={(e) => setEditingGuru({ ...editingGuru, no_hp: e.target.value })}
                    placeholder="0812-xxxx-xxxx"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Status Kehadiran
                  </label>
                  <select
                    value={editingGuru.status_kehadiran_hari_ini}
                    onChange={(e) =>
                      setEditingGuru({
                        ...editingGuru,
                        status_kehadiran_hari_ini: e.target.value as ProfileGtk['status_kehadiran_hari_ini'],
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    <option value="Hadir">Hadir</option>
                    <option value="Izin">Izin</option>
                    <option value="Dinas Luar">Dinas Luar</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email (Opsional)
                </label>
                <input
                  type="email"
                  value={editingGuru.email}
                  onChange={(e) => setEditingGuru({ ...editingGuru, email: e.target.value })}
                  placeholder="guru@madrasah.sch.id"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingGuru(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Perubahan Guru</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: EDIT AGENDA MADRASAH */}
      {editingAgenda && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingAgenda(null);
          }}
        >
          <form
            onSubmit={handleSaveEditAgenda}
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Edit Agenda Madrasah</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perbarui jadwal dan informasi agenda kegiatan madrasah.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingAgenda(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up edit agenda"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nama Agenda / Kegiatan *
                </label>
                <input
                  type="text"
                  required
                  value={editingAgenda.judul}
                  onChange={(e) => setEditingAgenda({ ...editingAgenda, judul: e.target.value })}
                  placeholder="Nama agenda / kegiatan..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Tanggal Pelaksanaan *
                  </label>
                  <input
                    type="date"
                    required
                    value={editingAgenda.tanggal}
                    onChange={(e) => setEditingAgenda({ ...editingAgenda, tanggal: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Lokasi Pelaksanaan *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingAgenda.lokasi}
                    onChange={(e) => setEditingAgenda({ ...editingAgenda, lokasi: e.target.value })}
                    placeholder="Lokasi pelaksanaan..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Keterangan Singkat Agenda *
                </label>
                <textarea
                  rows={3}
                  required
                  value={editingAgenda.keterangan}
                  onChange={(e) => setEditingAgenda({ ...editingAgenda, keterangan: e.target.value })}
                  placeholder="Keterangan singkat agenda..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm leading-relaxed"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingAgenda(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Perubahan Agenda</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: EDIT PRESTASI SISWA */}
      {editingPrestasi && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingPrestasi(null);
          }}
        >
          <form
            onSubmit={handleSaveEditPrestasi}
            className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Edit Data Prestasi</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perbarui data kejuaraan dan prestasi siswa untuk ditampilkan di Website Resmi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingPrestasi(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up edit prestasi"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nama Lomba / Kejuaraan *
                </label>
                <input
                  type="text"
                  required
                  value={editingPrestasi.judul}
                  onChange={(e) => setEditingPrestasi({ ...editingPrestasi, judul: e.target.value })}
                  placeholder="Nama lomba / kejuaraan..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Kategori
                  </label>
                  <select
                    value={editingPrestasi.kategori}
                    onChange={(e) =>
                      setEditingPrestasi({
                        ...editingPrestasi,
                        kategori: e.target.value as PrestasiItem['kategori'],
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    <option value="KSM & Sains">KSM &amp; Sains</option>
                    <option value="Tahfidz & MTQ">Tahfidz &amp; MTQ</option>
                    <option value="PORSENI & Seni">PORSENI &amp; Seni</option>
                    <option value="Kelembagaan">Kelembagaan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Peringkat *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingPrestasi.peringkat}
                    onChange={(e) => setEditingPrestasi({ ...editingPrestasi, peringkat: e.target.value })}
                    placeholder="Peringkat (mis: Juara 1)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Tingkat *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingPrestasi.tingkat}
                    onChange={(e) => setEditingPrestasi({ ...editingPrestasi, tingkat: e.target.value })}
                    placeholder="Tingkat (Kabupaten/Provinsi)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Tahun *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingPrestasi.tahun}
                    onChange={(e) => setEditingPrestasi({ ...editingPrestasi, tahun: e.target.value })}
                    placeholder="Tahun"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nama Siswa / Tim Peraih *
                </label>
                <input
                  type="text"
                  required
                  value={editingPrestasi.peraih}
                  onChange={(e) => setEditingPrestasi({ ...editingPrestasi, peraih: e.target.value })}
                  placeholder="Nama siswa / tim peraih..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Guru Pembimbing
                </label>
                <input
                  type="text"
                  value={editingPrestasi.pembimbing}
                  onChange={(e) => setEditingPrestasi({ ...editingPrestasi, pembimbing: e.target.value })}
                  placeholder="Guru pembimbing..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Deskripsi Prestasi
                </label>
                <textarea
                  rows={3}
                  value={editingPrestasi.deskripsi}
                  onChange={(e) => setEditingPrestasi({ ...editingPrestasi, deskripsi: e.target.value })}
                  placeholder="Deskripsi prestasi..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingPrestasi(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Perubahan Prestasi</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: EDIT GALERI FOTO */}
      {editingGaleri && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingGaleri(null);
          }}
        >
          <form
            onSubmit={handleSaveEditGaleri}
            className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Edit Foto Galeri</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perbarui judul, keterangan, atau foto dokumentasi kegiatan madrasah.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingGaleri(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up edit galeri"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Judul Dokumentasi *
                </label>
                <input
                  type="text"
                  required
                  value={editingGaleri.judul}
                  onChange={(e) => setEditingGaleri({ ...editingGaleri, judul: e.target.value })}
                  placeholder="Judul dokumentasi..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Kategori
                  </label>
                  <select
                    value={editingGaleri.kategori}
                    onChange={(e) =>
                      setEditingGaleri({
                        ...editingGaleri,
                        kategori: e.target.value as GaleriItem['kategori'],
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    <option value="Tahfidz & Ibadah">Tahfidz &amp; Ibadah</option>
                    <option value="Ekstrakurikuler">Ekstrakurikuler</option>
                    <option value="Olimpiade & Sains">Olimpiade &amp; Sains</option>
                    <option value="Sarana Belajar">Sarana Belajar</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Bulan &amp; Tahun
                  </label>
                  <input
                    type="text"
                    value={editingGaleri.tanggal}
                    onChange={(e) => setEditingGaleri({ ...editingGaleri, tanggal: e.target.value })}
                    placeholder="Bulan & Tahun..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Label Kegiatan
                </label>
                <input
                  type="text"
                  value={editingGaleri.kegiatan}
                  onChange={(e) => setEditingGaleri({ ...editingGaleri, kegiatan: e.target.value })}
                  placeholder="Label kegiatan..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Deskripsi Foto
                </label>
                <textarea
                  rows={3}
                  value={editingGaleri.deskripsi}
                  onChange={(e) => setEditingGaleri({ ...editingGaleri, deskripsi: e.target.value })}
                  placeholder="Deskripsi foto..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <label className="block text-xs font-semibold text-slate-600">
                  Foto Galeri (URL atau Upload Foto)
                </label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <ImageWithFallback
                    src={editingGaleri.gambar}
                    alt={editingGaleri.judul}
                    compact
                    className="w-24 h-16 rounded-lg object-cover border border-slate-200 bg-white shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={editingGaleri.gambar}
                      onChange={(e) => setEditingGaleri({ ...editingGaleri, gambar: e.target.value })}
                      placeholder="URL gambar..."
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-sky-700" />
                      <span>Pilih Foto dari Perangkat</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            readImageAsDataUrl(file, (url) =>
                              setEditingGaleri((prev) => (prev ? { ...prev, gambar: url } : null))
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingGaleri(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Perubahan Galeri</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: EDIT FASILITAS KAMPUS */}
      {editingFasilitas && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingFasilitas(null);
          }}
        >
          <form
            onSubmit={handleSaveEditFasilitas}
            className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Edit Fasilitas Kampus</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perbarui data sarana dan prasarana yang tampil di Website Resmi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingFasilitas(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up edit fasilitas"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nama Ruang / Fasilitas *
                </label>
                <input
                  type="text"
                  required
                  value={editingFasilitas.nama}
                  onChange={(e) => setEditingFasilitas({ ...editingFasilitas, nama: e.target.value })}
                  placeholder="Nama ruang / fasilitas..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Kelompok Fasilitas
                  </label>
                  <select
                    value={editingFasilitas.kelompok}
                    onChange={(e) =>
                      setEditingFasilitas({
                        ...editingFasilitas,
                        kelompok: e.target.value as FasilitasItem['kelompok'],
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    <option value="Ruang Belajar">Ruang Belajar</option>
                    <option value="Ibadah & Karakter">Ibadah &amp; Karakter</option>
                    <option value="Literasi & Sains">Literasi &amp; Sains</option>
                    <option value="Penunjang & Olahraga">Penunjang &amp; Olahraga</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Kapasitas
                  </label>
                  <input
                    type="text"
                    value={editingFasilitas.kapasitas}
                    onChange={(e) => setEditingFasilitas({ ...editingFasilitas, kapasitas: e.target.value })}
                    placeholder="Kapasitas (mis: 30 Siswa)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Label Badge Kategori
                </label>
                <input
                  type="text"
                  value={editingFasilitas.kategori}
                  onChange={(e) => setEditingFasilitas({ ...editingFasilitas, kategori: e.target.value })}
                  placeholder="Label badge (mis: Literasi & Pustaka)"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Sorotan Fitur
                </label>
                <input
                  type="text"
                  value={editingFasilitas.sorotan}
                  onChange={(e) => setEditingFasilitas({ ...editingFasilitas, sorotan: e.target.value })}
                  placeholder="Sorotan fitur (dipisah · )"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Deskripsi Fasilitas
                </label>
                <textarea
                  rows={3}
                  value={editingFasilitas.deskripsi}
                  onChange={(e) => setEditingFasilitas({ ...editingFasilitas, deskripsi: e.target.value })}
                  placeholder="Deskripsi fasilitas..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <label className="block text-xs font-semibold text-slate-600">
                  Foto Fasilitas (URL atau Upload Foto)
                </label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <ImageWithFallback
                    src={editingFasilitas.gambar}
                    alt={editingFasilitas.nama}
                    compact
                    className="w-24 h-16 rounded-lg object-cover border border-slate-200 bg-white shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={editingFasilitas.gambar}
                      onChange={(e) => setEditingFasilitas({ ...editingFasilitas, gambar: e.target.value })}
                      placeholder="URL gambar fasilitas..."
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-sky-700" />
                      <span>Pilih Foto dari Perangkat</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            readImageAsDataUrl(file, (url) =>
                              setEditingFasilitas((prev) => (prev ? { ...prev, gambar: url } : null))
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingFasilitas(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Perubahan Fasilitas</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: EDIT KARYA SISWA */}
      {editingKarya && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingKarya(null);
          }}
        >
          <form
            onSubmit={handleSaveEditKarya}
            className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Edit Karya Siswa</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perbarui informasi karya unggulan siswa yang ditampilkan di Website Resmi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingKarya(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up edit karya"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Judul Karya Siswa *
                </label>
                <input
                  type="text"
                  required
                  value={editingKarya.judul}
                  onChange={(e) => setEditingKarya({ ...editingKarya, judul: e.target.value })}
                  placeholder="Judul karya siswa..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Kategori Karya
                  </label>
                  <select
                    value={editingKarya.kategori}
                    onChange={(e) => {
                      const kat = e.target.value as KaryaSiswaItem['kategori'];
                      const iconMap: Record<KaryaSiswaItem['kategori'], KaryaSiswaItem['iconKey']> = {
                        'Seni Kaligrafi': 'kaligrafi',
                        'Sains & KSM': 'sains',
                        'Literasi & Adab': 'literasi',
                        'Kriya & Robotik': 'kriya',
                      };
                      setEditingKarya({ ...editingKarya, kategori: kat, iconKey: iconMap[kat] });
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    <option value="Seni Kaligrafi">Seni Kaligrafi</option>
                    <option value="Sains & KSM">Sains &amp; KSM</option>
                    <option value="Literasi & Adab">Literasi &amp; Adab</option>
                    <option value="Kriya & Robotik">Kriya &amp; Robotik</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Periode &amp; Kelas
                  </label>
                  <input
                    type="text"
                    value={editingKarya.periode}
                    onChange={(e) => setEditingKarya({ ...editingKarya, periode: e.target.value })}
                    placeholder="Periode & Kelas..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Sorotan / Pencapaian
                </label>
                <input
                  type="text"
                  value={editingKarya.sorotan}
                  onChange={(e) => setEditingKarya({ ...editingKarya, sorotan: e.target.value })}
                  placeholder="Sorotan / pencapaian..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Nama Penyusun
                  </label>
                  <input
                    type="text"
                    value={editingKarya.penyusun}
                    onChange={(e) => setEditingKarya({ ...editingKarya, penyusun: e.target.value })}
                    placeholder="Nama penyusun..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Guru Pembimbing
                  </label>
                  <input
                    type="text"
                    value={editingKarya.pembimbing}
                    onChange={(e) => setEditingKarya({ ...editingKarya, pembimbing: e.target.value })}
                    placeholder="Guru pembimbing..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Ringkasan Karya
                </label>
                <textarea
                  rows={2}
                  value={editingKarya.deskripsi}
                  onChange={(e) => setEditingKarya({ ...editingKarya, deskripsi: e.target.value })}
                  placeholder="Ringkasan karya..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Detail Lengkap Karya
                </label>
                <textarea
                  rows={3}
                  value={editingKarya.detailLengkap}
                  onChange={(e) => setEditingKarya({ ...editingKarya, detailLengkap: e.target.value })}
                  placeholder="Detail lengkap karya..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm leading-relaxed"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingKarya(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Perubahan Karya</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: EDIT TANYA JAWAB (FAQ) */}
      {editingFaq && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingFaq(null);
          }}
        >
          <form
            onSubmit={handleSaveEditFaq}
            className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Edit Tanya Jawab (FAQ)</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perbarui pertanyaan dan jawaban yang tampil di Website Publik.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingFaq(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pop up edit FAQ"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nomor Urut FAQ (Contoh: 01, 02)
                </label>
                <input
                  type="text"
                  value={editingFaq.nomor}
                  onChange={(e) => setEditingFaq({ ...editingFaq, nomor: e.target.value })}
                  placeholder="Nomor urut"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Pertanyaan yang Sering Diajukan *
                </label>
                <textarea
                  rows={3}
                  required
                  value={editingFaq.pertanyaan}
                  onChange={(e) => setEditingFaq({ ...editingFaq, pertanyaan: e.target.value })}
                  placeholder="Tuliskan pertanyaan..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-sky-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Jawaban Lengkap &amp; Jelas *
                </label>
                <textarea
                  rows={5}
                  required
                  value={editingFaq.jawaban}
                  onChange={(e) => setEditingFaq({ ...editingFaq, jawaban: e.target.value })}
                  placeholder="Tuliskan jawaban lengkap..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-sky-500 font-normal"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingFaq(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Perubahan FAQ</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* POP-UP MODAL: KONFIRMASI HAPUS AKUN */}
      {accountToDelete && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isDeletingAccount) setAccountToDelete(null);
          }}
        >
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Konfirmasi Hapus Akun</h3>
                <p className="text-xs text-slate-500">Tindakan ini permanen dan tidak dapat dibatalkan</p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1">
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Detail Akun yang Akan Dihapus:
              </p>
              <p className="text-sm font-bold text-slate-900">{accountToDelete.nama}</p>
              <p className="text-xs text-slate-600">
                Username: <span className="font-mono font-semibold text-slate-800">@{accountToDelete.username}</span> · {accountToDelete.jabatan}
              </p>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Setelah dihapus, akun ini tidak akan dapat login lagi ke sistem di komputer, laptop, maupun perangkat mobile (Android/iOS).
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isDeletingAccount}
                onClick={() => setAccountToDelete(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeletingAccount}
                onClick={async () => {
                  setIsDeletingAccount(true);
                  await hapusAkun(accountToDelete.id);
                  setIsDeletingAccount(false);
                  setAccountToDelete(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isDeletingAccount ? 'Menghapus...' : 'Ya, Hapus Akun'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* POP-UP MODAL: KONFIRMASI HAPUS DEWAN GURU */}
      {guruToDelete && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setGuruToDelete(null);
          }}
        >
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Konfirmasi Hapus Dewan Guru</h3>
                <p className="text-xs text-slate-500">Data akan langsung terhapus dari Website Publik</p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1">
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Nama Guru / Tenaga Kependidikan:
              </p>
              <p className="text-sm font-bold text-slate-900">{guruToDelete.nama}</p>
              <p className="text-xs text-slate-600">
                {guruToDelete.jabatan} · {guruToDelete.peran}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setGuruToDelete(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={async () => {
                  const targetId = guruToDelete.id;
                  hapusGtk(targetId);
                  if (editingGuru?.id === targetId) setEditingGuru(null);
                  setGuruToDelete(null);
                  await flushPendingChanges();
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Ya, Hapus Data Guru</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POP-UP MODAL: KONFIRMASI HAPUS FAQ */}
      {faqToDelete && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFaqToDelete(null);
          }}
        >
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Konfirmasi Hapus Tanya Jawab FAQ</h3>
                <p className="text-xs text-slate-500">Pertanyaan ini akan langsung terhapus dari Website Publik</p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1">
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Pertanyaan yang Akan Dihapus:
              </p>
              <p className="text-sm font-bold text-slate-900">
                {faqToDelete.nomor}. {faqToDelete.pertanyaan}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setFaqToDelete(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={async () => {
                  const targetId = faqToDelete.id;
                  hapusFaq(targetId);
                  if (editingFaq?.id === targetId) setEditingFaq(null);
                  setFaqToDelete(null);
                  await flushPendingChanges();
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Ya, Hapus FAQ</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
