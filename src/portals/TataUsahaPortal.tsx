import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  FileText,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { CmsUpdateCenter } from '../components/CmsUpdateCenter';
import { PpdbIntegrationsPanel } from '../components/PpdbIntegrationsPanel';
import { ImageWithFallback } from '../components/ui/ImageWithFallback';
import { getToneForPpdb, StatusBadge } from '../components/ui/StatusBadge';
import { TODAY_ISO } from '../data/seedData';
import { useSimm } from '../context/SimmContext';
import {
  BeritaSekolah,
  HariSekolah,
  PpdbPendaftar,
  PpdbStatus,
} from '../types/simm';
import { formatRupiah, formatTanggalId } from '../utils/helpers';

const HARI_LIST: HariSekolah[] = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const JAM_WAKTU_MAP: Record<number, string> = {
  1: '07:15 - 08:25',
  2: '08:25 - 09:35',
  3: '09:55 - 11:05',
  4: '11:05 - 12:15',
};

const readCompressedImageDataUrl = (file: File, onLoad: (url: string) => void) => {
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

export const TataUsahaPortal: React.FC = () => {
  const {
    ppdbPendaftar,
    ppdbGelombang,
    updateStatusPpdb,
    terimaDanMasukKelas1,
    kelas,
    profiles,
    mapel,
    jadwal,
    cekBentrokJadwal,
    tambahJadwal,
    hapusJadwal,
    kas,
    tambahKas,
    berita,
    tambahBerita,
    editBerita,
    togglePublikasiBerita,
    hapusBerita,
    showToast,
    adminMenu,
    setAdminMenu,
  } = useSimm();

  const isCmsMenu = [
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
  ].includes(adminMenu);

  const [selectedBerkas, setSelectedBerkas] = useState<PpdbPendaftar | null>(null);
  const [verifStatus, setVerifStatus] = useState<PpdbStatus>('Menunggu Verifikasi');
  const [verifNilai, setVerifNilai] = useState<string>('');
  const [verifCatatan, setVerifCatatan] = useState<string>('');
  const [targetKelas1, setTargetKelas1] = useState<string>('k-1a');

  const openTinjauBerkas = (p: PpdbPendaftar) => {
    setSelectedBerkas(p);
    setVerifStatus(p.status_seleksi);
    setVerifNilai(typeof p.nilai_observasi === 'number' ? String(p.nilai_observasi) : '');
    setVerifCatatan(p.catatan_verifikator ?? '');
  };

  // Jadwal state
  const [jadwalKelasId, setJadwalKelasId] = useState<string>('k-4a');
  const [jHari, setJHari] = useState<HariSekolah>('Senin');
  const [jJam, setJJam] = useState<number>(1);
  const [jMapelId, setJMapelId] = useState<string>('m-mtk');
  const [jGuruId, setJGuruId] = useState<string>('gtk-6');
  const [jadwalAlert, setJadwalAlert] = useState<string | null>(null);

  useEffect(() => {
    if (kelas.length > 0 && !kelas.some((k) => k.id === jadwalKelasId)) {
      setJadwalKelasId(kelas[0].id);
    }
  }, [kelas, jadwalKelasId]);

  useEffect(() => {
    if (mapel.length > 0 && !mapel.some((m) => m.id === jMapelId)) {
      setJMapelId(mapel[0].id);
    }
  }, [mapel, jMapelId]);

  useEffect(() => {
    if (profiles.length > 0 && !profiles.some((g) => g.id === jGuruId)) {
      setJGuruId(profiles[0].id);
    } else if (profiles.length === 0 && jGuruId !== '') {
      setJGuruId('');
    }
  }, [profiles, jGuruId]);

  // Kas & Berita state
  const [showTambahKasModal, setShowTambahKasModal] = useState(false);
  const [kasUraian, setKasUraian] = useState('');
  const [kasKategori, setKasKategori] = useState<'Pemasukan' | 'Pengeluaran'>('Pemasukan');
  const [kasNominal, setKasNominal] = useState('');
  const [beritaJudul, setBeritaJudul] = useState('');
  const [beritaKategori, setBeritaKategori] = useState<
    'Pengumuman' | 'Prestasi' | 'Kegiatan' | 'SPMB'
  >('Pengumuman');
  const [beritaRingkasan, setBeritaRingkasan] = useState('');
  const [beritaIsi, setBeritaIsi] = useState('');
  const [editingBerita, setEditingBerita] = useState<BeritaSekolah | null>(null);

  const liveConflict = jGuruId ? cekBentrokJadwal(jHari, jJam, jGuruId) : undefined;

  const handleTambahJadwal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jadwalKelasId || !jMapelId || !jGuruId) {
      setJadwalAlert('Pastikan data kelas, mata pelajaran, dan guru pengampu tersedia.');
      return;
    }
    const res = tambahJadwal({
      kelas_id: jadwalKelasId,
      hari: jHari,
      jam_ke: jJam,
      waktu: JAM_WAKTU_MAP[jJam] ?? '07:15 - 08:25',
      mapel_id: jMapelId,
      guru_id: jGuruId,
    });
    if (!res.ok) {
      setJadwalAlert(res.message ?? 'Terjadi bentrok jadwal.');
    } else {
      setJadwalAlert(null);
    }
  };

  const handleTambahKas = (e: React.FormEvent) => {
    e.preventDefault();
    const nom = Number(kasNominal);
    if (!kasUraian.trim() || !nom) return;
    tambahKas({
      tanggal: TODAY_ISO,
      uraian: kasUraian.trim(),
      kategori: kasKategori,
      nominal: nom,
      penanggung_jawab: 'Siti Aminah, S.E.',
    });
    setKasUraian('');
    setKasNominal('');
    setShowTambahKasModal(false);
  };

  const handleTambahBerita = (e: React.FormEvent) => {
    e.preventDefault();
    if (!beritaJudul.trim() || !beritaRingkasan.trim()) return;
    tambahBerita({
      judul: beritaJudul.trim(),
      kategori: beritaKategori,
      tanggal: TODAY_ISO,
      penulis: 'Siti Aminah, S.E.',
      ringkasan: beritaRingkasan.trim(),
      isi: beritaIsi.trim() || beritaRingkasan.trim(),
      gambar_url: '/src/assets/images/hero_madrasah_campus_1796029076128.jpg',
      dipublikasikan: true,
    });
    setBeritaJudul('');
    setBeritaRingkasan('');
    setBeritaIsi('');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-sky-700">
            Pusat Administrasi · Operator &amp; Website Sekolah
          </p>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Panel Administrator Website &amp; Verifikasi SPMB
          </h1>
        </div>
      </div>

      {/* 1. KONTEN WEBSITE (CMS) */}
      {isCmsMenu && <CmsUpdateCenter activeSection={adminMenu as any} />}

      {/* 2. VERIFIKASI SPMB */}
      {adminMenu === 'verif_ppdb' && (
        <div className="space-y-6">
          {/* Ringkasan Banner & Status Gelombang SPMB */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                  <span>Banner & Poster Gelombang SPMB 2027/2028</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Foto banner resmi, kuota kursi, dan status operasional pendaftaran per gelombang.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAdminMenu('spmb')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-semibold cursor-pointer transition-colors"
              >
                <span>Kelola / Ganti Foto di CMS</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {ppdbGelombang.map((g) => {
                const terpakai = ppdbPendaftar.filter(
                  (p) => p.gelombang_id === g.id && p.status_seleksi !== 'Ditolak'
                ).length;
                const fallbackImg =
                  g.gambar ||
                  (g.kode === 'G1'
                    ? '/src/assets/images/mi_ppdb_poster_1796119500473.jpg'
                    : g.kode === 'G2'
                    ? '/src/assets/images/hero_madrasah_campus_1796029076128.jpg'
                    : '/src/assets/images/news_tahfidz_ceremony_1796029076247.jpg');
                return (
                  <div
                    key={g.id}
                    className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-slate-50/50 flex flex-col justify-between hover:border-sky-300 transition-all shadow-2xs"
                  >
                    <div className="relative aspect-[16/9] w-full bg-[#0D2A47] overflow-hidden">
                      <ImageWithFallback
                        src={fallbackImg}
                        alt={g.nama}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                      <div className="absolute top-2 left-2 flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-sky-600/90 text-white text-[10px] font-bold">
                          {g.kode}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-black/60 text-amber-300 text-[10px] font-semibold border border-white/20">
                          {g.jalur}
                        </span>
                      </div>
                      <div className="absolute top-2 right-2">
                        <StatusBadge
                          label={g.status}
                          tone={g.status === 'Dibuka' ? 'sky' : g.status === 'Akan Datang' ? 'amber' : 'slate'}
                        />
                      </div>
                      <div className="absolute bottom-2 left-2.5 right-2.5 text-white">
                        <p className="text-xs font-bold truncate">{g.nama}</p>
                      </div>
                    </div>
                    <div className="p-3 bg-white space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500 font-medium">Terisi / Kuota:</span>
                        <span className="font-bold text-[#0F172A] tabular-nums">
                          {terpakai} / {g.kuota_total} Kursi
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            g.status === 'Dibuka' ? 'bg-sky-600' : 'bg-slate-400'
                          }`}
                          style={{
                            width: `${
                              g.kuota_total > 0
                                ? Math.min(100, (terpakai / g.kuota_total) * 100)
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {formatTanggalId(g.tanggal_buka)} s.d. {formatTanggalId(g.tanggal_tutup)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Integrasi Khusus SPMB: Supabase & Google Spreadsheet */}
          <PpdbIntegrationsPanel />

          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm overflow-hidden">
            <div className="p-5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">Daftar Calon Siswa SPMB</h2>
                <p className="text-sm text-slate-500">
                  Tinjau berkas pendaftar, ubah status seleksi, atau masukkan ke Kelas 1 secara otomatis.
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-slate-600">Penempatan Kelas 1:</span>
                <select
                  value={targetKelas1}
                  onChange={(e) => setTargetKelas1(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold text-sm"
                >
                  <option value="k-1a">Kelas 1A</option>
                  <option value="k-1b">Kelas 1B</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-[#E2E8F0] text-slate-600 text-xs">
                    <th className="py-3 px-4 font-semibold">No. Registrasi</th>
                    <th className="py-3 px-4 font-semibold">Calon Siswa & Asal TK/RA</th>
                    <th className="py-3 px-4 font-semibold">Gelombang / Jalur</th>
                    <th className="py-3 px-4 font-semibold">Orang Tua & HP</th>
                    <th className="py-3 px-4 font-semibold">Status Seleksi</th>
                    <th className="py-3 px-4 font-semibold text-right">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ppdbPendaftar.map((p) => {
                    const gel = ppdbGelombang.find((g) => g.id === p.gelombang_id);
                    const gelThumb =
                      gel?.gambar ||
                      (gel?.kode === 'G1'
                        ? '/src/assets/images/mi_ppdb_poster_1796119500473.jpg'
                        : gel?.kode === 'G2'
                        ? '/src/assets/images/hero_madrasah_campus_1796029076128.jpg'
                        : '/src/assets/images/news_tahfidz_ceremony_1796029076247.jpg');
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4 font-mono-num font-semibold text-[#0F172A] whitespace-nowrap">
                          {p.no_registrasi}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-[#0F172A]">{p.nama_lengkap}</p>
                          <p className="text-xs text-slate-500">
                            {p.asal_tk_ra} · {p.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            {gel && (
                              <ImageWithFallback
                                src={gelThumb}
                                alt={gel.nama}
                                compact
                                className="w-8 h-8 rounded-md object-cover border border-slate-200 shrink-0"
                              />
                            )}
                            <div>
                              <p className="font-medium text-slate-800">{gel?.kode ?? '-'}</p>
                              <p className="text-xs text-slate-500">{p.jalur_pilihan}</p>
                            </div>
                          </div>
                        </td>
                      <td className="py-3.5 px-4">
                        <p className="text-slate-800">{p.nama_ayah}</p>
                        <p className="text-xs text-slate-500 font-mono-num">{p.no_hp_ortu}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge
                          label={p.status_seleksi}
                          tone={getToneForPpdb(p.status_seleksi)}
                        />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => openTinjauBerkas(p)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Tinjau Berkas</span>
                          </button>

                          {p.status_seleksi !== 'Sudah Masuk Kelas' && (
                            <select
                              value={p.status_seleksi}
                              onChange={(e) =>
                                updateStatusPpdb(p.id, e.target.value as PpdbStatus)
                              }
                              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium"
                            >
                              <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                              <option value="Berkas Lengkap">Berkas Lengkap</option>
                              <option value="Diterima">Diterima</option>
                              <option value="Ditolak">Ditolak</option>
                            </select>
                          )}

                          {p.status_seleksi !== 'Sudah Masuk Kelas' &&
                            p.status_seleksi !== 'Ditolak' && (
                              <button
                                type="button"
                                onClick={() => terimaDanMasukKelas1(p.id, targetKelas1)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Terima & Masukkan ke Kelas 1</span>
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        </div>
      )}



      {/* TAB 4: KAS ADMINISTRASI (PEMASUKAN & PENGELUARAN TERPISAH) */}
      {adminMenu === 'kas' && (() => {
        const pemasukanList = kas.filter((k) => k.kategori === 'Pemasukan');
        const pengeluaranList = kas.filter((k) => k.kategori === 'Pengeluaran');
        const totalPemasukan = pemasukanList.reduce((acc, item) => acc + item.nominal, 0);
        const totalPengeluaran = pengeluaranList.reduce((acc, item) => acc + item.nominal, 0);
        const saldoKas = totalPemasukan - totalPengeluaran;

        return (
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Header & KPI Summary Cards */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-[#0F172A]">Kas &amp; Keuangan Sekolah</h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Pencatatan kas administrasi madrasah dengan pemisahan laporan pemasukan dan pengeluaran secara transparan.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTambahKasModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-bold shadow-sm cursor-pointer transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Transaksi Baru</span>
                </button>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-sky-50 border border-sky-200">
                  <p className="text-xs font-bold text-sky-800 uppercase tracking-wider">Total Pemasukan</p>
                  <p className="text-xl sm:text-2xl font-black text-sky-950 tabular-nums mt-1">
                    + {formatRupiah(totalPemasukan)}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200">
                  <p className="text-xs font-bold text-rose-800 uppercase tracking-wider">Total Pengeluaran</p>
                  <p className="text-xl sm:text-2xl font-black text-rose-950 tabular-nums mt-1">
                    - {formatRupiah(totalPengeluaran)}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-slate-900 text-white border border-slate-800">
                  <p className="text-xs font-bold text-slate-300 uppercase tracking-wider">Saldo Akhir Kas</p>
                  <p className="text-xl sm:text-2xl font-black text-emerald-400 tabular-nums mt-1">
                    {formatRupiah(saldoKas)}
                  </p>
                </div>
              </div>
            </div>

            {/* Dua Kolom / Bagian Terpisah: Pemasukan & Pengeluaran */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Kolom Pemasukan */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="text-base font-black text-sky-900 flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-sky-500" />
                    <span>Daftar Pemasukan</span>
                  </h3>
                  <span className="px-2.5 py-1 rounded-lg bg-sky-100 text-sky-800 text-xs font-bold tabular-nums">
                    {formatRupiah(totalPemasukan)}
                  </span>
                </div>

                <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
                  {pemasukanList.length === 0 ? (
                    <p className="text-sm text-slate-400 py-6 text-center">Belum ada catatan pemasukan.</p>
                  ) : (
                    pemasukanList.map((k) => (
                      <div key={k.id} className="py-3 flex items-start justify-between gap-3 text-sm">
                        <div>
                          <p className="font-bold text-[#0F172A]">{k.uraian}</p>
                          <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                            {formatTanggalId(k.tanggal)} · {k.penanggung_jawab}
                          </p>
                        </div>
                        <span className="font-bold text-sky-700 tabular-nums whitespace-nowrap">
                          + {formatRupiah(k.nominal)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Kolom Pengeluaran */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="text-base font-black text-rose-900 flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-500" />
                    <span>Daftar Pengeluaran</span>
                  </h3>
                  <span className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 text-xs font-bold tabular-nums">
                    {formatRupiah(totalPengeluaran)}
                  </span>
                </div>

                <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
                  {pengeluaranList.length === 0 ? (
                    <p className="text-sm text-slate-400 py-6 text-center">Belum ada catatan pengeluaran.</p>
                  ) : (
                    pengeluaranList.map((k) => (
                      <div key={k.id} className="py-3 flex items-start justify-between gap-3 text-sm">
                        <div>
                          <p className="font-bold text-[#0F172A]">{k.uraian}</p>
                          <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                            {formatTanggalId(k.tanggal)} · {k.penanggung_jawab}
                          </p>
                        </div>
                        <span className="font-bold text-rose-700 tabular-nums whitespace-nowrap">
                          - {formatRupiah(k.nominal)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Modal Tambah Transaksi Kas */}
      {showTambahKasModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowTambahKasModal(false);
          }}
        >
          <form
            onSubmit={handleTambahKas}
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Tambah Transaksi Kas Baru</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Catat pemasukan atau pengeluaran administrasi sekolah ke buku kas.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowTambahKasModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup modal transaksi kas"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Uraian Transaksi *
                </label>
                <input
                  type="text"
                  required
                  value={kasUraian}
                  onChange={(e) => setKasUraian(e.target.value)}
                  placeholder="Contoh: Biaya Pendaftaran SPMB, Pembelian Buku..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kategori Transaksi
                  </label>
                  <select
                    value={kasKategori}
                    onChange={(e) =>
                      setKasKategori(e.target.value as 'Pemasukan' | 'Pengeluaran')
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 font-semibold"
                  >
                    <option value="Pemasukan">Pemasukan (+)</option>
                    <option value="Pengeluaran">Pengeluaran (-)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nominal (Rp) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={kasNominal}
                    onChange={(e) => setKasNominal(e.target.value)}
                    placeholder="Contoh: 250000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500 font-semibold"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowTambahKasModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-bold cursor-pointer shadow-xs"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Catatan Transaksi</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Tinjau & Verifikasi Berkas Pendaftar SPMB */}
      {selectedBerkas && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const parsedNilai =
                verifNilai.trim() !== '' && Number.isFinite(Number(verifNilai))
                  ? Number(verifNilai)
                  : undefined;
              updateStatusPpdb(
                selectedBerkas.id,
                selectedBerkas.status_seleksi === 'Sudah Masuk Kelas'
                  ? 'Sudah Masuk Kelas'
                  : verifStatus,
                verifCatatan.trim(),
                parsedNilai
              );
              setSelectedBerkas(null);
            }}
            className="bg-white rounded-xl border border-slate-200 max-w-lg w-full p-6 shadow-lg space-y-4 my-auto"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-mono-num text-slate-500">
                  {selectedBerkas.no_registrasi}
                </p>
                <h3 className="text-lg font-bold text-[#0F172A]">{selectedBerkas.nama_lengkap}</h3>
              </div>
              <StatusBadge
                label={selectedBerkas.status_seleksi}
                tone={getToneForPpdb(selectedBerkas.status_seleksi)}
              />
            </div>
            <div className="text-sm space-y-2 border-y border-slate-100 py-4">
              <p>
                <span className="text-slate-500">Tempat, Tanggal Lahir:</span>{' '}
                {selectedBerkas.tempat_lahir}, {formatTanggalId(selectedBerkas.tanggal_lahir)}
                {selectedBerkas.usia ? ` (${selectedBerkas.usia})` : ''}
              </p>
              <p>
                <span className="text-slate-500">Asal Sekolah:</span> {selectedBerkas.asal_tk_ra}
              </p>
              <p>
                <span className="text-slate-500">Orang Tua (Ayah &amp; Ibu):</span>{' '}
                {selectedBerkas.nama_ayah} &amp; {selectedBerkas.nama_ibu} (WA:{' '}
                {selectedBerkas.no_hp_ortu})
              </p>
              <p>
                <span className="text-slate-500">Alamat Tinggal:</span> {selectedBerkas.alamat}
              </p>
              <div className="pt-2">
                <p className="font-semibold text-slate-700 mb-1.5">Berkas Terunggah:</p>
                <ul className="text-xs space-y-1 text-sky-800 font-mono-num">
                  <li>1. Fotokopi Akta Kelahiran: {selectedBerkas.berkas_akta || '-'}</li>
                  <li>2. Fotokopi Kartu Keluarga (KK): {selectedBerkas.berkas_kk || '-'}</li>
                  <li>3. Fotokopi KTP Orangtua (Ayah &amp; Ibu): {selectedBerkas.berkas_ktp_ortu || '-'}</li>
                  <li>4. Fotokopi Ijazah / Surat Keterangan: {selectedBerkas.berkas_ijazah || 'Tidak ada / opsional'}</li>
                  <li>5. Pas Foto ukuran 3x4 cm: {selectedBerkas.berkas_foto || '-'}</li>
                  <li>6. Bukti Pembayaran (Rp150.000,00): {selectedBerkas.berkas_bukti_bayar || '-'}</li>
                </ul>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Status Verifikasi / Seleksi
                  </label>
                  <select
                    disabled={selectedBerkas.status_seleksi === 'Sudah Masuk Kelas'}
                    value={verifStatus}
                    onChange={(e) => setVerifStatus(e.target.value as PpdbStatus)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold disabled:bg-slate-100"
                  >
                    <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                    <option value="Berkas Lengkap">Berkas Lengkap</option>
                    <option value="Diterima">Diterima</option>
                    <option value="Ditolak">Ditolak</option>
                    {selectedBerkas.status_seleksi === 'Sudah Masuk Kelas' && (
                      <option value="Sudah Masuk Kelas">Sudah Masuk Kelas</option>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Nilai Observasi (Opsional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={verifNilai}
                    onChange={(e) => setVerifNilai(e.target.value)}
                    placeholder="Contoh: 90"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-mono-num"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Catatan Verifikator / Panitia SPMB
                </label>
                <textarea
                  rows={2}
                  value={verifCatatan}
                  onChange={(e) => setVerifCatatan(e.target.value)}
                  placeholder="Contoh: Berkas lengkap, jadwal observasi hari Sabtu pukul 08.30..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setSelectedBerkas(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Verifikasi</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Edit Berita Madrasah */}
      {editingBerita && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingBerita(null);
          }}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!editingBerita.judul.trim()) return;
              editBerita(editingBerita.id, {
                judul: editingBerita.judul.trim(),
                kategori: editingBerita.kategori,
                tanggal: editingBerita.tanggal,
                penulis: editingBerita.penulis.trim() || 'Admin Madrasah',
                ringkasan: editingBerita.ringkasan.trim(),
                isi: editingBerita.isi.trim() || editingBerita.ringkasan.trim(),
                gambar_url:
                  editingBerita.gambar_url.trim() ||
                  '/src/assets/images/hero_madrasah_campus_1796029076128.jpg',
                dipublikasikan: editingBerita.dipublikasikan,
              });
              setEditingBerita(null);
            }}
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
                  placeholder="Judul pengumuman atau berita..."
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
                            readCompressedImageDataUrl(file, (url) => {
                              setEditingBerita((prev) =>
                                prev ? { ...prev, gambar_url: url } : null
                              );
                            });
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
