import React, { useState } from 'react';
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
} from 'lucide-react';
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

  // Form PPDB state
  const [gelombangId, setGelombangId] = useState<string>(ppdbGelombang[0]?.id ?? 'gel-1');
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

  // Cek Status PPDB
  const [searchQuery, setSearchQuery] = useState('PPDB-2027-0041');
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
    <div className="min-h-screen w-full overflow-x-clip bg-[#F8FAFC] text-[#0F172A] flex flex-col pb-20 lg:pb-0">
      {/* Header Khusus Portal PPDB Online */}
      <header className="bg-white border-b border-[#E2E8F0] lg:sticky lg:top-0 z-30 shadow-xs w-full pt-safe">
        <div className="max-w-[1200px] mx-auto px-3 sm:px-6 py-3.5 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMenuDrawerOpen(true)}
              className="p-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-[#0F172A] transition-colors cursor-pointer flex items-center justify-center shadow-xs shrink-0"
              aria-label="Buka Semua Menu"
              title="Buka Seluruh Menu SIMM"
            >
              <Menu className="w-5 h-5 text-sky-600" />
            </button>
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white border border-slate-200 p-1 flex items-center justify-center shrink-0 shadow-2xs">
              <img
                src={sekolahInfo.logo_url || '/assets/aistudio/Dokumen_dari_Gilang_langgi07__ce34cc8e'}
                alt={`Logo ${sekolahInfo.nama_madrasah}`}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm sm:text-lg text-[#0F172A] leading-tight truncate">
                  {sekolahInfo.nama_madrasah}
                </span>
                <span className="hidden sm:inline-block shrink-0 text-[11px] font-bold uppercase tracking-wider bg-sky-100 text-sky-800 px-2 py-0.5 rounded">
                  PPDB Online 2027/2028
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 truncate">
                Penerimaan Peserta Didik Baru Terpadu
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveRole('publik')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Ke Website Profil</span>
              <span className="sm:hidden">Profil</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Banner Khusus Portal PPDB */}
      <section className="bg-gradient-to-br from-[#0F172A] to-slate-800 text-white py-8 sm:py-10 border-b border-slate-800">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 text-xs font-semibold mb-3 border border-sky-500/30">
                <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
                <span>Pendaftaran Gelombang 1 Resmi Dibuka</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white mb-2">
                Portal Penerimaan Peserta Didik Baru (PPDB)
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Tahun Ajaran 2027/2028 · Bergabunglah bersama keluarga besar {sekolahInfo.nama_madrasah}.
                Pendaftaran online mudah, cepat, dan transparan dari rumah.
              </p>
            </div>

            {/* Quick KPI Box */}
            <div className="grid grid-cols-2 gap-3 bg-slate-900/60 p-4 rounded-xl border border-slate-700/80 shrink-0">
              <div className="border-r border-slate-700/60 pr-3">
                <p className="text-xs text-slate-400">Total Pendaftar</p>
                <p className="text-2xl font-bold text-white tabular-nums mt-0.5">
                  {ppdbPendaftar.length} Anak
                </p>
              </div>
              <div className="pl-1">
                <p className="text-xs text-slate-400">Kuota Gelombang 1</p>
                <p className="text-2xl font-bold text-sky-400 tabular-nums mt-0.5">
                  {ppdbGelombang[0]?.kuota_total ?? 28} Kursi
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Navigasi Tab Internal PPDB (Laptop/Komputer lg:) */}
      <div className="hidden lg:block bg-white border-b border-[#E2E8F0] sticky top-[65px] z-20 shadow-xs w-full">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex items-center gap-2 overflow-x-auto scrollbar-none scroll-smooth py-2">
          {[
            { id: 'daftar' as const, label: 'Formulir Pendaftaran', icon: FileCheck2 },
            { id: 'cek' as const, label: 'Cek Status & Bukti Daftar', icon: Search },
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
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#0F172A] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#0F172A] hover:bg-slate-100'
                }`}
              >
                <IconComp className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Konten Utama Berdasarkan Tab */}
      <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 flex-1 w-full">
        {/* TAB 1: FORMULIR PENDAFTARAN */}
        {activeTab === 'daftar' && (
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6 sm:p-8">
            <div className="border-b border-slate-100 pb-4 mb-6">
              <h2 className="text-xl font-bold text-[#0F172A]">Formulir Pendaftaran Calon Siswa Baru</h2>
              <p className="text-sm text-slate-500 mt-1">
                Isi data calon siswa secara lengkap dan benar untuk mendapatkan Nomor Registrasi resmi.
              </p>
            </div>

            {submittedReg && (
              <div className="mb-6 p-5 rounded-xl bg-sky-50 border border-sky-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-sky-700 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-base font-bold text-sky-950">
                      Pendaftaran Online Berhasil Dikirim!
                    </h3>
                    <p className="text-sm text-sky-800 mt-0.5">
                      Calon Siswa: <strong>{submittedReg.nama_lengkap}</strong>. Harap simpan Nomor Registrasi Anda:
                    </p>
                    <p className="text-xl font-bold font-mono text-sky-950 mt-1">
                      {submittedReg.no_registrasi}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('cek')}
                  className="px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Lihat Status & Cetak Bukti
                </button>
              </div>
            )}

            {formError && (
              <div className="mb-5 p-4 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-800">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmitPpdb} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Pilihan Gelombang PPDB
                  </label>
                  <select
                    value={gelombangId}
                    onChange={(e) => setGelombangId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-[15px] focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    {ppdbGelombang.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.nama} ({g.status})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Jalur Pilihan
                  </label>
                  <select
                    value={jalurPilihan}
                    onChange={(e) => setJalurPilihan(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-[15px] focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="Tahfidz & Prestasi">Jalur Tahfidz & Prestasi</option>
                    <option value="Reguler">Jalur Reguler</option>
                    <option value="Afirmasi / KIP">Jalur Afirmasi / Beasiswa</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    required
                    value={namaLengkap}
                    onChange={(e) => setNamaLengkap(e.target.value)}
                    placeholder="Contoh: Muhammad Fatih"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-[15px] focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Asal Sekolah (TK / RA / PAUD) *
                  </label>
                  <input
                    type="text"
                    required
                    value={asalTkRa}
                    onChange={(e) => setAsalTkRa(e.target.value)}
                    placeholder="Contoh: RA Sunan Pandanaran"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-[15px] focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Jenis Kelamin *
                  </label>
                  <select
                    value={jenisKelamin}
                    onChange={(e) => setJenisKelamin(e.target.value as 'L' | 'P')}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-[15px] focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="L">Laki-laki</option>
                    <option value="P">Perempuan</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Tempat Lahir *
                  </label>
                  <input
                    type="text"
                    required
                    value={tempatLahir}
                    onChange={(e) => setTempatLahir(e.target.value)}
                    placeholder="Contoh: Sleman"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-[15px] focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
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
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-[15px] focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Usia *
                  </label>
                  <input
                    type="text"
                    required
                    value={usia}
                    onChange={(e) => setUsia(e.target.value)}
                    placeholder="Contoh: 6 Tahun 7 Bulan"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-[15px] focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Alamat Tinggal *
                </label>
                <input
                  type="text"
                  required
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  placeholder="Jalan, Dusun, RT/RW, Kecamatan, Kabupaten"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-[15px] focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Nama Ayah Kandung *
                  </label>
                  <input
                    type="text"
                    required
                    value={namaAyah}
                    onChange={(e) => setNamaAyah(e.target.value)}
                    placeholder="Nama lengkap ayah kandung"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-[15px] focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Nama Ibu Kandung *
                  </label>
                  <input
                    type="text"
                    required
                    value={namaIbu}
                    onChange={(e) => setNamaIbu(e.target.value)}
                    placeholder="Nama lengkap ibu kandung"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-[15px] focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Nomor WhatsApp Orang Tua *
                  </label>
                  <input
                    type="tel"
                    required
                    value={noHpOrtu}
                    onChange={(e) => setNoHpOrtu(e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-[15px] focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              {/* Unggah Berkas Persyaratan (6 Berkas) */}
              <div className="pt-3 border-t border-slate-100 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-bold text-[#0F172A]">
                      Berkas yang Diunggah
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Unggah scan/foto dokumen yang jelas (format PDF, JPG, atau PNG).
                    </p>
                  </div>
                  <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    <span className="font-semibold">Biaya Pendaftaran:</span>{' '}
                    <span className="font-bold font-mono">Rp150.000,00</span>
                  </div>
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
                      label: 'Fotokopi KTP Orangtua (Ayah dan Ibu) *',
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
                      hint: 'Struk transfer / kuitansi resmi Rp150.000,00',
                      accept: '.pdf,.jpg,.jpeg,.png',
                      value: berkasBuktiBayar,
                      required: true,
                      onSelect: (name: string) => setBerkasBuktiBayar(name),
                    },
                  ].map((doc) => (
                    <label
                      key={doc.key}
                      className={`flex flex-col justify-between gap-2 p-3.5 rounded-xl border border-dashed cursor-pointer transition-colors ${
                        doc.value
                          ? 'border-emerald-400 bg-emerald-50/60'
                          : 'border-slate-300 bg-slate-50/70 hover:border-sky-500'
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
                          className={`shrink-0 px-2 py-0.5 rounded text-[10px] font-bold ${
                            doc.value
                              ? 'bg-emerald-100 text-emerald-800'
                              : doc.required
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {doc.value ? 'Terpilih' : doc.required ? 'Wajib' : 'Jika Ada'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 pt-1 text-xs font-medium text-slate-700 min-w-0">
                        <Upload
                          className={`w-4 h-4 shrink-0 ${
                            doc.value ? 'text-emerald-700' : 'text-sky-700'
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

              <div className="flex justify-end pt-3">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white font-semibold text-[15px] transition-colors cursor-pointer shadow-sm"
                >
                  <FileCheck2 className="w-5 h-5" />
                  <span>Kirim Formulir Pendaftaran PPDB</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 2: CEK STATUS SELEKSI & BUKTI */}
        {activeTab === 'cek' && (
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#0F172A]">Cek Status Seleksi & Cetak Bukti Registrasi</h2>
              <p className="text-sm text-slate-500 mt-1">
                Ketik Nomor Registrasi PPDB (contoh: PPDB-2027-0041) atau Nomor WhatsApp Orang Tua yang didaftarkan.
              </p>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setHasSearched(true);
                try {
                  const res = await fetch('/api/public/ppdb-lookup', {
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
              className="flex flex-col sm:flex-row gap-3"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setRemoteLookup(null);
                  }}
                  placeholder="Masukkan Nomor Registrasi atau No. WhatsApp..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 bg-white text-[15px] focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white font-semibold text-[15px] cursor-pointer"
              >
                Cari Status
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>Pilihan cepat contoh pendaftar:</span>
              {ppdbPendaftar.slice(0, 4).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSearchQuery(p.no_registrasi);
                    setRemoteLookup(null);
                    setHasSearched(true);
                  }}
                  className="font-mono underline hover:text-[#0F172A] cursor-pointer"
                >
                  {p.no_registrasi}
                </button>
              ))}
            </div>

            {hasSearched && hasilCek ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-slate-50/50 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                  <div>
                    <span className="text-xs font-mono text-slate-500">
                      Nomor Registrasi: {hasilCek.no_registrasi}
                    </span>
                    <h3 className="text-xl font-bold text-[#0F172A] mt-0.5">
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
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Cetak Bukti</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-slate-500">Asal Sekolah</p>
                    <p className="font-semibold text-[#0F172A]">{hasilCek.asal_tk_ra}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Usia &amp; Jenis Kelamin</p>
                    <p className="font-semibold text-[#0F172A]">
                      {hasilCek.usia || '-'} ·{' '}
                      {hasilCek.jenis_kelamin === 'P' ? 'Perempuan' : 'Laki-laki'}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Jalur Pilihan</p>
                    <p className="font-semibold text-[#0F172A]">{hasilCek.jalur_pilihan}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Nama Orang Tua</p>
                    <p className="font-semibold text-[#0F172A]">
                      {hasilCek.nama_ayah
                        ? `${hasilCek.nama_ayah} & ${hasilCek.nama_ibu}`
                        : 'Terdata di Panitia'}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">No. WhatsApp Orang Tua</p>
                    <p className="font-semibold text-[#0F172A] font-mono">
                      {hasilCek.no_hp_ortu || 'Terdaftar'}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Tanggal Mendaftar</p>
                    <p className="font-semibold text-[#0F172A] tabular-nums">
                      {formatTanggalId(hasilCek.tanggal_daftar)}
                    </p>
                  </div>
                </div>

                {hasilCek.catatan_verifikator && (
                  <div className="pt-4 border-t border-slate-200 text-sm">
                    <p className="font-semibold text-slate-800">Catatan Panitia PPDB:</p>
                    <p className="text-slate-600 mt-1">{hasilCek.catatan_verifikator}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 p-6 text-sm text-slate-500 text-center">
                Data pendaftaran tidak ditemukan. Pastikan Nomor Registrasi atau Nomor WhatsApp yang diketik sudah sesuai.
              </div>
            )}
          </div>
        )}

        {/* TAB 3: GELOMBANG & KUOTA */}
        {activeTab === 'gelombang' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
              <h2 className="text-xl font-bold text-[#0F172A]">Informasi Gelombang Pendaftaran & Sisa Kuota</h2>
              <p className="text-sm text-slate-500 mt-1 mb-6">
                Pantau ketersediaan kursi siswa baru kelas 1 secara real-time pada masing-masing gelombang.
              </p>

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
                      className={`rounded-2xl border overflow-hidden flex flex-col justify-between shadow-xs transition-all ${
                        isOpen
                          ? 'bg-white border-sky-400 ring-2 ring-sky-100'
                          : 'bg-white border-[#E2E8F0]'
                      }`}
                    >
                      <div>
                        {/* Poster Banner */}
                        <div className="relative aspect-[16/9] w-full bg-[#0D2A47] overflow-hidden">
                          <img
                            src={fallbackImg}
                            alt={gel.nama}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                          <div className="absolute top-3 left-3 flex items-center gap-1.5">
                            <span className="px-2.5 py-1 rounded-lg bg-sky-600/95 text-white text-xs font-bold shadow-xs">
                              {gel.kode}
                            </span>
                            <span className="px-2.5 py-1 rounded-lg bg-black/60 text-amber-300 text-[11px] font-semibold border border-white/20">
                              {gel.jalur}
                            </span>
                          </div>
                          <div className="absolute top-3 right-3">
                            <StatusBadge
                              label={gel.status}
                              tone={isOpen ? 'sky' : gel.status === 'Akan Datang' ? 'amber' : 'slate'}
                            />
                          </div>
                          <div className="absolute bottom-2.5 left-3 right-3 text-white">
                            <h3 className="text-sm font-bold truncate drop-shadow-sm">{gel.nama}</h3>
                          </div>
                        </div>

                        <div className="p-5">
                          <p className="text-xs text-slate-500 mb-3 flex items-center gap-1.5 font-medium">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            <span>
                              {formatTanggalId(gel.tanggal_buka)} s.d. {formatTanggalId(gel.tanggal_tutup)}
                            </span>
                          </p>
                          <p className="text-sm text-slate-600 mb-4 line-clamp-2">{gel.keterangan}</p>
                        </div>
                      </div>

                      <div className="p-5 pt-0">
                        <div className="pt-3 border-t border-slate-100">
                          <div className="flex items-center justify-between text-sm mb-2">
                            <span className="text-slate-600 font-medium">Sisa Kuota Kursi</span>
                            <span className="font-bold text-[#0F172A] tabular-nums text-base">
                              {sisa} / {gel.kuota_total}
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                isOpen ? 'bg-sky-600' : 'bg-slate-400'
                              }`}
                              style={{ width: `${Math.min(100, (terpakai / gel.kuota_total) * 100)}%` }}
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6 sm:p-8">
              <h2 className="text-xl font-bold text-[#0F172A] mb-6">Alur & Tahapan Seleksi PPDB Online</h2>

              <ol className="space-y-6">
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
                  <li key={s.step} className="flex items-start gap-4">
                    <span className="w-10 h-10 rounded-xl bg-sky-50 text-sky-800 font-bold flex items-center justify-center shrink-0 border border-sky-200 text-sm">
                      {s.step}
                    </span>
                    <div>
                      <h3 className="font-bold text-base text-[#0F172A]">{s.title}</h3>
                      <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">{s.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="lg:col-span-4 bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6 space-y-5">
              <h2 className="text-lg font-bold text-[#0F172A] pb-3 border-b border-slate-100">
                Layanan Bantuan Panitia
              </h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-slate-800">Telepon & WhatsApp</p>
                    <p className="text-slate-600 mt-0.5">{sekolahInfo.telepon}</p>
                    <p className="text-slate-600 font-mono">0813-9200-4410 (Humas PPDB)</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-slate-800">Jam Layanan Konsultasi</p>
                    <p className="text-slate-600 mt-0.5">Senin – Sabtu: 08.00 – 14.00 WIB</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <p className="font-semibold text-slate-800 mb-1">Sekretariat PPDB</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{sekolahInfo.alamat}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer Khusus PPDB */}
      <footer className="hidden lg:block bg-white border-t border-[#E2E8F0] py-6 text-center text-xs text-slate-500">
        <p>© 2026 {sekolahInfo.nama_madrasah} · Panitia Penerimaan Peserta Didik Baru (PPDB)</p>
      </footer>

      {/* Navigasi Bawah Thumb-Zone Khusus Android & iOS (< lg) */}
      <nav
        aria-label="Navigasi Portal PPDB Mobile"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200 pb-safe shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
      >
        <div className="grid grid-cols-5 h-[62px] items-center px-1">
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
                  active ? 'text-[#123B66]' : 'text-slate-500'
                }`}
              >
                <div className={`px-2.5 py-1 rounded-full ${active ? 'bg-sky-100/90' : ''}`}>
                  <IconComp className="w-5 h-5" />
                </div>
                <span className={`text-[10px] ${active ? 'font-bold' : 'font-medium'}`}>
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
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-medium">Beranda</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
