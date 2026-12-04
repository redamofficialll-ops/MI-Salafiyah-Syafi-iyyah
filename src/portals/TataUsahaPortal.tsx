import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Edit3,
  FileText,
  Plus,
  Save,
  Search,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { CmsUpdateCenter } from '../components/CmsUpdateCenter';
import { PpdbIntegrationsPanel } from '../components/PpdbIntegrationsPanel';
import { getToneForPpdb, StatusBadge } from '../components/ui/StatusBadge';
import { TODAY_ISO } from '../data/seedData';
import { useSimm } from '../context/SimmContext';
import {
  BeritaSekolah,
  HariSekolah,
  PpdbPendaftar,
  PpdbStatus,
  ProfileGtk,
  Siswa,
} from '../types/simm';
import { downloadCsvFile, formatRupiah, formatTanggalId } from '../utils/helpers';

type TuTab = 'cms' | 'ppdb' | 'induk' | 'jadwal' | 'kas_berita';

const HARI_LIST: HariSekolah[] = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const JAM_WAKTU_MAP: Record<number, string> = {
  1: '07:15 - 08:25',
  2: '08:25 - 09:35',
  3: '09:55 - 11:05',
  4: '11:05 - 12:15',
};

export const TataUsahaPortal: React.FC = () => {
  const {
    ppdbPendaftar,
    ppdbGelombang,
    updateStatusPpdb,
    terimaDanMasukKelas1,
    siswa,
    kelas,
    profiles,
    mapel,
    jadwal,
    tambahSiswa,
    editSiswa,
    hapusSiswa,
    tambahGtk,
    editGtk,
    hapusGtk,
    updateKehadiranGtk,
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
  } = useSimm();

  const [tab, setTab] = useState<TuTab>('cms');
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

  // Data Induk state
  const [filterKelasSiswa, setFilterKelasSiswa] = useState<string>('Semua');
  const [cariSiswa, setCariSiswa] = useState<string>('');
  const [showFormSiswa, setShowFormSiswa] = useState(false);
  const [newSiswaNama, setNewSiswaNama] = useState('');
  const [newSiswaNis, setNewSiswaNis] = useState('');
  const [newSiswaNisn, setNewSiswaNisn] = useState('');
  const [newSiswaJk, setNewSiswaJk] = useState<'L' | 'P'>('L');
  const [newSiswaKelas, setNewSiswaKelas] = useState('k-1a');
  const [newSiswaAyah, setNewSiswaAyah] = useState('');
  const [newSiswaHp, setNewSiswaHp] = useState('');
  const [editingSiswa, setEditingSiswa] = useState<Siswa | null>(null);
  const [confirmDeleteSiswa, setConfirmDeleteSiswa] = useState<Siswa | null>(null);

  const [cariGtk, setCariGtk] = useState<string>('');
  const [showFormGtk, setShowFormGtk] = useState(false);
  const [newGtkNama, setNewGtkNama] = useState('');
  const [newGtkNip, setNewGtkNip] = useState('');
  const [newGtkPeran, setNewGtkPeran] = useState<ProfileGtk['peran']>('Guru Mapel');
  const [newGtkJabatan, setNewGtkJabatan] = useState('');
  const [newGtkHp, setNewGtkHp] = useState('');
  const [newGtkEmail, setNewGtkEmail] = useState('');
  const [editingGtk, setEditingGtk] = useState<ProfileGtk | null>(null);
  const [confirmDeleteGtk, setConfirmDeleteGtk] = useState<ProfileGtk | null>(null);

  // Jadwal state
  const [jadwalKelasId, setJadwalKelasId] = useState<string>('k-4a');
  const [jHari, setJHari] = useState<HariSekolah>('Senin');
  const [jJam, setJJam] = useState<number>(1);
  const [jMapelId, setJMapelId] = useState<string>('m-mtk');
  const [jGuruId, setJGuruId] = useState<string>('gtk-6');
  const [jadwalAlert, setJadwalAlert] = useState<string | null>(null);

  // Kas & Berita state
  const [kasUraian, setKasUraian] = useState('');
  const [kasKategori, setKasKategori] = useState<'Pemasukan' | 'Pengeluaran'>('Pemasukan');
  const [kasNominal, setKasNominal] = useState('');
  const [beritaJudul, setBeritaJudul] = useState('');
  const [beritaKategori, setBeritaKategori] = useState<
    'Pengumuman' | 'Prestasi' | 'Kegiatan' | 'PPDB'
  >('Pengumuman');
  const [beritaRingkasan, setBeritaRingkasan] = useState('');
  const [beritaIsi, setBeritaIsi] = useState('');
  const [editingBerita, setEditingBerita] = useState<BeritaSekolah | null>(null);

  const filteredSiswa = siswa.filter((s) => {
    const matchKelas = filterKelasSiswa === 'Semua' || s.kelas_id === filterKelasSiswa;
    const matchQuery =
      s.nama_lengkap.toLowerCase().includes(cariSiswa.toLowerCase()) ||
      s.nis.includes(cariSiswa) ||
      s.nisn.includes(cariSiswa);
    return matchKelas && matchQuery;
  });

  const filteredGtk = profiles.filter((g) => {
    const q = cariGtk.trim().toLowerCase();
    if (!q) return true;
    return (
      g.nama.toLowerCase().includes(q) ||
      g.nip_nuptk.toLowerCase().includes(q) ||
      g.jabatan.toLowerCase().includes(q) ||
      g.peran.toLowerCase().includes(q)
    );
  });

  const handleUnduhEmis = () => {
    const headers = [
      'NIS',
      'NISN',
      'Nama Lengkap',
      'L/P',
      'Tempat Lahir',
      'Tanggal Lahir',
      'Kelas',
      'Nama Ayah',
      'Nama Ibu',
      'No HP Orang Tua',
      'Alamat',
      'Status Aktif',
    ];
    const rows = siswa.map((s) => [
      s.nis,
      s.nisn,
      s.nama_lengkap,
      s.jenis_kelamin,
      s.tempat_lahir,
      s.tanggal_lahir,
      kelas.find((k) => k.id === s.kelas_id)?.nama_kelas ?? '-',
      s.nama_ayah,
      s.nama_ibu,
      s.no_hp_ortu,
      s.alamat,
      s.status_aktif,
    ]);
    downloadCsvFile(`EMIS_Siswa_MI_AlFalah_${TODAY_ISO}.csv`, headers, rows);
    showToast('Berkas Data Induk format EMIS (.CSV) berhasil diunduh.');
  };

  const liveConflict = cekBentrokJadwal(jHari, jJam, jGuruId);

  const handleTambahJadwal = (e: React.FormEvent) => {
    e.preventDefault();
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

  const handleTambahSiswa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSiswaNama.trim() || !newSiswaNis.trim()) return;
    tambahSiswa({
      nis: newSiswaNis.trim(),
      nisn: newSiswaNisn.trim() || '-',
      nama_lengkap: newSiswaNama.trim(),
      jenis_kelamin: newSiswaJk,
      tempat_lahir: 'Sleman',
      tanggal_lahir: '2018-01-15',
      kelas_id: newSiswaKelas,
      nama_ayah: newSiswaAyah.trim() || '-',
      nama_ibu: '-',
      no_hp_ortu: newSiswaHp.trim() || '-',
      alamat: 'Sleman, D.I. Yogyakarta',
      status_aktif: 'Aktif',
    });
    setNewSiswaNama('');
    setNewSiswaNis('');
    setNewSiswaNisn('');
    setNewSiswaAyah('');
    setNewSiswaHp('');
    setShowFormSiswa(false);
  };

  const handleTambahGtk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGtkNama.trim()) return;
    tambahGtk({
      nama: newGtkNama.trim(),
      nip_nuptk: newGtkNip.trim() || '-',
      peran: newGtkPeran,
      jabatan: newGtkJabatan.trim() || 'Guru Mata Pelajaran',
      no_hp: newGtkHp.trim() || '-',
      email: newGtkEmail.trim() || '-',
      status_kehadiran_hari_ini: 'Hadir',
    });
    setNewGtkNama('');
    setNewGtkNip('');
    setNewGtkPeran('Guru Mapel');
    setNewGtkJabatan('');
    setNewGtkHp('');
    setNewGtkEmail('');
    setShowFormGtk(false);
  };

  const handleSimpanEditSiswa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSiswa) return;
    if (!editingSiswa.nama_lengkap.trim() || !editingSiswa.nis.trim()) {
      showToast('Nama lengkap dan NIS siswa wajib diisi.');
      return;
    }
    const { id, ...patch } = editingSiswa;
    editSiswa(id, {
      ...patch,
      nama_lengkap: patch.nama_lengkap.trim(),
      nis: patch.nis.trim(),
      nisn: patch.nisn.trim() || '-',
      nama_ayah: patch.nama_ayah.trim() || '-',
      nama_ibu: patch.nama_ibu.trim() || '-',
      no_hp_ortu: patch.no_hp_ortu.trim() || '-',
      tempat_lahir: patch.tempat_lahir.trim() || '-',
      alamat: patch.alamat.trim() || '-',
    });
    setEditingSiswa(null);
  };

  const handleSimpanEditGtk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGtk) return;
    if (!editingGtk.nama.trim()) {
      showToast('Nama lengkap GTK wajib diisi.');
      return;
    }
    const { id, ...patch } = editingGtk;
    editGtk(id, {
      ...patch,
      nama: patch.nama.trim(),
      nip_nuptk: patch.nip_nuptk.trim() || '-',
      jabatan: patch.jabatan.trim() || '-',
      no_hp: patch.no_hp.trim() || '-',
      email: patch.email.trim() || '-',
    });
    setEditingGtk(null);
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
            Pusat Administrasi · Operator & Tata Usaha
          </p>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Tata Usaha, Verifikasi PPDB & Data Induk EMIS
          </h1>
        </div>

        <button
          type="button"
          onClick={handleUnduhEmis}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Unduh Data Format EMIS (.CSV)</span>
        </button>
      </div>

      {/* Tab Navigasi Internal TU */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] pb-3">
        {[
          { id: 'cms' as TuTab, label: 'Update Konten Aplikasi & Website' },
          { id: 'ppdb' as TuTab, label: 'Verifikasi PPDB' },
          { id: 'induk' as TuTab, label: 'Data Induk Siswa & GTK' },
          { id: 'jadwal' as TuTab, label: 'Jadwal Pelajaran' },
          { id: 'kas_berita' as TuTab, label: 'Kas Administrasi & Berita Website' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              tab === item.id
                ? 'bg-[#0EA5E9] text-white'
                : 'bg-white border border-[#E2E8F0] text-slate-700 hover:bg-slate-50'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 0: PUSAT UPDATE SELURUH APLIKASI & WEBSITE */}
      {tab === 'cms' && <CmsUpdateCenter />}

      {/* TAB 1: VERIFIKASI PPDB */}
      {tab === 'ppdb' && (
        <div className="space-y-6">
          {/* Ringkasan Banner & Status Gelombang PPDB */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                  <span>Banner & Poster Gelombang PPDB 2027/2028</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Foto banner resmi, kuota kursi, dan status operasional pendaftaran per gelombang.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTab('cms')}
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
                      <img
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
                            width: `${Math.min(100, (terpakai / g.kuota_total) * 100)}%`,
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

          {/* Integrasi Khusus PPDB: Supabase & Google Spreadsheet */}
          <PpdbIntegrationsPanel />

          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm overflow-hidden">
            <div className="p-5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">Daftar Calon Siswa PPDB</h2>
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
                              <img
                                src={gelThumb}
                                alt={gel.nama}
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

      {/* TAB 2: DATA INDUK SISWA & GTK */}
      {tab === 'induk' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">
                  Daftar Siswa Aktif ({siswa.length} Siswa)
                </h2>
                <p className="text-sm text-slate-500">
                  Siswa yang diterima melalui PPDB otomatis masuk ke daftar ini.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowFormSiswa((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Tambah Siswa Baru</span>
              </button>
            </div>

            {showFormSiswa && (
              <form
                onSubmit={handleTambahSiswa}
                className="mb-6 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-3 gap-3"
              >
                <input
                  type="text"
                  value={newSiswaNama}
                  onChange={(e) => setNewSiswaNama(e.target.value)}
                  placeholder="Nama Lengkap Siswa *"
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
                <input
                  type="text"
                  value={newSiswaNis}
                  onChange={(e) => setNewSiswaNis(e.target.value)}
                  placeholder="NIS *"
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-mono-num"
                />
                <input
                  type="text"
                  value={newSiswaNisn}
                  onChange={(e) => setNewSiswaNisn(e.target.value)}
                  placeholder="NISN"
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-mono-num"
                />
                <select
                  value={newSiswaKelas}
                  onChange={(e) => setNewSiswaKelas(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                >
                  {kelas.map((k) => (
                    <option key={k.id} value={k.id}>
                      Kelas {k.nama_kelas}
                    </option>
                  ))}
                </select>
                <select
                  value={newSiswaJk}
                  onChange={(e) => setNewSiswaJk(e.target.value as 'L' | 'P')}
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                >
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </select>
                <input
                  type="text"
                  value={newSiswaAyah}
                  onChange={(e) => setNewSiswaAyah(e.target.value)}
                  placeholder="Nama Orang Tua"
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
                <input
                  type="text"
                  value={newSiswaHp}
                  onChange={(e) => setNewSiswaHp(e.target.value)}
                  placeholder="Nomor HP Orang Tua"
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
                <div className="sm:col-span-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowFormSiswa(false)}
                    className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-sm font-semibold cursor-pointer"
                  >
                    Simpan Siswa
                  </button>
                </div>
              </form>
            )}

            <div className="flex flex-wrap items-center gap-3 mb-4">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={cariSiswa}
                  onChange={(e) => setCariSiswa(e.target.value)}
                  placeholder="Cari nama, NIS, atau NISN..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>
              <select
                value={filterKelasSiswa}
                onChange={(e) => setFilterKelasSiswa(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium"
              >
                <option value="Semua">Semua Kelas (1A–6B)</option>
                {kelas.map((k) => (
                  <option key={k.id} value={k.id}>
                    Kelas {k.nama_kelas}
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-[#E2E8F0] text-xs text-slate-600">
                    <th className="py-2.5 px-3 font-semibold">NIS / NISN</th>
                    <th className="py-2.5 px-3 font-semibold">Nama Lengkap</th>
                    <th className="py-2.5 px-3 font-semibold">L/P</th>
                    <th className="py-2.5 px-3 font-semibold">Kelas</th>
                    <th className="py-2.5 px-3 font-semibold">Orang Tua</th>
                    <th className="py-2.5 px-3 font-semibold">Status</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSiswa.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-sm text-slate-500">
                        Tidak ada data siswa yang sesuai dengan filter atau pencarian.
                      </td>
                    </tr>
                  ) : (
                    filteredSiswa.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-mono-num text-xs whitespace-nowrap">
                          {s.nis} / {s.nisn}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-[#0F172A]">
                          {s.nama_lengkap}
                        </td>
                        <td className="py-2.5 px-3">{s.jenis_kelamin}</td>
                        <td className="py-2.5 px-3 font-semibold whitespace-nowrap">
                          {kelas.find((k) => k.id === s.kelas_id)?.nama_kelas ?? '-'}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600">
                          {s.nama_ayah} ({s.no_hp_ortu})
                        </td>
                        <td className="py-2.5 px-3">
                          <StatusBadge
                            label={s.status_aktif}
                            tone={
                              s.status_aktif === 'Aktif'
                                ? 'sky'
                                : s.status_aktif === 'Lulus'
                                ? 'navy'
                                : 'amber'
                            }
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingSiswa({ ...s })}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer transition-colors"
                              title={`Edit data ${s.nama_lengkap}`}
                            >
                              <Edit3 className="w-3.5 h-3.5 text-sky-600" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteSiswa(s)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-xs font-semibold text-rose-700 cursor-pointer transition-colors"
                              title={`Hapus data ${s.nama_lengkap}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Hapus</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Data GTK */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">
                  Guru & Tenaga Kependidikan ({profiles.length} GTK)
                </h2>
                <p className="text-sm text-slate-500">
                  Kelola profil guru, NIP/NUPTK, jabatan, dan status kehadiran harian.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowFormGtk((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah GTK</span>
              </button>
            </div>

            {showFormGtk && (
              <form
                onSubmit={handleTambahGtk}
                className="mb-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-3 gap-3"
              >
                <input
                  type="text"
                  value={newGtkNama}
                  onChange={(e) => setNewGtkNama(e.target.value)}
                  placeholder="Nama Lengkap & Gelar *"
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
                <input
                  type="text"
                  value={newGtkNip}
                  onChange={(e) => setNewGtkNip(e.target.value)}
                  placeholder="NIP / NUPTK"
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-mono-num"
                />
                <select
                  value={newGtkPeran}
                  onChange={(e) => setNewGtkPeran(e.target.value as ProfileGtk['peran'])}
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                >
                  <option value="Kepala Madrasah">Kepala Madrasah</option>
                  <option value="Tata Usaha">Tata Usaha</option>
                  <option value="Guru Kelas">Guru Kelas</option>
                  <option value="Guru Mapel">Guru Mapel</option>
                  <option value="Guru Piket">Guru Piket</option>
                </select>
                <input
                  type="text"
                  value={newGtkJabatan}
                  onChange={(e) => setNewGtkJabatan(e.target.value)}
                  placeholder="Jabatan (misal: Wali Kelas 3A)"
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
                <input
                  type="text"
                  value={newGtkHp}
                  onChange={(e) => setNewGtkHp(e.target.value)}
                  placeholder="No. HP / WhatsApp"
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
                <input
                  type="email"
                  value={newGtkEmail}
                  onChange={(e) => setNewGtkEmail(e.target.value)}
                  placeholder="Email Madrasah"
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
                <div className="sm:col-span-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowFormGtk(false)}
                    className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-sm font-semibold cursor-pointer"
                  >
                    Simpan GTK
                  </button>
                </div>
              </form>
            )}

            <div className="mb-4">
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={cariGtk}
                  onChange={(e) => setCariGtk(e.target.value)}
                  placeholder="Cari nama GTK, NIP/NUPTK, atau jabatan..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-[#E2E8F0] text-xs text-slate-600">
                    <th className="py-2.5 px-3 font-semibold">Nama GTK</th>
                    <th className="py-2.5 px-3 font-semibold">NIP / NUPTK</th>
                    <th className="py-2.5 px-3 font-semibold">Peran & Jabatan</th>
                    <th className="py-2.5 px-3 font-semibold">Kontak</th>
                    <th className="py-2.5 px-3 font-semibold">Kehadiran Hari Ini</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredGtk.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-sm text-slate-500">
                        Tidak ada data GTK yang sesuai dengan pencarian.
                      </td>
                    </tr>
                  ) : (
                    filteredGtk.map((g) => (
                      <tr key={g.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{g.nama}</td>
                        <td className="py-2.5 px-3 font-mono-num text-xs text-slate-600 whitespace-nowrap">
                          {g.nip_nuptk}
                        </td>
                        <td className="py-2.5 px-3 text-slate-700">
                          <p className="font-medium text-[#0F172A]">{g.jabatan}</p>
                          <p className="text-xs text-slate-500">{g.peran}</p>
                        </td>
                        <td className="py-2.5 px-3 text-xs text-slate-600">
                          <p className="font-mono-num">{g.no_hp}</p>
                          <p className="text-slate-500">{g.email}</p>
                        </td>
                        <td className="py-2.5 px-3">
                          <select
                            value={g.status_kehadiran_hari_ini}
                            onChange={(e) =>
                              updateKehadiranGtk(
                                g.id,
                                e.target.value as 'Hadir' | 'Izin' | 'Dinas Luar'
                              )
                            }
                            className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
                          >
                            <option value="Hadir">Hadir</option>
                            <option value="Izin">Izin</option>
                            <option value="Dinas Luar">Dinas Luar</option>
                          </select>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingGtk({ ...g })}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer transition-colors"
                              title={`Edit data ${g.nama}`}
                            >
                              <Edit3 className="w-3.5 h-3.5 text-sky-600" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteGtk(g)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-xs font-semibold text-rose-700 cursor-pointer transition-colors"
                              title={`Hapus data ${g.nama}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Hapus</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: JADWAL PELAJARAN DENGAN DETEKSI BENTROK OTOMATIS */}
      {tab === 'jadwal' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
            <h2 className="text-lg font-bold text-[#0F172A] mb-1">
              Tambah Jadwal Pelajaran
            </h2>
            <p className="text-sm text-slate-500 mb-4">
              Sistem otomatis mendeteksi apabila guru sudah memiliki jam mengajar di kelas lain.
            </p>

            {liveConflict && (
              <div className="mb-4 p-3.5 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-sm text-amber-900">
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Peringatan Bentrok Jam Guru</p>
                  <p className="text-xs mt-0.5">
                    Guru terpilih sudah mengajar di Kelas{' '}
                    <strong>
                      {kelas.find((k) => k.id === liveConflict.kelas_id)?.nama_kelas}
                    </strong>{' '}
                    pada hari {liveConflict.hari} Jam ke-{liveConflict.jam_ke}.
                  </p>
                </div>
              </div>
            )}

            {jadwalAlert && (
              <div className="mb-4 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-800">
                {jadwalAlert}
              </div>
            )}

            <form onSubmit={handleTambahJadwal} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1">Kelas</label>
                <select
                  value={jadwalKelasId}
                  onChange={(e) => setJadwalKelasId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                >
                  {kelas.map((k) => (
                    <option key={k.id} value={k.id}>
                      Kelas {k.nama_kelas}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold mb-1">Hari</label>
                  <select
                    value={jHari}
                    onChange={(e) => setJHari(e.target.value as HariSekolah)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    {HARI_LIST.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Jam Ke-</label>
                  <select
                    value={jJam}
                    onChange={(e) => setJJam(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                  >
                    {[1, 2, 3, 4].map((num) => (
                      <option key={num} value={num}>
                        Jam ke-{num} ({JAM_WAKTU_MAP[num]})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Mata Pelajaran</label>
                <select
                  value={jMapelId}
                  onChange={(e) => setJMapelId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                >
                  {mapel.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nama_mapel}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Guru Pengampu</label>
                <select
                  value={jGuruId}
                  onChange={(e) => setJGuruId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                >
                  {profiles.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.nama}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                Simpan Jadwal Pelajaran
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-lg font-bold text-[#0F172A]">
                Jadwal Kelas {kelas.find((k) => k.id === jadwalKelasId)?.nama_kelas}
              </h2>
            </div>

            <div className="space-y-3">
              {jadwal.filter((j) => j.kelas_id === jadwalKelasId).length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">
                  Belum ada jadwal yang ditambahkan untuk kelas ini.
                </p>
              ) : (
                jadwal
                  .filter((j) => j.kelas_id === jadwalKelasId)
                  .map((j) => {
                    const mp = mapel.find((m) => m.id === j.mapel_id);
                    const gr = profiles.find((g) => g.id === j.guru_id);
                    return (
                      <div
                        key={j.id}
                        className="flex items-center justify-between gap-4 p-3.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]"
                      >
                        <div>
                          <p className="text-xs font-semibold text-sky-700 tabular-nums">
                            {j.hari} · Jam ke-{j.jam_ke} ({j.waktu})
                          </p>
                          <p className="text-sm font-bold text-[#0F172A]">
                            {mp?.nama_mapel ?? '-'}
                          </p>
                          <p className="text-xs text-slate-600">{gr?.nama ?? '-'}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => hapusJadwal(j.id)}
                          className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Hapus slot jadwal"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: KAS & CMS BERITA WEBSITE */}
      {tab === 'kas_berita' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Kas Administrasi */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0F172A]">Catatan Kas Administrasi</h2>
            <form onSubmit={handleTambahKas} className="space-y-3">
              <input
                type="text"
                value={kasUraian}
                onChange={(e) => setKasUraian(e.target.value)}
                placeholder="Uraian transaksi..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={kasKategori}
                  onChange={(e) =>
                    setKasKategori(e.target.value as 'Pemasukan' | 'Pengeluaran')
                  }
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                >
                  <option value="Pemasukan">Pemasukan</option>
                  <option value="Pengeluaran">Pengeluaran</option>
                </select>
                <input
                  type="number"
                  value={kasNominal}
                  onChange={(e) => setKasNominal(e.target.value)}
                  placeholder="Nominal (Rp)"
                  className="px-3 py-2 rounded-lg border border-slate-300 text-sm tabular-nums"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-[#0F172A] text-white text-sm font-semibold cursor-pointer"
              >
                Simpan Catatan Kas
              </button>
            </form>

            <div className="divide-y divide-slate-100 pt-2">
              {kas.map((k) => (
                <div key={k.id} className="py-2.5 flex items-start justify-between gap-3 text-sm">
                  <div>
                    <p className="font-medium text-[#0F172A]">{k.uraian}</p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {formatTanggalId(k.tanggal)} · {k.penanggung_jawab}
                    </p>
                  </div>
                  <span
                    className={`font-semibold tabular-nums whitespace-nowrap ${
                      k.kategori === 'Pemasukan' ? 'text-sky-700' : 'text-rose-700'
                    }`}
                  >
                    {k.kategori === 'Pemasukan' ? '+' : '-'} {formatRupiah(k.nominal)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* CMS Berita Website */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">
                Kelola Berita & Pengumuman Website Publik
              </h2>
              <p className="text-sm text-slate-500">
                Berita yang diterbitkan otomatis muncul di halaman depan Website Resmi Madrasah.
              </p>
            </div>

            <form
              onSubmit={handleTambahBerita}
              className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={beritaJudul}
                  onChange={(e) => setBeritaJudul(e.target.value)}
                  placeholder="Judul pengumuman atau berita..."
                  className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
                <select
                  value={beritaKategori}
                  onChange={(e) =>
                    setBeritaKategori(
                      e.target.value as 'Pengumuman' | 'Prestasi' | 'Kegiatan' | 'PPDB'
                    )
                  }
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                >
                  <option value="Pengumuman">Pengumuman</option>
                  <option value="Prestasi">Prestasi</option>
                  <option value="Kegiatan">Kegiatan</option>
                  <option value="PPDB">PPDB</option>
                </select>
              </div>
              <input
                type="text"
                value={beritaRingkasan}
                onChange={(e) => setBeritaRingkasan(e.target.value)}
                placeholder="Ringkasan singkat (1-2 kalimat)..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
              <textarea
                rows={2}
                value={beritaIsi}
                onChange={(e) => setBeritaIsi(e.target.value)}
                placeholder="Isi berita lengkap..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
                >
                  Terbitkan ke Website Publik
                </button>
              </div>
            </form>

            <div className="divide-y divide-slate-100">
              {berita.map((b) => (
                <div key={b.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-sky-700">{b.kategori}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatTanggalId(b.tanggal)}</span>
                    </div>
                    <p className="font-semibold text-sm text-[#0F172A]">{b.judul}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => togglePublikasiBerita(b.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                        b.dipublikasikan
                          ? 'bg-sky-50 text-sky-800 border-sky-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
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
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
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

      {/* Modal Tinjau & Verifikasi Berkas Pendaftar PPDB */}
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
                  Catatan Verifikator / Panitia PPDB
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

      {/* Modal Edit Data Induk Siswa */}
      {editingSiswa && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSimpanEditSiswa}
            className="bg-white rounded-xl border border-slate-200 max-w-2xl w-full p-6 shadow-lg space-y-4 my-auto"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-semibold text-sky-700">Koreksi Data Induk Siswa</p>
                <h3 className="text-lg font-bold text-[#0F172A]">Edit Data Siswa</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingSiswa(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup modal edit siswa"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nama Lengkap Siswa *
                </label>
                <input
                  type="text"
                  required
                  value={editingSiswa.nama_lengkap}
                  onChange={(e) =>
                    setEditingSiswa({ ...editingSiswa, nama_lengkap: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">NIS *</label>
                <input
                  type="text"
                  required
                  value={editingSiswa.nis}
                  onChange={(e) => setEditingSiswa({ ...editingSiswa, nis: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-mono-num"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">NISN</label>
                <input
                  type="text"
                  value={editingSiswa.nisn}
                  onChange={(e) => setEditingSiswa({ ...editingSiswa, nisn: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-mono-num"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Jenis Kelamin
                </label>
                <select
                  value={editingSiswa.jenis_kelamin}
                  onChange={(e) =>
                    setEditingSiswa({
                      ...editingSiswa,
                      jenis_kelamin: e.target.value as 'L' | 'P',
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                >
                  <option value="L">Laki-laki (L)</option>
                  <option value="P">Perempuan (P)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Kelas</label>
                <select
                  value={editingSiswa.kelas_id}
                  onChange={(e) => setEditingSiswa({ ...editingSiswa, kelas_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                >
                  {kelas.map((k) => (
                    <option key={k.id} value={k.id}>
                      Kelas {k.nama_kelas}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Tempat Lahir
                </label>
                <input
                  type="text"
                  value={editingSiswa.tempat_lahir}
                  onChange={(e) =>
                    setEditingSiswa({ ...editingSiswa, tempat_lahir: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Tanggal Lahir
                </label>
                <input
                  type="date"
                  value={editingSiswa.tanggal_lahir}
                  onChange={(e) =>
                    setEditingSiswa({ ...editingSiswa, tanggal_lahir: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-mono-num"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Nama Ayah</label>
                <input
                  type="text"
                  value={editingSiswa.nama_ayah}
                  onChange={(e) => setEditingSiswa({ ...editingSiswa, nama_ayah: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Nama Ibu</label>
                <input
                  type="text"
                  value={editingSiswa.nama_ibu}
                  onChange={(e) => setEditingSiswa({ ...editingSiswa, nama_ibu: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  No. HP Orang Tua
                </label>
                <input
                  type="text"
                  value={editingSiswa.no_hp_ortu}
                  onChange={(e) =>
                    setEditingSiswa({ ...editingSiswa, no_hp_ortu: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-mono-num"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Status Siswa
                </label>
                <select
                  value={editingSiswa.status_aktif}
                  onChange={(e) =>
                    setEditingSiswa({
                      ...editingSiswa,
                      status_aktif: e.target.value as Siswa['status_aktif'],
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Lulus">Lulus</option>
                  <option value="Pindah">Pindah</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Alamat</label>
                <input
                  type="text"
                  value={editingSiswa.alamat}
                  onChange={(e) => setEditingSiswa({ ...editingSiswa, alamat: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingSiswa(null)}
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

      {/* Modal Konfirmasi Hapus Siswa */}
      {confirmDeleteSiswa && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 shadow-lg space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">Hapus Data Induk Siswa?</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Anda akan menghapus data siswa{' '}
                  <strong className="text-[#0F172A]">{confirmDeleteSiswa.nama_lengkap}</strong>{' '}
                  (NIS <span className="font-mono-num">{confirmDeleteSiswa.nis}</span>). Catatan
                  absensi dan nilai terkait siswa ini juga akan dihapus.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteSiswa(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  hapusSiswa(confirmDeleteSiswa.id);
                  setConfirmDeleteSiswa(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Ya, Hapus Siswa</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Edit Data GTK */}
      {editingGtk && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSimpanEditGtk}
            className="bg-white rounded-xl border border-slate-200 max-w-xl w-full p-6 shadow-lg space-y-4 my-auto"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-semibold text-sky-700">Koreksi Data Induk GTK</p>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  Edit Guru & Tenaga Kependidikan
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingGtk(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup modal edit GTK"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nama Lengkap & Gelar *
                </label>
                <input
                  type="text"
                  required
                  value={editingGtk.nama}
                  onChange={(e) => setEditingGtk({ ...editingGtk, nama: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  NIP / NUPTK
                </label>
                <input
                  type="text"
                  value={editingGtk.nip_nuptk}
                  onChange={(e) => setEditingGtk({ ...editingGtk, nip_nuptk: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-mono-num"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Peran</label>
                <select
                  value={editingGtk.peran}
                  onChange={(e) =>
                    setEditingGtk({
                      ...editingGtk,
                      peran: e.target.value as ProfileGtk['peran'],
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                >
                  <option value="Kepala Madrasah">Kepala Madrasah</option>
                  <option value="Tata Usaha">Tata Usaha</option>
                  <option value="Guru Kelas">Guru Kelas</option>
                  <option value="Guru Mapel">Guru Mapel</option>
                  <option value="Guru Piket">Guru Piket</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Jabatan</label>
                <input
                  type="text"
                  value={editingGtk.jabatan}
                  onChange={(e) => setEditingGtk({ ...editingGtk, jabatan: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">No. HP</label>
                <input
                  type="text"
                  value={editingGtk.no_hp}
                  onChange={(e) => setEditingGtk({ ...editingGtk, no_hp: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-mono-num"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                <input
                  type="text"
                  value={editingGtk.email}
                  onChange={(e) => setEditingGtk({ ...editingGtk, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Kehadiran Hari Ini
                </label>
                <select
                  value={editingGtk.status_kehadiran_hari_ini}
                  onChange={(e) =>
                    setEditingGtk({
                      ...editingGtk,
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

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingGtk(null)}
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

      {/* Modal Konfirmasi Hapus GTK */}
      {confirmDeleteGtk && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 shadow-lg space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">Hapus Data Induk GTK?</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Anda akan menghapus data{' '}
                  <strong className="text-[#0F172A]">{confirmDeleteGtk.nama}</strong> (
                  {confirmDeleteGtk.jabatan}). Data yang sudah dihapus tidak dapat dikembalikan.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteGtk(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  hapusGtk(confirmDeleteGtk.id);
                  setConfirmDeleteGtk(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Ya, Hapus GTK</span>
              </button>
            </div>
          </div>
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
                            const reader = new FileReader();
                            reader.onload = () => {
                              if (typeof reader.result === 'string') {
                                setEditingBerita((prev) =>
                                  prev ? { ...prev, gambar_url: reader.result as string } : null
                                );
                              }
                            };
                            reader.readAsDataURL(file);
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
