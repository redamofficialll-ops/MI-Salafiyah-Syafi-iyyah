import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  FileCheck2,
  HelpCircle,
  Home,
  Menu,
  Phone,
  Printer,
  Search,
  Upload,
  UserCheck,
  ShieldCheck,
  Sparkles,
  CreditCard,
  Copy,
  Check,
} from 'lucide-react';
import { ImageWithFallback } from '../components/ui/ImageWithFallback';
import { getToneForPpdb, StatusBadge } from '../components/ui/StatusBadge';
import { useSimm } from '../context/SimmContext';
import { PpdbPendaftar } from '../types/simm';
import { formatTanggalId } from '../utils/helpers';

function hitungUsiaDariTanggalLahir(isoDate: string): string {
  if (!isoDate) return '';
  const birth = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return '';
  const now = new Date();
  let years = now.getFullYear() - birth.getFullYear();
  let months = now.getMonth() - birth.getMonth();
  if (now.getDate() < birth.getDate()) {
    months -= 1;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  if (years < 0) return '';
  return months > 0 ? `${years} Tahun ${months} Bulan` : `${years} Tahun`;
}

export const PpdbPortal: React.FC = () => {
  const {
    sekolahInfo,
    ppdbGelombang,
    ppdbPendaftar,
    daftarPpdbOnline,
    setActiveRole,
    setMenuDrawerOpen,
  } = useSimm();

  const [activeTab, setActiveTab] = useState<'daftar' | 'cek' | 'gelombang' | 'panduan'>('daftar');
  const [copiedReg, setCopiedReg] = useState(false);

  const openedWaves = ppdbGelombang.filter((g) => g.status === 'Dibuka');
  const primaryWave = openedWaves[0] ?? ppdbGelombang[0];

  // Form SPMB state
  const [gelombangId, setGelombangId] = useState<string>(primaryWave?.id ?? 'gel-1');

  useEffect(() => {
    if (ppdbGelombang.length === 0) return;
    if (!ppdbGelombang.some((g) => g.id === gelombangId)) {
      setGelombangId(primaryWave?.id ?? ppdbGelombang[0].id);
    }
  }, [ppdbGelombang, gelombangId, primaryWave]);

  const [namaLengkap, setNamaLengkap] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState<'L' | 'P'>('L');
  const [tempatLahir, setTempatLahir] = useState('');
  const [tanggalLahir, setTanggalLahir] = useState('2020-04-10');
  const [usia, setUsia] = useState(() => hitungUsiaDariTanggalLahir('2020-04-10'));
  const [asalTkRa, setAsalTkRa] = useState('');
  const [namaAyah, setNamaAyah] = useState('');
  const [namaIbu, setNamaIbu] = useState('');
  const [noHpOrtu, setNoHpOrtu] = useState('');
  const [alamat, setAlamat] = useState('');
  const [jalurPilihan, setJalurPilihan] = useState('Tahfidz & Prestasi');
  const [berkasAkta, setBerkasAkta] = useState('');
  const [berkasKk, setBerkasKk] = useState('');
  const [berkasKtpOrtu, setBerkasKtpOrtu] = useState('');
  const [berkasIjazah, setBerkasIjazah] = useState('');
  const [berkasFoto, setBerkasFoto] = useState('');
  const [berkasBuktiBayar, setBerkasBuktiBayar] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedReg, setSubmittedReg] = useState<PpdbPendaftar | null>(null);

  // Cek Status SPMB
  const [searchQuery, setSearchQuery] = useState('SPMB-2027-0041');
  const [hasSearched, setHasSearched] = useState(true);
  const [remoteLookup, setRemoteLookup] = useState<Partial<PpdbPendaftar> | null>(null);

  const handleSubmitPpdb = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !namaLengkap.trim() ||
      !asalTkRa.trim() ||
      !tempatLahir.trim() ||
      !tanggalLahir.trim() ||
      !usia.trim() ||
      !alamat.trim() ||
      !namaAyah.trim() ||
      !namaIbu.trim() ||
      !noHpOrtu.trim()
    ) {
      setFormError(
        'Mohon lengkapi seluruh data calon siswa dan orang tua (Nama Lengkap, Asal Sekolah, Tempat & Tanggal Lahir, Usia, Alamat Tinggal, Nama Ayah Kandung, Nama Ibu Kandung, dan Nomor WhatsApp Orang Tua).'
      );
      window.scrollTo({ top: 300, behavior: 'smooth' });
      return;
    }
    if (
      !berkasAkta ||
      !berkasKk ||
      !berkasKtpOrtu ||
      !berkasFoto ||
      !berkasBuktiBayar
    ) {
      setFormError(
        'Mohon unggah seluruh berkas wajib: Fotokopi Akta Kelahiran, Kartu Keluarga (KK), KTP Orangtua (Ayah & Ibu), Pas Foto 3x4 cm, dan Bukti Pembayaran biaya pendaftaran (Rp150.000,00).'
      );
      window.scrollTo({ top: 300, behavior: 'smooth' });
      return;
    }

    setFormError(null);
    const created = daftarPpdbOnline({
      gelombang_id: gelombangId,
      nama_lengkap: namaLengkap.trim(),
      nik: '-',
      jenis_kelamin: jenisKelamin,
      tempat_lahir: tempatLahir.trim(),
      tanggal_lahir: tanggalLahir,
      usia: usia.trim(),
      asal_tk_ra: asalTkRa.trim(),
      nama_ayah: namaAyah.trim(),
      nama_ibu: namaIbu.trim(),
      no_hp_ortu: noHpOrtu.trim(),
      alamat: alamat.trim(),
      berkas_akta: berkasAkta,
      berkas_kk: berkasKk,
      berkas_ktp_ortu: berkasKtpOrtu,
      berkas_ijazah: berkasIjazah || undefined,
      berkas_foto: berkasFoto,
      berkas_bukti_bayar: berkasBuktiBayar,
      jalur_pilihan: jalurPilihan,
    });
    setSubmittedReg(created);
    setSearchQuery(created.no_registrasi);
    setNamaLengkap('');
    setTempatLahir('');
    setAsalTkRa('');
    setNamaAyah('');
    setNamaIbu('');
    setNoHpOrtu('');
    setAlamat('');
    setBerkasAkta('');
    setBerkasKk('');
    setBerkasKtpOrtu('');
    setBerkasIjazah('');
    setBerkasFoto('');
    setBerkasBuktiBayar('');
    window.scrollTo({ top: 100, behavior: 'smooth' });
  };

  const trimmedQuery = searchQuery.trim();
  const digitsQuery = trimmedQuery.replace(/[^0-9]/g, '');
  const localHasilCek = ppdbPendaftar.find(
    (p) =>
      p.no_registrasi.toLowerCase() === trimmedQuery.toLowerCase() ||
      (p.nik && p.nik !== '-' && p.nik.trim() === trimmedQuery) ||
      p.no_hp_ortu.trim() === trimmedQuery ||
      (digitsQuery.length >= 8 && p.no_hp_ortu.replace(/[^0-9]/g, '') === digitsQuery)
  );
  const hasilCek = localHasilCek ?? (remoteLookup as PpdbPendaftar | null);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#F8FAFC] text-[#0F172A] flex flex-col pb-24 lg:pb-0 font-sans">
      {/* Header Khusus Portal SPMB Online */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 lg:sticky lg:top-0 z-30 shadow-xs w-full pt-safe">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMenuDrawerOpen(true)}
              className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-[#0F172A] transition-colors cursor-pointer flex items-center justify-center shadow-2xs shrink-0"
              aria-label="Buka Semua Menu"
              title="Buka Seluruh Menu SIMM"
            >
              <Menu className="w-5 h-5 text-sky-600" />
            </button>
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-sky-50 to-blue-50 border border-slate-200 p-1.5 flex items-center justify-center shrink-0 shadow-2xs">
              <ImageWithFallback
                src={sekolahInfo.logo_url || '/assets/aistudio/Dokumen_dari_Gilang_langgi07__ce34cc8e'}
                alt={`Logo ${sekolahInfo.nama_madrasah}`}
                compact
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm sm:text-lg text-[#0F172A] tracking-tight truncate">
                  {sekolahInfo.nama_madrasah}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 shrink-0 text-[11px] font-bold uppercase tracking-wider bg-sky-50 text-sky-700 px-2.5 py-0.5 rounded-full border border-sky-200/60 shadow-2xs">
                  <Sparkles className="w-3 h-3 text-sky-500" />
                  SPMB 2027/2028
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 truncate font-medium">
                Seleksi Penerimaan Murid Baru Terpadu &amp; Berprestasi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveRole('publik')}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-bold transition-all shadow-2xs cursor-pointer whitespace-nowrap active:scale-95"
            >
              <ArrowLeft className="w-4 h-4 shrink-0 text-sky-600" />
              <span className="hidden sm:inline">Kembali ke Beranda</span>
              <span className="sm:hidden">Beranda</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Banner Khusus Portal SPMB dengan Sentuhan Elegan */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0D2A47] text-white py-10 sm:py-14 border-b border-slate-800 shadow-lg">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
        <div className="relative max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/20 text-sky-300 text-xs font-bold mb-4 border border-sky-400/30 backdrop-blur-md shadow-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400 animate-ping" />
                <span>
                  {openedWaves.length > 0 && primaryWave
                    ? `${primaryWave.nama} Dibuka · Kuota Terbatas`
                    : primaryWave
                      ? `${primaryWave.nama} (${primaryWave.status})`
                      : 'Pendaftaran Murid Baru Resmi Dibuka'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white mb-3 leading-tight">
                Wujudkan Masa Depan Gemilang Bersama Kami
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-medium">
                Daftarkan putra-putri tercinta di {sekolahInfo.nama_madrasah}. Sistem seleksi transparan, pendampingan tahfidz Al-Qur&apos;an, dan pembentukan akhlak mulia sejak dini.
              </p>
            </div>

            {/* Quick KPI & Wave Stats Box */}
            <div className="grid grid-cols-2 gap-3.5 bg-slate-900/80 backdrop-blur-xl p-5 rounded-2xl border border-slate-700/80 shadow-2xl shrink-0">
              <div className="border-r border-slate-700/80 pr-4">
                <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-1 font-semibold">
                  <UserCheck className="w-4 h-4 text-sky-400" />
                  <span>Total Pendaftar</span>
                </div>
                <p className="text-3xl font-black text-white tabular-nums tracking-tight">
                  {ppdbPendaftar.length} <span className="text-xs font-semibold text-slate-400">Anak</span>
                </p>
              </div>
              <div className="pl-2">
                <div className="flex items-center gap-1.5 text-slate-400 text-xs mb-1 font-semibold">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Sisa Kuota {primaryWave?.kode || 'G1'}</span>
                </div>
                <p className="text-3xl font-black text-emerald-400 tabular-nums tracking-tight">
                  {primaryWave ? Math.max(0, primaryWave.kuota_total - ppdbPendaftar.filter(p => p.gelombang_id === primaryWave.id).length) : 28} <span className="text-xs font-semibold text-slate-300">Kursi</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Navigasi Tab Internal SPMB (Desktop) */}
      <div className="hidden lg:block bg-white border-b border-slate-200 sticky top-[69px] z-20 shadow-xs w-full">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 flex items-center gap-3 overflow-x-auto scrollbar-none scroll-smooth py-2.5">
          {[
            { id: 'daftar' as const, label: 'Formulir Pendaftaran', icon: FileCheck2 },
            { id: 'cek' as const, label: 'Cek Status & Cetak Bukti', icon: Search },
            { id: 'gelombang' as const, label: 'Gelombang & Sisa Kuota', icon: Calendar },
            { id: 'panduan' as const, label: 'Alur & Kontak Panitia', icon: HelpCircle },
          ].map((tab) => {
            const IconComp = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer shadow-2xs ${
                  isSelected
                    ? 'bg-[#0F172A] text-white shadow-md scale-[1.02]'
                    : 'text-slate-600 hover:text-[#0F172A] hover:bg-slate-100/80 bg-slate-50/50'
                }`}
              >
                <IconComp className={`w-4 h-4 ${isSelected ? 'text-sky-400' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Konten Utama Berdasarkan Tab */}
      <main className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 sm:py-10 flex-1 w-full">
        <div key={activeTab} className="spmb-tab-animate">
        {/* TAB 1: FORMULIR PENDAFTARAN */}
        {activeTab === 'daftar' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xl overflow-hidden p-6 sm:p-10 space-y-8">
            <div className="border-b border-slate-100 pb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-sky-50 text-sky-700 text-xs font-bold mb-2 border border-sky-200">
                Langkah 1 dari 3 · Pendaftaran Peserta Didik Baru
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
                Formulir Pendaftaran Calon Siswa Baru
              </h2>
              <p className="text-sm sm:text-base text-slate-500 mt-1.5">
                Silakan isi data calon siswa secara teliti dan benar sesuai dokumen asli (Akta Kelahiran &amp; Kartu Keluarga).
              </p>
            </div>

            {submittedReg && (
              <div className="p-6 rounded-2xl bg-gradient-to-r from-sky-50 via-blue-50 to-indigo-50 border-2 border-sky-300 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6 animate-in fade-in duration-300">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-sky-600 text-white flex items-center justify-center shrink-0 shadow-md">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-sky-950">
                      Pendaftaran Online Berhasil Disimpan!
                    </h3>
                    <p className="text-sm text-sky-900 mt-1">
                      Calon Siswa: <strong className="font-extrabold">{submittedReg.nama_lengkap}</strong>. Nomor Registrasi Resmi Anda:
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-xl sm:text-2xl font-black font-mono text-sky-950 bg-white px-4 py-1.5 rounded-xl border border-sky-300 shadow-inner">
                        {submittedReg.no_registrasi}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(submittedReg.no_registrasi);
                          setCopiedReg(true);
                          setTimeout(() => setCopiedReg(false), 2000);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-sm cursor-pointer transition-colors"
                      >
                        {copiedReg ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        <span>{copiedReg ? 'Tersalin!' : 'Salin No'}</span>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveTab('cek')}
                    className="px-5 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs sm:text-sm font-bold shadow-md cursor-pointer text-center"
                  >
                    Cek Status &amp; Cetak Bukti
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmittedReg(null)}
                    className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs sm:text-sm font-bold cursor-pointer text-center"
                  >
                    Daftar Lagi
                  </button>
                </div>
              </div>
            )}

            {formError && (
              <div className="p-4 rounded-xl bg-rose-50 border-2 border-rose-300 text-sm text-rose-900 font-semibold shadow-xs flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitPpdb} className="space-y-8">
              {/* Bagian Gelombang & Jalur */}
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-sky-600" />
                  <span>Pilihan Gelombang &amp; Jalur Masuk</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Gelombang SPMB *
                    </label>
                    <select
                      value={gelombangId}
                      onChange={(e) => setGelombangId(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-2xs"
                    >
                      {ppdbGelombang.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.nama} — Status: {g.status} (Kuota: {g.kuota_total} Kursi)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Jalur Pendaftaran *
                    </label>
                    <select
                      value={jalurPilihan}
                      onChange={(e) => setJalurPilihan(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-2xs"
                    >
                      <option value="Tahfidz & Prestasi">Jalur Tahfidz &amp; Prestasi (Unggulan)</option>
                      <option value="Reguler">Jalur Reguler Umum</option>
                      <option value="Afirmasi / KIP">Jalur Afirmasi / Beasiswa / KIP</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Data Calon Siswa */}
              <div className="space-y-4">
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-sky-600" />
                  <span>Data Calon Peserta Didik</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Nama Lengkap Anak (Sesuai Akta) *
                    </label>
                    <input
                      type="text"
                      required
                      value={namaLengkap}
                      onChange={(e) => setNamaLengkap(e.target.value)}
                      placeholder="Contoh: Muhammad Fatih Al-Farisi"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-2xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Jenis Kelamin *
                    </label>
                    <select
                      value={jenisKelamin}
                      onChange={(e) => setJenisKelamin(e.target.value as 'L' | 'P')}
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-2xs"
                    >
                      <option value="L">Laki-laki (L)</option>
                      <option value="P">Perempuan (P)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Asal Sekolah (TK / RA / PAUD) *
                    </label>
                    <input
                      type="text"
                      required
                      value={asalTkRa}
                      onChange={(e) => setAsalTkRa(e.target.value)}
                      placeholder="Contoh: RA Al-Huda Sleman"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-2xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Tempat Lahir *
                    </label>
                    <input
                      type="text"
                      required
                      value={tempatLahir}
                      onChange={(e) => setTempatLahir(e.target.value)}
                      placeholder="Contoh: Yogyakarta"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-2xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Tanggal Lahir *
                    </label>
                    <input
                      type="date"
                      required
                      value={tanggalLahir}
                      onChange={(e) => {
                        const val = e.target.value;
                        setTanggalLahir(val);
                        const autoUsia = hitungUsiaDariTanggalLahir(val);
                        if (autoUsia) setUsia(autoUsia);
                      }}
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-2xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Usia Anak (Otomatis / Edit) *
                    </label>
                    <input
                      type="text"
                      required
                      value={usia}
                      onChange={(e) => setUsia(e.target.value)}
                      placeholder="Contoh: 6 Tahun 8 Bulan"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-2xs"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Alamat Lengkap Tinggal (Dusun, RT/RW, Desa, Kec., Kab.) *
                    </label>
                    <input
                      type="text"
                      required
                      value={alamat}
                      onChange={(e) => setAlamat(e.target.value)}
                      placeholder="Contoh: Jl. Magelang KM 7, Sendangadi, Mlati, Sleman"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-2xs"
                    />
                  </div>
                </div>
              </div>

              {/* Data Orang Tua / Wali */}
              <div className="space-y-4 pt-2">
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <Home className="w-4 h-4 text-sky-600" />
                  <span>Data Orang Tua / Wali Murid</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Nama Ayah Kandung *
                    </label>
                    <input
                      type="text"
                      required
                      value={namaAyah}
                      onChange={(e) => setNamaAyah(e.target.value)}
                      placeholder="Nama lengkap ayah"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-2xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Nama Ibu Kandung *
                    </label>
                    <input
                      type="text"
                      required
                      value={namaIbu}
                      onChange={(e) => setNamaIbu(e.target.value)}
                      placeholder="Nama lengkap ibu"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-2xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Nomor WhatsApp Orang Tua (Aktif) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={noHpOrtu}
                      onChange={(e) => setNoHpOrtu(e.target.value)}
                      placeholder="Contoh: 081234567890"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-2xs"
                    />
                  </div>
                </div>
              </div>

              {/* Unggah Berkas Persyaratan (6 Berkas) */}
              <div className="pt-6 border-t border-slate-200 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-amber-50/70 border border-amber-200">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-amber-950">Unggah Berkas &amp; Bukti Pendaftaran</h4>
                      <p className="text-xs text-amber-900 mt-0.5">
                        Biaya pendaftaran sebesar <strong className="font-bold">Rp150.000,00</strong> ditransfer ke Rekening BSI 7123456789 a.n. {sekolahInfo.nama_madrasah}.
                      </p>
                    </div>
                  </div>
                  <span className="px-3.5 py-1.5 rounded-xl bg-amber-200/80 text-amber-900 text-xs font-black tracking-wide uppercase shrink-0">
                    6 Berkas Wajib
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    {
                      key: 'akta',
                      label: 'Fotokopi Akta Kelahiran *',
                      hint: 'Scan / foto jelas akta kelahiran anak',
                      accept: '.pdf,.jpg,.jpeg,.png',
                      value: berkasAkta,
                      required: true,
                      onSelect: (name: string) => setBerkasAkta(name),
                    },
                    {
                      key: 'kk',
                      label: 'Fotokopi Kartu Keluarga (KK) *',
                      hint: 'Scan / foto Kartu Keluarga terbaru',
                      accept: '.pdf,.jpg,.jpeg,.png',
                      value: berkasKk,
                      required: true,
                      onSelect: (name: string) => setBerkasKk(name),
                    },
                    {
                      key: 'ktp_ortu',
                      label: 'Fotokopi KTP Orangtua (Ayah & Ibu) *',
                      hint: 'Gabungan KTP Ayah & Ibu (PDF/JPG)',
                      accept: '.pdf,.jpg,.jpeg,.png',
                      value: berkasKtpOrtu,
                      required: true,
                      onSelect: (name: string) => setBerkasKtpOrtu(name),
                    },
                    {
                      key: 'ijazah',
                      label: 'Fotokopi Ijazah / Surat Keterangan',
                      hint: 'Opsional (unggah jika sudah ada)',
                      accept: '.pdf,.jpg,.jpeg,.png',
                      value: berkasIjazah,
                      required: false,
                      onSelect: (name: string) => setBerkasIjazah(name),
                    },
                    {
                      key: 'foto',
                      label: 'Pas Foto ukuran 3x4 cm *',
                      hint: 'Foto formal latar belakang merah/biru',
                      accept: '.jpg,.jpeg,.png,.pdf',
                      value: berkasFoto,
                      required: true,
                      onSelect: (name: string) => setBerkasFoto(name),
                    },
                    {
                      key: 'bukti_bayar',
                      label: 'Bukti Pembayaran (Rp150.000,00) *',
                      hint: 'Struk transfer / kuitansi resmi',
                      accept: '.pdf,.jpg,.jpeg,.png',
                      value: berkasBuktiBayar,
                      required: true,
                      onSelect: (name: string) => setBerkasBuktiBayar(name),
                    },
                  ].map((doc) => (
                    <label
                      key={doc.key}
                      className={`flex flex-col justify-between gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                        doc.value
                          ? 'border-emerald-400 bg-emerald-50/60 shadow-xs'
                          : 'border-slate-200 bg-slate-50/80 hover:border-sky-400 hover:bg-sky-50/30'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="block text-xs font-bold text-slate-800 leading-snug">
                            {doc.label}
                          </span>
                          <span className="block text-[11px] text-slate-500 mt-0.5">
                            {doc.hint}
                          </span>
                        </div>
                        <span
                          className={`shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            doc.value
                              ? 'bg-emerald-200 text-emerald-900'
                              : doc.required
                              ? 'bg-sky-200 text-sky-900'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {doc.value ? 'Terpilih' : doc.required ? 'Wajib' : 'Opsional'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-slate-200/60 text-xs font-semibold text-slate-700 min-w-0">
                        <Upload
                          className={`w-4 h-4 shrink-0 ${
                            doc.value ? 'text-emerald-700' : 'text-sky-600'
                          }`}
                        />
                        <span className="truncate">
                          {doc.value || 'Pilih file untuk diunggah...'}
                        </span>
                      </div>

                      <input
                        type="file"
                        accept={doc.accept}
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            doc.onSelect(file.name);
                          }
                        }}
                      />
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-[#0EA5E9] hover:bg-sky-600 text-white font-extrabold text-base transition-all cursor-pointer shadow-lg shadow-sky-500/25 active:scale-95"
                >
                  <FileCheck2 className="w-5 h-5" />
                  <span>Kirim Formulir Pendaftaran SPMB</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 2: CEK STATUS SELEKSI & BUKTI */}
        {activeTab === 'cek' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xl p-6 sm:p-10 space-y-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-sky-50 text-sky-700 text-xs font-bold mb-2 border border-sky-200">
                Langkah 2 · Transparansi Hasil Seleksi
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
                Cek Status Seleksi &amp; Cetak Bukti Registrasi
              </h2>
              <p className="text-sm sm:text-base text-slate-500 mt-1.5">
                Masukkan Nomor Registrasi SPMB (contoh: <code className="font-mono text-sky-700 font-bold">SPMB-2027-0041</code>) atau Nomor WhatsApp Orang Tua yang terdaftar.
              </p>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setHasSearched(true);
                try {
                  const res = await fetch('/api/public/spmb-lookup', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ query: searchQuery.trim() }),
                  });
                  if (res.ok) {
                    const data = (await res.json()) as { item?: Partial<PpdbPendaftar> | null };
                    setRemoteLookup(data.item ?? null);
                  }
                } catch {
                  // Abaikan
                }
              }}
              className="flex flex-col sm:flex-row gap-3.5"
            >
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setRemoteLookup(null);
                  }}
                  placeholder="Ketik Nomor Registrasi atau No. WhatsApp..."
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-slate-300 bg-white text-base font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-2xs"
                />
              </div>
              <button
                type="submit"
                className="px-8 py-3.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white font-extrabold text-base cursor-pointer shadow-md transition-all active:scale-95"
              >
                Cari Status
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
              <span>Contoh No. Registrasi pendaftar:</span>
              {ppdbPendaftar.slice(0, 4).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSearchQuery(p.no_registrasi);
                    setRemoteLookup(null);
                    setHasSearched(true);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-100 text-slate-700 hover:text-sky-800 font-mono font-bold cursor-pointer transition-colors border border-slate-200"
                >
                  {p.no_registrasi}
                </button>
              ))}
            </div>

            {hasSearched && hasilCek ? (
              <div className="rounded-2xl border-2 border-slate-200 bg-gradient-to-br from-slate-50 to-white p-6 sm:p-8 space-y-6 shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
                  <div>
                    <span className="inline-block text-xs font-black font-mono text-sky-700 bg-sky-100 px-3 py-1 rounded-full mb-2">
                      No. Reg: {hasilCek.no_registrasi}
                    </span>
                    <h3 className="text-2xl font-black text-[#0F172A] tracking-tight">
                      {hasilCek.nama_lengkap}
                    </h3>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge
                      label={hasilCek.status_seleksi}
                      tone={getToneForPpdb(hasilCek.status_seleksi)}
                    />
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer shadow-2xs transition-colors"
                    >
                      <Printer className="w-4 h-4 text-slate-600" />
                      <span>Cetak Bukti</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
                  <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Asal Sekolah</p>
                    <p className="font-bold text-[#0F172A] text-base mt-1">{hasilCek.asal_tk_ra}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Usia &amp; Kelamin</p>
                    <p className="font-bold text-[#0F172A] text-base mt-1">
                      {hasilCek.usia || '-'} ·{' '}
                      {hasilCek.jenis_kelamin === 'P' ? 'Perempuan' : 'Laki-laki'}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Jalur Pilihan</p>
                    <p className="font-bold text-[#0F172A] text-base mt-1">{hasilCek.jalur_pilihan}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Nama Orang Tua</p>
                    <p className="font-bold text-[#0F172A] text-base mt-1">
                      {hasilCek.nama_ayah
                        ? `${hasilCek.nama_ayah} & ${hasilCek.nama_ibu}`
                        : 'Terdata di Panitia'}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">No. WhatsApp</p>
                    <p className="font-bold text-[#0F172A] text-base font-mono mt-1">
                      {hasilCek.no_hp_ortu || 'Terdaftar'}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tanggal Mendaftar</p>
                    <p className="font-bold text-[#0F172A] text-base tabular-nums mt-1">
                      {formatTanggalId(hasilCek.tanggal_daftar)}
                    </p>
                  </div>
                </div>

                {hasilCek.catatan_verifikator && (
                  <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 text-sm">
                    <p className="font-bold text-sky-950">Catatan Panitia SPMB:</p>
                    <p className="text-sky-900 mt-1">{hasilCek.catatan_verifikator}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-2xl border-2 border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 font-medium">
                Data pendaftaran tidak ditemukan. Pastikan Nomor Registrasi atau Nomor WhatsApp yang diketik sudah sesuai.
              </div>
            )}
          </div>
        )}

        {/* TAB 3: GELOMBANG & KUOTA */}
        {activeTab === 'gelombang' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xl p-6 sm:p-10">
              <div className="mb-8">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-sky-50 text-sky-700 text-xs font-bold mb-2 border border-sky-200">
                  Ketersediaan Kuota Kelas 1
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
                  Informasi Gelombang Pendaftaran &amp; Sisa Kuota
                </h2>
                <p className="text-sm sm:text-base text-slate-500 mt-1.5">
                  Pantau kuota kursi secara real-time. Pendaftaran akan ditutup otomatis apabila kuota pada gelombang berjalan telah terpenuhi.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                      className={`rounded-2xl border-2 overflow-hidden flex flex-col justify-between shadow-md transition-all ${
                        isOpen
                          ? 'bg-white border-sky-400 ring-4 ring-sky-100'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div>
                        {/* Poster Banner */}
                        <div className="relative aspect-[16/9] w-full bg-[#0D2A47] overflow-hidden">
                          <ImageWithFallback
                            src={fallbackImg}
                            alt={gel.nama}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                          <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                            <span className="px-3 py-1 rounded-xl bg-sky-600 text-white text-xs font-black shadow-md">
                              {gel.kode}
                            </span>
                            <span className="px-3 py-1 rounded-xl bg-black/60 backdrop-blur-md text-amber-300 text-xs font-bold border border-white/20">
                              {gel.jalur}
                            </span>
                          </div>
                          <div className="absolute top-3.5 right-3.5">
                            <StatusBadge
                              label={gel.status}
                              tone={isOpen ? 'sky' : gel.status === 'Akan Datang' ? 'amber' : 'slate'}
                            />
                          </div>
                          <div className="absolute bottom-3 left-4 right-4 text-white">
                            <h3 className="text-base font-black truncate drop-shadow-sm">{gel.nama}</h3>
                          </div>
                        </div>

                        <div className="p-6">
                          <p className="text-xs text-slate-500 mb-3 flex items-center gap-2 font-bold">
                            <Calendar className="w-4 h-4 text-sky-600" />
                            <span>
                              {formatTanggalId(gel.tanggal_buka)} s.d. {formatTanggalId(gel.tanggal_tutup)}
                            </span>
                          </p>
                          <p className="text-sm text-slate-600 mb-5 line-clamp-3 leading-relaxed">{gel.keterangan}</p>
                        </div>
                      </div>

                      <div className="p-6 pt-0">
                        <div className="pt-4 border-t border-slate-100">
                          <div className="flex items-center justify-between text-sm mb-2.5">
                            <span className="text-slate-600 font-bold">Sisa Kuota Kursi</span>
                            <span className="font-black text-[#0F172A] tabular-nums text-lg">
                              {sisa} <span className="text-xs text-slate-400 font-normal">/ {gel.kuota_total}</span>
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden p-0.5 border border-slate-200">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                isOpen ? 'bg-gradient-to-r from-sky-500 to-blue-600' : 'bg-slate-400'
                              }`}
                              style={{
                                width: `${
                                  gel.kuota_total > 0
                                    ? Math.min(100, (terpakai / gel.kuota_total) * 100)
                                    : 0
                                }%`,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: ALUR & KONTAK PANITIA */}
        {activeTab === 'panduan' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/85 shadow-xl p-6 sm:p-10">
              <div className="mb-8">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-sky-50 text-sky-700 text-xs font-bold mb-2 border border-sky-200">
                  Panduan Lengkap
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
                  Alur &amp; Tahapan Seleksi SPMB Online
                </h2>
              </div>

              <ol className="space-y-8">
                {[
                  {
                    step: '01',
                    title: 'Pendaftaran & Unggah Berkas Online',
                    desc: 'Orang tua mengisi formulir lengkap serta mengunggah Fotokopi Akta Kelahiran, KK, KTP Orangtua (Ayah & Ibu), Ijazah/Surat Keterangan (jika ada), Pas Foto 3x4 cm, dan Bukti Pembayaran biaya pendaftaran (Rp150.000,00).',
                  },
                  {
                    step: '02',
                    title: 'Verifikasi Berkas Administrasi',
                    desc: 'Tim Tata Usaha & Verifikator memeriksa keabsahan dokumen dalam 1x24 jam kerja.',
                  },
                  {
                    step: '03',
                    title: 'Observasi Kesiapan Belajar & Tahfidz',
                    desc: 'Calon siswa mengikuti observasi motorik, pengenalan huruf hijaiyah, dan hafalan surat pendek secara ramah anak.',
                  },
                  {
                    step: '04',
                    title: 'Pengumuman & Daftar Ulang',
                    desc: 'Hasil seleksi diumumkan melalui menu Cek Status dan calon siswa diterima langsung masuk ke rombel Kelas 1.',
                  },
                ].map((s) => (
                  <li key={s.step} className="flex items-start gap-5">
                    <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white font-black flex items-center justify-center shrink-0 shadow-md text-base">
                      {s.step}
                    </span>
                    <div>
                      <h3 className="font-extrabold text-lg text-[#0F172A]">{s.title}</h3>
                      <p className="text-sm sm:text-base text-slate-600 mt-1 leading-relaxed">{s.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200/85 shadow-xl p-6 sm:p-8 space-y-6">
                <h3 className="text-lg font-black text-[#0F172A] pb-4 border-b border-slate-100 flex items-center gap-2">
                  <Phone className="w-5 h-5 text-sky-600" />
                  <span>Layanan Bantuan Panitia</span>
                </h3>

                <div className="space-y-5 text-sm">
                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-extrabold text-slate-800">Telepon &amp; WhatsApp</p>
                      <p className="text-slate-600 mt-0.5 font-semibold">{sekolahInfo.telepon}</p>
                      <p className="text-slate-500 text-xs mt-0.5">{sekolahInfo.email}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-extrabold text-slate-800">Jam Layanan Konsultasi</p>
                      <p className="text-slate-600 mt-0.5 font-medium">Senin – Sabtu: 08.00 – 14.00 WIB</p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <p className="font-extrabold text-slate-800 mb-1">Sekretariat Utama SPMB</p>
                    <p className="text-xs text-slate-600 leading-relaxed font-medium">{sekolahInfo.alamat}</p>
                  </div>
                </div>

                <a
                  href={`https://wa.me/62${(sekolahInfo.telepon || '').replace(/^0/, '').replace(/\D/g, '')}?text=Assalamu%27alaikum%20Panitia%20SPMB%20${encodeURIComponent(sekolahInfo.nama_madrasah || 'Madrasah')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
                >
                  <Phone className="w-4 h-4" />
                  <span>Chat Langsung Panitia via WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        )}
        </div>
      </main>

      {/* Footer Khusus SPMB */}
      <footer className="hidden lg:block bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500 font-semibold">
        <p>© {new Date().getFullYear()} {sekolahInfo.nama_madrasah} · Panitia Seleksi Penerimaan Murid Baru (SPMB)</p>
      </footer>

      {/* Navigasi Bawah Thumb-Zone Khusus Mobile (< lg) */}
      <nav
        aria-label="Navigasi Portal SPMB Mobile"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200 pb-safe shadow-[0_-4px_25px_rgba(15,23,42,0.08)]"
      >
        <div className="grid grid-cols-5 h-[64px] items-center px-1">
          {[
            { id: 'daftar' as const, label: 'Daftar', icon: FileCheck2 },
            { id: 'cek' as const, label: 'Cek Status', icon: Search },
            { id: 'gelombang' as const, label: 'Gelombang', icon: Calendar },
            { id: 'panduan' as const, label: 'Panduan', icon: HelpCircle },
          ].map((tab) => {
            const IconComp = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 active:scale-95 cursor-pointer ${
                  active ? 'text-[#0F172A]' : 'text-slate-500'
                }`}
              >
                <div className={`p-1.5 rounded-xl transition-colors ${active ? 'bg-sky-100 text-sky-700 shadow-2xs' : ''}`}>
                  <IconComp className="w-5 h-5" />
                </div>
                <span className={`text-[10px] ${active ? 'font-black' : 'font-medium'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setActiveRole('publik')}
            className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-slate-500 active:scale-95 cursor-pointer"
          >
            <div className="p-1.5 rounded-xl">
              <Home className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-medium">Beranda</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
