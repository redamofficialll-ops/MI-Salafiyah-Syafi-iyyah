import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Building2,
  Calendar,
  Download,
  Edit3,
  ExternalLink,
  FileCheck2,
  Image as ImageIcon,
  KeyRound,
  Landmark,
  Newspaper,
  Palette,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useSimm } from '../context/SimmContext';
import { TODAY_ISO } from '../data/seedData';
import {
  AgendaAkademik,
  BeritaSekolah,
  DokumenUnduhanItem,
  FasilitasItem,
  GaleriItem,
  KaryaSiswaItem,
  PrestasiItem,
} from '../types/simm';
import { formatTanggalId } from '../utils/helpers';

type CmsSection =
  | 'profil'
  | 'berita'
  | 'agenda'
  | 'prestasi'
  | 'galeri'
  | 'fasilitas'
  | 'karya'
  | 'program'
  | 'ppdb'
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

export const CmsUpdateCenter: React.FC = () => {
  const {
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
    ppdbGelombang,
    updatePpdbGelombang,
    dokumenList,
    tambahDokumen,
    hapusDokumen,
    accounts,
    currentUser,
    ubahPasswordAkun,
    toggleStatusAkun,
    setActiveRole,
    showToast,
  } = useSimm();

  const [section, setSection] = useState<CmsSection>('profil');

  // 1. Profil & Identitas State
  const [profilForm, setProfilForm] = useState({
    nama_madrasah: sekolahInfo.nama_madrasah,
    yayasan: sekolahInfo.yayasan ?? 'Yayasan Pendidikan Islam Al-Fadly',
    nsm: sekolahInfo.nsm,
    npsn: sekolahInfo.npsn,
    akreditasi: sekolahInfo.akreditasi,
    tagline: sekolahInfo.tagline,
    alamat: sekolahInfo.alamat,
    telepon: sekolahInfo.telepon,
    email: sekolahInfo.email,
    website: sekolahInfo.website,
    kepala_madrasah: sekolahInfo.kepala_madrasah,
    nip_kepala: sekolahInfo.nip_kepala,
    hero_eyebrow: sekolahInfo.hero_eyebrow ?? "Madrasah Ibtidaiyah · Salafiyah Syafi'iyyah",
    hero_headline: sekolahInfo.hero_headline ?? 'Berilmu, Berakhlak, Berprestasi',
    hero_subheadline: sekolahInfo.hero_subheadline ?? '',
    visi: sekolahInfo.visi,
    misiText: sekolahInfo.misi.join('\n'),
    sambutan: sekolahInfo.sambutan ?? '',
    sejarah: sekolahInfo.sejarah ?? '',
    logo_url: sekolahInfo.logo_url ?? '/assets/aistudio/Dokumen_dari_Gilang_langgi07__ce34cc8e',
    hero_image: sekolahInfo.hero_image,
    kepala_image: sekolahInfo.kepala_image,
  });

  useEffect(() => {
    setProfilForm({
      nama_madrasah: sekolahInfo.nama_madrasah,
      yayasan: sekolahInfo.yayasan ?? 'Yayasan Pendidikan Islam Al-Fadly',
      nsm: sekolahInfo.nsm,
      npsn: sekolahInfo.npsn,
      akreditasi: sekolahInfo.akreditasi,
      tagline: sekolahInfo.tagline,
      alamat: sekolahInfo.alamat,
      telepon: sekolahInfo.telepon,
      email: sekolahInfo.email,
      website: sekolahInfo.website,
      kepala_madrasah: sekolahInfo.kepala_madrasah,
      nip_kepala: sekolahInfo.nip_kepala,
      hero_eyebrow: sekolahInfo.hero_eyebrow ?? "Madrasah Ibtidaiyah · Salafiyah Syafi'iyyah",
      hero_headline: sekolahInfo.hero_headline ?? 'Berilmu, Berakhlak, Berprestasi',
      hero_subheadline: sekolahInfo.hero_subheadline ?? '',
      visi: sekolahInfo.visi,
      misiText: sekolahInfo.misi.join('\n'),
      sambutan: sekolahInfo.sambutan ?? '',
      sejarah: sekolahInfo.sejarah ?? '',
      logo_url: sekolahInfo.logo_url ?? '/assets/aistudio/Dokumen_dari_Gilang_langgi07__ce34cc8e',
      hero_image: sekolahInfo.hero_image,
      kepala_image: sekolahInfo.kepala_image,
    });
  }, [sekolahInfo]);

  // 2. Berita State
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
  const [editingAgendaId, setEditingAgendaId] = useState<string | null>(null);
  const [agendaForm, setAgendaForm] = useState<Omit<AgendaAkademik, 'id'>>({
    tanggal: TODAY_ISO,
    judul: '',
    keterangan: '',
    lokasi: 'Lingkungan Madrasah',
  });

  // 4. Prestasi State
  const [editingPrestasiId, setEditingPrestasiId] = useState<string | null>(null);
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
  const [editingGaleriId, setEditingGaleriId] = useState<string | null>(null);
  const [galeriForm, setGaleriForm] = useState<Omit<GaleriItem, 'id'>>({
    judul: '',
    kegiatan: '',
    kategori: 'Tahfidz & Ibadah',
    tanggal: 'Desember 2026',
    gambar: '/src/assets/images/mi_gallery_tahfidz_1796119501095.jpg',
    deskripsi: '',
  });

  // 6. Fasilitas State
  const [editingFasilitasId, setEditingFasilitasId] = useState<string | null>(null);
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
  const [editingKaryaId, setEditingKaryaId] = useState<string | null>(null);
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

  // 10. Unduhan State
  const [dokForm, setDokForm] = useState<Omit<DokumenUnduhanItem, 'id'>>({
    nama: '',
    kategori: 'Kurikulum',
    ukuran: '1,2 MB',
    format: 'PDF',
    tanggal: 'Des 2026',
    deskripsi: '',
    downloads: 0,
  });

  // 11. Akun & Password State
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');

  const navItems: {
    id: CmsSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }[] = [
    { id: 'profil', label: 'Profil & Hero', icon: Landmark },
    { id: 'berita', label: 'Berita', icon: Newspaper, count: berita.length },
    { id: 'agenda', label: 'Agenda', icon: Calendar, count: agenda.length },
    { id: 'prestasi', label: 'Prestasi', icon: Award, count: prestasiList.length },
    { id: 'galeri', label: 'Galeri Foto', icon: ImageIcon, count: galeriList.length },
    { id: 'fasilitas', label: 'Fasilitas', icon: Building2, count: fasilitasList.length },
    { id: 'karya', label: 'Karya Siswa', icon: Palette, count: karyaList.length },
    { id: 'program', label: 'Program MI', icon: BookOpen, count: pilarProgramList.length },
    { id: 'ppdb', label: 'Gelombang PPDB', icon: FileCheck2, count: ppdbGelombang.length },
    { id: 'unduhan', label: 'Dokumen Unduhan', icon: Download, count: dokumenList.length },
    { id: 'akun', label: 'Akun & Password', icon: KeyRound, count: accounts.length },
  ];

  const handleSaveProfil = (e: React.FormEvent) => {
    e.preventDefault();
    const misiArr = profilForm.misiText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    updateSekolahInfo({
      nama_madrasah: profilForm.nama_madrasah.trim(),
      yayasan: profilForm.yayasan.trim(),
      nsm: profilForm.nsm.trim(),
      npsn: profilForm.npsn.trim(),
      akreditasi: profilForm.akreditasi.trim(),
      tagline: profilForm.tagline.trim(),
      alamat: profilForm.alamat.trim(),
      telepon: profilForm.telepon.trim(),
      email: profilForm.email.trim(),
      website: profilForm.website.trim(),
      kepala_madrasah: profilForm.kepala_madrasah.trim(),
      nip_kepala: profilForm.nip_kepala.trim(),
      hero_eyebrow: profilForm.hero_eyebrow.trim(),
      hero_headline: profilForm.hero_headline.trim(),
      hero_subheadline: profilForm.hero_subheadline.trim(),
      visi: profilForm.visi.trim(),
      misi: misiArr.length > 0 ? misiArr : sekolahInfo.misi,
      sambutan: profilForm.sambutan.trim(),
      sejarah: profilForm.sejarah.trim(),
      logo_url: profilForm.logo_url.trim(),
      hero_image: profilForm.hero_image.trim(),
      kepala_image: profilForm.kepala_image.trim(),
    });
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
    if (editingAgendaId) {
      editAgenda(editingAgendaId, agendaForm);
      setEditingAgendaId(null);
    } else {
      tambahAgenda(agendaForm);
    }
    setAgendaForm({
      tanggal: TODAY_ISO,
      judul: '',
      keterangan: '',
      lokasi: 'Lingkungan Madrasah',
    });
  };

  const handleSubmitPrestasi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prestasiForm.judul.trim()) return;
    if (editingPrestasiId) {
      editPrestasi(editingPrestasiId, prestasiForm);
      setEditingPrestasiId(null);
    } else {
      tambahPrestasi(prestasiForm);
    }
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
  };

  const handleSubmitGaleri = (e: React.FormEvent) => {
    e.preventDefault();
    if (!galeriForm.judul.trim()) return;
    if (editingGaleriId) {
      editGaleri(editingGaleriId, galeriForm);
      setEditingGaleriId(null);
    } else {
      tambahGaleri(galeriForm);
    }
    setGaleriForm({
      judul: '',
      kegiatan: '',
      kategori: 'Tahfidz & Ibadah',
      tanggal: 'Desember 2026',
      gambar: '/src/assets/images/mi_gallery_tahfidz_1796119501095.jpg',
      deskripsi: '',
    });
  };

  const handleSubmitFasilitas = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fasilitasForm.nama.trim()) return;
    if (editingFasilitasId) {
      editFasilitas(editingFasilitasId, fasilitasForm);
      setEditingFasilitasId(null);
    } else {
      tambahFasilitas(fasilitasForm);
    }
    setFasilitasForm({
      kategori: 'Ruang Belajar',
      kelompok: 'Ruang Belajar',
      nama: '',
      deskripsi: '',
      sorotan: '',
      kapasitas: '',
      gambar: '/src/assets/images/mi_fasilitas_kelas_1796119501881.jpg',
    });
  };

  const handleSubmitKarya = (e: React.FormEvent) => {
    e.preventDefault();
    if (!karyaForm.judul.trim()) return;
    if (editingKaryaId) {
      editKarya(editingKaryaId, karyaForm);
      setEditingKaryaId(null);
    } else {
      tambahKarya(karyaForm);
    }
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
  };

  const handleSubmitDokumen = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dokForm.nama.trim()) return;
    tambahDokumen(dokForm);
    setDokForm({
      nama: '',
      kategori: 'Kurikulum',
      ukuran: '1,2 MB',
      format: 'PDF',
      tanggal: 'Des 2026',
      deskripsi: '',
      downloads: 0,
    });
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
            onClick={() => setActiveRole('publik')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-bold shadow-md cursor-pointer transition-colors"
          >
            <span>Lihat Website Publik</span>
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Sub-Navigasi Modul Update */}
      <div className="flex flex-wrap gap-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${active ? 'text-sky-400' : 'text-sky-700'}`} />
              <span>{item.label}</span>
              {typeof item.count === 'number' && (
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] tabular-nums ${
                    active ? 'bg-white/15 text-sky-200' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* SECTION 1: PROFIL & IDENTITAS */}
      {section === 'profil' && (
        <form
          onSubmit={handleSaveProfil}
          className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-lg font-bold text-[#0F172A]">
                Identitas Madrasah, Hero Beranda, Visi-Misi &amp; Sambutan
              </h3>
              <p className="text-xs text-slate-500">
                Ubah teks utama, logo, foto kampus, sambutan kepala madrasah, atau kontak resmi.
              </p>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Perubahan Profil</span>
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

          {/* Media Upload / URL */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
            {[
              { key: 'logo_url' as const, label: 'Logo Madrasah' },
              { key: 'hero_image' as const, label: 'Foto Utama Kampus / Hero' },
              { key: 'kepala_image' as const, label: 'Foto Kepala Madrasah' },
            ].map((imgField) => (
              <div key={imgField.key} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="text-xs font-semibold text-slate-700">{imgField.label}</p>
                <div className="h-24 rounded-lg bg-white border border-slate-200 overflow-hidden flex items-center justify-center p-1">
                  <img
                    src={profilForm[imgField.key]}
                    alt={imgField.label}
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
        </form>
      )}

      {/* SECTION 2: BERITA */}
      {section === 'berita' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSubmitBerita}
            className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-3.5 h-fit"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A]">
                Terbitkan Berita Baru
              </h3>
            </div>
            <input
              type="text"
              required
              value={beritaForm.judul}
              onChange={(e) => setBeritaForm({ ...beritaForm, judul: e.target.value })}
              placeholder="Judul berita..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={beritaForm.kategori}
                onChange={(e) =>
                  setBeritaForm({
                    ...beritaForm,
                    kategori: e.target.value as BeritaSekolah['kategori'],
                  })
                }
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="Pengumuman">Pengumuman</option>
                <option value="Prestasi">Prestasi</option>
                <option value="Kegiatan">Kegiatan</option>
                <option value="PPDB">PPDB</option>
              </select>
              <input
                type="date"
                value={beritaForm.tanggal}
                onChange={(e) => setBeritaForm({ ...beritaForm, tanggal: e.target.value })}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <input
              type="text"
              value={beritaForm.penulis}
              onChange={(e) => setBeritaForm({ ...beritaForm, penulis: e.target.value })}
              placeholder="Penulis..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <input
              type="text"
              value={beritaForm.ringkasan}
              onChange={(e) => setBeritaForm({ ...beritaForm, ringkasan: e.target.value })}
              placeholder="Ringkasan singkat..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <textarea
              rows={3}
              value={beritaForm.isi}
              onChange={(e) => setBeritaForm({ ...beritaForm, isi: e.target.value })}
              placeholder="Isi berita lengkap..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-600">
                Gambar Berita (URL atau Upload)
              </label>
              <input
                type="text"
                value={beritaForm.gambar_url}
                onChange={(e) => setBeritaForm({ ...beritaForm, gambar_url: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
              />
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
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
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
            >
              Terbitkan Berita ke Website
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-3">
            <h3 className="text-base font-bold text-[#0F172A]">
              Daftar Berita ({berita.length})
            </h3>
            <div className="divide-y divide-slate-100">
              {berita.map((b) => (
                <div key={b.id} className="py-3.5 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <img
                      src={b.gambar_url}
                      alt={b.judul}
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
        </div>
      )}

      {/* SECTION 3: AGENDA */}
      {section === 'agenda' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSubmitAgenda}
            className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-3.5 h-fit"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A]">
                {editingAgendaId ? 'Edit Agenda Madrasah' : 'Tambah Agenda Baru'}
              </h3>
              {editingAgendaId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingAgendaId(null);
                    setAgendaForm({
                      tanggal: TODAY_ISO,
                      judul: '',
                      keterangan: '',
                      lokasi: 'Lingkungan Madrasah',
                    });
                  }}
                  className="text-xs text-slate-500 cursor-pointer"
                >
                  Batal
                </button>
              )}
            </div>
            <input
              type="text"
              required
              value={agendaForm.judul}
              onChange={(e) => setAgendaForm({ ...agendaForm, judul: e.target.value })}
              placeholder="Nama agenda / kegiatan..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                required
                value={agendaForm.tanggal}
                onChange={(e) => setAgendaForm({ ...agendaForm, tanggal: e.target.value })}
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="text"
                required
                value={agendaForm.lokasi}
                onChange={(e) => setAgendaForm({ ...agendaForm, lokasi: e.target.value })}
                placeholder="Lokasi pelaksanaan..."
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <textarea
              rows={3}
              required
              value={agendaForm.keterangan}
              onChange={(e) => setAgendaForm({ ...agendaForm, keterangan: e.target.value })}
              placeholder="Keterangan singkat agenda..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
            >
              {editingAgendaId ? 'Simpan Perubahan Agenda' : 'Tambahkan Agenda'}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-3">
            <h3 className="text-base font-bold text-[#0F172A]">
              Agenda Terjadwal ({agenda.length})
            </h3>
            <div className="divide-y divide-slate-100">
              {agenda.map((ag) => (
                <div key={ag.id} className="py-3 flex items-start justify-between gap-4">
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
                      onClick={() => {
                        setEditingAgendaId(ag.id);
                        setAgendaForm({
                          tanggal: ag.tanggal,
                          judul: ag.judul,
                          keterangan: ag.keterangan,
                          lokasi: ag.lokasi,
                        });
                      }}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-sky-700 cursor-pointer"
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
        </div>
      )}

      {/* SECTION 4: PRESTASI */}
      {section === 'prestasi' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSubmitPrestasi}
            className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-3 h-fit"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A]">
                {editingPrestasiId ? 'Edit Data Prestasi' : 'Tambah Prestasi Baru'}
              </h3>
              {editingPrestasiId && (
                <button
                  type="button"
                  onClick={() => setEditingPrestasiId(null)}
                  className="text-xs text-slate-500 cursor-pointer"
                >
                  Batal
                </button>
              )}
            </div>
            <input
              type="text"
              required
              value={prestasiForm.judul}
              onChange={(e) => setPrestasiForm({ ...prestasiForm, judul: e.target.value })}
              placeholder="Nama lomba / kejuaraan..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={prestasiForm.kategori}
                onChange={(e) =>
                  setPrestasiForm({
                    ...prestasiForm,
                    kategori: e.target.value as PrestasiItem['kategori'],
                  })
                }
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="KSM & Sains">KSM &amp; Sains</option>
                <option value="Tahfidz & MTQ">Tahfidz &amp; MTQ</option>
                <option value="PORSENI & Seni">PORSENI &amp; Seni</option>
                <option value="Kelembagaan">Kelembagaan</option>
              </select>
              <input
                type="text"
                required
                value={prestasiForm.peringkat}
                onChange={(e) => setPrestasiForm({ ...prestasiForm, peringkat: e.target.value })}
                placeholder="Peringkat (mis: Juara 1)"
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="text"
                required
                value={prestasiForm.tingkat}
                onChange={(e) => setPrestasiForm({ ...prestasiForm, tingkat: e.target.value })}
                placeholder="Tingkat (Kabupaten/Provinsi)"
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="text"
                required
                value={prestasiForm.tahun}
                onChange={(e) => setPrestasiForm({ ...prestasiForm, tahun: e.target.value })}
                placeholder="Tahun"
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <input
              type="text"
              required
              value={prestasiForm.peraih}
              onChange={(e) => setPrestasiForm({ ...prestasiForm, peraih: e.target.value })}
              placeholder="Nama siswa / tim peraih..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <input
              type="text"
              value={prestasiForm.pembimbing}
              onChange={(e) => setPrestasiForm({ ...prestasiForm, pembimbing: e.target.value })}
              placeholder="Guru pembimbing..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <textarea
              rows={2}
              value={prestasiForm.deskripsi}
              onChange={(e) => setPrestasiForm({ ...prestasiForm, deskripsi: e.target.value })}
              placeholder="Deskripsi prestasi..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
            >
              {editingPrestasiId ? 'Simpan Perubahan Prestasi' : 'Tambahkan Prestasi'}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-3">
            <h3 className="text-base font-bold text-[#0F172A]">
              Daftar Prestasi ({prestasiList.length})
            </h3>
            <div className="divide-y divide-slate-100">
              {prestasiList.map((p) => (
                <div key={p.id} className="py-3 flex items-start justify-between gap-4">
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
                      onClick={() => {
                        setEditingPrestasiId(p.id);
                        setPrestasiForm({
                          kategori: p.kategori,
                          peringkat: p.peringkat,
                          tingkat: p.tingkat,
                          tahun: p.tahun,
                          judul: p.judul,
                          peraih: p.peraih,
                          pembimbing: p.pembimbing,
                          deskripsi: p.deskripsi,
                        });
                      }}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-sky-700 cursor-pointer"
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
        </div>
      )}

      {/* SECTION 5: GALERI FOTO */}
      {section === 'galeri' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSubmitGaleri}
            className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-3 h-fit"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A]">
                {editingGaleriId ? 'Edit Foto Galeri' : 'Tambah Foto Kegiatan Baru'}
              </h3>
              {editingGaleriId && (
                <button
                  type="button"
                  onClick={() => setEditingGaleriId(null)}
                  className="text-xs text-slate-500 cursor-pointer"
                >
                  Batal
                </button>
              )}
            </div>
            <input
              type="text"
              required
              value={galeriForm.judul}
              onChange={(e) => setGaleriForm({ ...galeriForm, judul: e.target.value })}
              placeholder="Judul dokumentasi..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={galeriForm.kategori}
                onChange={(e) =>
                  setGaleriForm({
                    ...galeriForm,
                    kategori: e.target.value as GaleriItem['kategori'],
                  })
                }
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="Tahfidz & Ibadah">Tahfidz &amp; Ibadah</option>
                <option value="Ekstrakurikuler">Ekstrakurikuler</option>
                <option value="Olimpiade & Sains">Olimpiade &amp; Sains</option>
                <option value="Sarana Belajar">Sarana Belajar</option>
              </select>
              <input
                type="text"
                value={galeriForm.tanggal}
                onChange={(e) => setGaleriForm({ ...galeriForm, tanggal: e.target.value })}
                placeholder="Bulan & Tahun..."
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <input
              type="text"
              value={galeriForm.kegiatan}
              onChange={(e) => setGaleriForm({ ...galeriForm, kegiatan: e.target.value })}
              placeholder="Label kegiatan (mis: Pembinaan Al-Qur'an)"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <textarea
              rows={2}
              value={galeriForm.deskripsi}
              onChange={(e) => setGaleriForm({ ...galeriForm, deskripsi: e.target.value })}
              placeholder="Deskripsi foto..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <div className="space-y-1.5">
              <input
                type="text"
                value={galeriForm.gambar}
                onChange={(e) => setGaleriForm({ ...galeriForm, gambar: e.target.value })}
                placeholder="URL gambar..."
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
              />
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-sky-700" />
                <span>Unggah Foto Baru</span>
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
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
            >
              {editingGaleriId ? 'Simpan Perubahan Galeri' : 'Tambahkan ke Galeri'}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-3">
            <h3 className="text-base font-bold text-[#0F172A]">
              Daftar Foto Galeri ({galeriList.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {galeriList.map((g) => (
                <div
                  key={g.id}
                  className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 flex flex-col"
                >
                  <img src={g.gambar} alt={g.judul} className="w-full h-32 object-cover" />
                  <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold text-sky-700">
                        {g.kategori} · {g.tanggal}
                      </p>
                      <p className="font-bold text-sm text-[#0F172A]">{g.judul}</p>
                    </div>
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingGaleriId(g.id);
                          setGaleriForm({
                            judul: g.judul,
                            kegiatan: g.kegiatan,
                            kategori: g.kategori,
                            tanggal: g.tanggal,
                            gambar: g.gambar,
                            deskripsi: g.deskripsi,
                          });
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        Edit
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
        </div>
      )}

      {/* SECTION 6: FASILITAS */}
      {section === 'fasilitas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSubmitFasilitas}
            className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-3 h-fit"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A]">
                {editingFasilitasId ? 'Edit Fasilitas' : 'Tambah Fasilitas Kampus'}
              </h3>
              {editingFasilitasId && (
                <button
                  type="button"
                  onClick={() => setEditingFasilitasId(null)}
                  className="text-xs text-slate-500 cursor-pointer"
                >
                  Batal
                </button>
              )}
            </div>
            <input
              type="text"
              required
              value={fasilitasForm.nama}
              onChange={(e) => setFasilitasForm({ ...fasilitasForm, nama: e.target.value })}
              placeholder="Nama ruang / fasilitas..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={fasilitasForm.kelompok}
                onChange={(e) =>
                  setFasilitasForm({
                    ...fasilitasForm,
                    kelompok: e.target.value as FasilitasItem['kelompok'],
                  })
                }
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="Ruang Belajar">Ruang Belajar</option>
                <option value="Ibadah & Karakter">Ibadah &amp; Karakter</option>
                <option value="Literasi & Sains">Literasi &amp; Sains</option>
                <option value="Penunjang & Olahraga">Penunjang &amp; Olahraga</option>
              </select>
              <input
                type="text"
                value={fasilitasForm.kapasitas}
                onChange={(e) => setFasilitasForm({ ...fasilitasForm, kapasitas: e.target.value })}
                placeholder="Kapasitas (mis: 30 Siswa)"
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <input
              type="text"
              value={fasilitasForm.kategori}
              onChange={(e) => setFasilitasForm({ ...fasilitasForm, kategori: e.target.value })}
              placeholder="Label badge (mis: Literasi & Pustaka)"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <input
              type="text"
              value={fasilitasForm.sorotan}
              onChange={(e) => setFasilitasForm({ ...fasilitasForm, sorotan: e.target.value })}
              placeholder="Sorotan fitur (dipisah · )"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <textarea
              rows={2}
              value={fasilitasForm.deskripsi}
              onChange={(e) => setFasilitasForm({ ...fasilitasForm, deskripsi: e.target.value })}
              placeholder="Deskripsi fasilitas..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <div className="space-y-1.5">
              <input
                type="text"
                value={fasilitasForm.gambar}
                onChange={(e) => setFasilitasForm({ ...fasilitasForm, gambar: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
              />
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-sky-700" />
                <span>Unggah Foto Fasilitas</span>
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
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
            >
              {editingFasilitasId ? 'Simpan Perubahan Fasilitas' : 'Tambahkan Fasilitas'}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-3">
            <h3 className="text-base font-bold text-[#0F172A]">
              Daftar Fasilitas ({fasilitasList.length})
            </h3>
            <div className="divide-y divide-slate-100">
              {fasilitasList.map((f) => (
                <div key={f.id} className="py-3 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <img
                      src={f.gambar}
                      alt={f.nama}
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
                      onClick={() => {
                        setEditingFasilitasId(f.id);
                        setFasilitasForm({
                          kategori: f.kategori,
                          kelompok: f.kelompok,
                          nama: f.nama,
                          deskripsi: f.deskripsi,
                          sorotan: f.sorotan,
                          kapasitas: f.kapasitas,
                          gambar: f.gambar,
                        });
                      }}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-sky-700 cursor-pointer"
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
        </div>
      )}

      {/* SECTION 7: KARYA SISWA */}
      {section === 'karya' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSubmitKarya}
            className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-3 h-fit"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0F172A]">
                {editingKaryaId ? 'Edit Karya Siswa' : 'Tambah Karya Siswa Baru'}
              </h3>
              {editingKaryaId && (
                <button
                  type="button"
                  onClick={() => setEditingKaryaId(null)}
                  className="text-xs text-slate-500 cursor-pointer"
                >
                  Batal
                </button>
              )}
            </div>
            <input
              type="text"
              required
              value={karyaForm.judul}
              onChange={(e) => setKaryaForm({ ...karyaForm, judul: e.target.value })}
              placeholder="Judul karya siswa..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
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
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="Seni Kaligrafi">Seni Kaligrafi</option>
                <option value="Sains & KSM">Sains &amp; KSM</option>
                <option value="Literasi & Adab">Literasi &amp; Adab</option>
                <option value="Kriya & Robotik">Kriya &amp; Robotik</option>
              </select>
              <input
                type="text"
                value={karyaForm.periode}
                onChange={(e) => setKaryaForm({ ...karyaForm, periode: e.target.value })}
                placeholder="Periode & Kelas..."
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <input
              type="text"
              value={karyaForm.sorotan}
              onChange={(e) => setKaryaForm({ ...karyaForm, sorotan: e.target.value })}
              placeholder="Sorotan / pencapaian..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={karyaForm.penyusun}
                onChange={(e) => setKaryaForm({ ...karyaForm, penyusun: e.target.value })}
                placeholder="Nama penyusun..."
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="text"
                value={karyaForm.pembimbing}
                onChange={(e) => setKaryaForm({ ...karyaForm, pembimbing: e.target.value })}
                placeholder="Guru pembimbing..."
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <textarea
              rows={2}
              value={karyaForm.deskripsi}
              onChange={(e) => setKaryaForm({ ...karyaForm, deskripsi: e.target.value })}
              placeholder="Ringkasan karya..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <textarea
              rows={2}
              value={karyaForm.detailLengkap}
              onChange={(e) => setKaryaForm({ ...karyaForm, detailLengkap: e.target.value })}
              placeholder="Detail lengkap karya..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
            >
              {editingKaryaId ? 'Simpan Perubahan Karya' : 'Tambahkan Karya Siswa'}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-3">
            <h3 className="text-base font-bold text-[#0F172A]">
              Daftar Karya Siswa ({karyaList.length})
            </h3>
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
                      onClick={() => {
                        setEditingKaryaId(k.id);
                        setKaryaForm({
                          kategori: k.kategori,
                          periode: k.periode,
                          judul: k.judul,
                          sorotan: k.sorotan,
                          deskripsi: k.deskripsi,
                          penyusun: k.penyusun,
                          pembimbing: k.pembimbing,
                          kataKunci: k.kataKunci,
                          iconKey: k.iconKey,
                          detailLengkap: k.detailLengkap,
                        });
                      }}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-sky-700 cursor-pointer"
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
        </div>
      )}

      {/* SECTION 8: PROGRAM MI (4 PILAR) */}
      {section === 'program' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {pilarProgramList.map((pilar) => (
            <div
              key={pilar.id}
              className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-800 text-xs font-bold">
                  Pilar {pilar.nomor}
                </span>
                <span className="text-xs text-slate-500">Target: {pilar.kategoriTarget}</span>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Judul Pilar Program
                </label>
                <input
                  type="text"
                  value={pilar.judul}
                  onChange={(e) => updateProgramPilar(pilar.id, { judul: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Highlights / Tagline Singkat
                </label>
                <input
                  type="text"
                  value={pilar.highlights}
                  onChange={(e) => updateProgramPilar(pilar.id, { highlights: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Deskripsi Program
                </label>
                <textarea
                  rows={2}
                  value={pilar.deskripsi}
                  onChange={(e) => updateProgramPilar(pilar.id, { deskripsi: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SECTION 9: GELOMBANG PPDB */}
      {section === 'ppdb' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3 text-xs text-sky-900">
            Seluruh perubahan jadwal, kuota, jalur, dan status Gelombang PPDB di bawah ini{' '}
            <strong>otomatis tersinkron</strong> ke Supabase (<span className="font-mono">ppdb_gelombang</span>)
            serta ke Google Spreadsheet (tab <span className="font-mono">Gelombang PPDB</span>) bila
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
                {/* Banner / Poster Gelombang PPDB */}
                <div className="relative aspect-[16/10] w-full bg-[#0D2A47] overflow-hidden border-b border-slate-100 group">
                  <img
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

                  {/* Status Dropdown di Kanan Atas */}
                  <div className="absolute top-3 right-3">
                    <select
                      value={g.status}
                      onChange={(e) =>
                        updatePpdbGelombang(g.id, {
                          status: e.target.value as 'Dibuka' | 'Akan Datang' | 'Ditutup',
                        })
                      }
                      className="px-2.5 py-1 rounded-lg border border-white/30 text-xs font-bold bg-[#0F2C4A]/90 text-white backdrop-blur-md shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-sky-400"
                    >
                      <option value="Dibuka" className="bg-slate-900 text-white">Dibuka</option>
                      <option value="Akan Datang" className="bg-slate-900 text-white">Akan Datang</option>
                      <option value="Ditutup" className="bg-slate-900 text-white">Ditutup</option>
                    </select>
                  </div>

                  {/* Info Gelombang & Kuota di Bawah Foto */}
                  <div className="absolute bottom-2.5 left-3 right-3 text-white">
                    <p className="text-xs font-bold truncate drop-shadow-sm">{g.nama}</p>
                    <p className="text-[11px] text-sky-200 font-medium tabular-nums">
                      Kuota: {g.kuota_total} Kursi · {formatTanggalId(g.tanggal_buka)} s.d. {formatTanggalId(g.tanggal_tutup)}
                    </p>
                  </div>
                </div>

                <div className="p-5 space-y-3.5 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    {/* Pengaturan Gambar Brosur / Poster */}
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-bold text-slate-700">
                          Gambar / Poster Gelombang
                        </label>
                        <span className="text-[10px] text-sky-700 font-semibold">Tampil di Web & PPDB</span>
                      </div>
                      <input
                        type="text"
                        value={g.gambar || ''}
                        onChange={(e) => updatePpdbGelombang(g.id, { gambar: e.target.value })}
                        placeholder="URL gambar atau poster gelombang..."
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono"
                      />
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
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
                                  updatePpdbGelombang(g.id, { gambar: url })
                                );
                              }
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            updatePpdbGelombang(g.id, {
                              gambar: '/src/assets/images/mi_ppdb_poster_1796119500473.jpg',
                            })
                          }
                          className="px-2 py-1 rounded bg-slate-200/80 hover:bg-slate-300 text-[10px] font-semibold text-slate-700 cursor-pointer"
                          title="Gunakan Poster PPDB Resmi"
                        >
                          Poster Resmi
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updatePpdbGelombang(g.id, {
                              gambar: '/src/assets/images/hero_madrasah_campus_1796029076128.jpg',
                            })
                          }
                          className="px-2 py-1 rounded bg-slate-200/80 hover:bg-slate-300 text-[10px] font-semibold text-slate-700 cursor-pointer"
                          title="Gunakan Foto Kampus Madrasah"
                        >
                          Kampus MI
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Nama Gelombang
                      </label>
                      <input
                        type="text"
                        value={g.nama}
                        onChange={(e) => updatePpdbGelombang(g.id, { nama: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Jalur Pilihan</label>
                      <input
                        type="text"
                        value={g.jalur}
                        onChange={(e) => updatePpdbGelombang(g.id, { jalur: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Tanggal Buka
                        </label>
                        <input
                          type="date"
                          value={g.tanggal_buka}
                          onChange={(e) => updatePpdbGelombang(g.id, { tanggal_buka: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Tanggal Tutup
                        </label>
                        <input
                          type="date"
                          value={g.tanggal_tutup}
                          onChange={(e) => updatePpdbGelombang(g.id, { tanggal_tutup: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Kuota Kursi Santri Baru
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={g.kuota_total}
                        onChange={(e) =>
                          updatePpdbGelombang(g.id, { kuota_total: Number(e.target.value) || 0 })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Keterangan &amp; Ketentuan Seleksi
                      </label>
                      <textarea
                        rows={2}
                        value={g.keterangan}
                        onChange={(e) => updatePpdbGelombang(g.id, { keterangan: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          </div>
        </div>
      )}

      {/* SECTION 10: DOKUMEN UNDUHAN */}
      {section === 'unduhan' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSubmitDokumen}
            className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-3 h-fit"
          >
            <h3 className="text-base font-bold text-[#0F172A]">Tambah Dokumen Unduhan Baru</h3>
            <input
              type="text"
              required
              value={dokForm.nama}
              onChange={(e) => setDokForm({ ...dokForm, nama: e.target.value })}
              placeholder="Nama dokumen resmi..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={dokForm.kategori}
                onChange={(e) =>
                  setDokForm({
                    ...dokForm,
                    kategori: e.target.value as DokumenUnduhanItem['kategori'],
                  })
                }
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="Kurikulum">Kurikulum</option>
                <option value="Tata Tertib">Tata Tertib</option>
                <option value="Formulir">Formulir</option>
                <option value="Brosur">Brosur</option>
                <option value="Kalender Akademik">Kalender Akademik</option>
              </select>
              <select
                value={dokForm.format}
                onChange={(e) =>
                  setDokForm({
                    ...dokForm,
                    format: e.target.value as DokumenUnduhanItem['format'],
                  })
                }
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="PDF">PDF</option>
                <option value="DOCX">DOCX</option>
                <option value="XLSX">XLSX</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={dokForm.ukuran}
                onChange={(e) => setDokForm({ ...dokForm, ukuran: e.target.value })}
                placeholder="Ukuran (mis: 2,1 MB)"
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="text"
                value={dokForm.tanggal}
                onChange={(e) => setDokForm({ ...dokForm, tanggal: e.target.value })}
                placeholder="Tanggal rilis"
                className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <textarea
              rows={2}
              value={dokForm.deskripsi}
              onChange={(e) => setDokForm({ ...dokForm, deskripsi: e.target.value })}
              placeholder="Deskripsi isi dokumen..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
            >
              Tambahkan Dokumen Unduhan
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-3">
            <h3 className="text-base font-bold text-[#0F172A]">
              Daftar Dokumen Publik ({dokumenList.length})
            </h3>
            <div className="divide-y divide-slate-100">
              {dokumenList.map((d) => (
                <div key={d.id} className="py-3 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-sky-700">
                      {d.kategori} · {d.format} ({d.ukuran}) · {d.downloads} unduhan
                    </p>
                    <p className="font-bold text-sm text-[#0F172A]">{d.nama}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{d.deskripsi}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => hapusDokumen(d.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 11: AKUN & PASSWORD */}
      {section === 'akun' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-6">
            {currentUser && (
              <form
                onSubmit={handleChangePassword}
                className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-3"
              >
                <h3 className="text-base font-bold text-[#0F172A]">
                  Ubah Password Akun Anda ({currentUser.username})
                </h3>
                <input
                  type="password"
                  required
                  value={oldPass}
                  onChange={(e) => setOldPass(e.target.value)}
                  placeholder="Password lama..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
                <input
                  type="password"
                  required
                  minLength={5}
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="Password baru (min 5 karakter)..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
                >
                  Perbarui Kata Sandi
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 space-y-3">
            <h3 className="text-base font-bold text-[#0F172A]">
              Daftar Akun Terdaftar ({accounts.length})
            </h3>
            <div className="divide-y divide-slate-100">
              {accounts.map((acc) => (
                <div key={acc.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-bold text-sm text-[#0F172A]">
                      {acc.nama}{' '}
                      <span className="text-xs font-mono-num font-normal text-slate-500">
                        (@{acc.username})
                      </span>
                    </p>
                    <p className="text-xs text-slate-600">
                      {acc.jabatan} · Role: {acc.role}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleStatusAkun(acc.id)}
                    disabled={acc.id === currentUser?.userId}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer disabled:opacity-50 ${
                      acc.aktif
                        ? 'bg-sky-50 text-sky-800 border-sky-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {acc.aktif ? 'Aktif' : 'Nonaktif'}
                  </button>
                </div>
              ))}
            </div>
          </div>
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
                    <option value="PPDB">PPDB</option>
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
                  <img
                    src={editingBerita.gambar_url}
                    alt={editingBerita.judul}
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
    </div>
  );
};
