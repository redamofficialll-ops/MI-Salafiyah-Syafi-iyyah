import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  Plus,
  Search,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { CmsUpdateCenter } from '../components/CmsUpdateCenter';
import { getToneForPpdb, StatusBadge } from '../components/ui/StatusBadge';
import { TODAY_ISO } from '../data/seedData';
import { useSimm } from '../context/SimmContext';
import { HariSekolah, PpdbPendaftar, PpdbStatus } from '../types/simm';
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
    tambahGtk,
    updateKehadiranGtk,
    cekBentrokJadwal,
    tambahJadwal,
    hapusJadwal,
    kas,
    tambahKas,
    berita,
    tambahBerita,
    togglePublikasiBerita,
    hapusBerita,
    showToast,
  } = useSimm();

  const [tab, setTab] = useState<TuTab>('cms');
  const [selectedBerkas, setSelectedBerkas] = useState<PpdbPendaftar | null>(null);
  const [targetKelas1, setTargetKelas1] = useState<string>('k-1a');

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

  const [showFormGtk, setShowFormGtk] = useState(false);
  const [newGtkNama, setNewGtkNama] = useState('');
  const [newGtkNip, setNewGtkNip] = useState('');
  const [newGtkJabatan, setNewGtkJabatan] = useState('');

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

  const filteredSiswa = siswa.filter((s) => {
    const matchKelas = filterKelasSiswa === 'Semua' || s.kelas_id === filterKelasSiswa;
    const matchQuery =
      s.nama_lengkap.toLowerCase().includes(cariSiswa.toLowerCase()) ||
      s.nis.includes(cariSiswa) ||
      s.nisn.includes(cariSiswa);
    return matchKelas && matchQuery;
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
      peran: 'Guru Mapel',
      jabatan: newGtkJabatan.trim() || 'Guru Mata Pelajaran',
      no_hp: '-',
      email: '-',
      status_kehadiran_hari_ini: 'Hadir',
    });
    setNewGtkNama('');
    setNewGtkNip('');
    setNewGtkJabatan('');
    setShowFormGtk(false);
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
          <p className="text-xs font-semibold text-emerald-700">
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
                ? 'bg-[#10B981] text-white'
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
                        <p className="font-medium text-slate-800">{gel?.kode ?? '-'}</p>
                        <p className="text-xs text-slate-500">{p.jalur_pilihan}</p>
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
                            onClick={() => setSelectedBerkas(p)}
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
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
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
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-white text-sm font-semibold cursor-pointer"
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
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSiswa.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono-num text-xs">
                        {s.nis} / {s.nisn}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{s.nama_lengkap}</td>
                      <td className="py-2.5 px-3">{s.jenis_kelamin}</td>
                      <td className="py-2.5 px-3 font-semibold">
                        {kelas.find((k) => k.id === s.kelas_id)?.nama_kelas ?? '-'}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">
                        {s.nama_ayah} ({s.no_hp_ortu})
                      </td>
                      <td className="py-2.5 px-3">
                        <StatusBadge label={s.status_aktif} tone="emerald" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Data GTK */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <h2 className="text-lg font-bold text-[#0F172A]">
                Guru & Tenaga Kependidikan ({profiles.length} GTK)
              </h2>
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
                className="mb-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-4 gap-3"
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
                <input
                  type="text"
                  value={newGtkJabatan}
                  onChange={(e) => setNewGtkJabatan(e.target.value)}
                  placeholder="Jabatan"
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-sm font-semibold cursor-pointer"
                >
                  Simpan GTK
                </button>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-[#E2E8F0] text-xs text-slate-600">
                    <th className="py-2.5 px-3 font-semibold">Nama GTK</th>
                    <th className="py-2.5 px-3 font-semibold">NIP / NUPTK</th>
                    <th className="py-2.5 px-3 font-semibold">Jabatan</th>
                    <th className="py-2.5 px-3 font-semibold">Kehadiran Hari Ini</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {profiles.map((g) => (
                    <tr key={g.id}>
                      <td className="py-2.5 px-3 font-semibold text-[#0F172A]">{g.nama}</td>
                      <td className="py-2.5 px-3 font-mono-num text-xs text-slate-600">
                        {g.nip_nuptk}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">{g.jabatan}</td>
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
                    </tr>
                  ))}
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
                className="w-full py-2.5 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-white text-sm font-semibold cursor-pointer"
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
                          <p className="text-xs font-semibold text-emerald-700 tabular-nums">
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
                      k.kategori === 'Pemasukan' ? 'text-emerald-700' : 'text-rose-700'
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
                  className="px-4 py-2 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-white text-sm font-semibold cursor-pointer"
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
                      <span className="font-semibold text-emerald-700">{b.kategori}</span>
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
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {b.dipublikasikan ? 'Tayang' : 'Arsip'}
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

      {/* Modal Tinjau Berkas Pendaftar PPDB */}
      {selectedBerkas && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-lg w-full p-6 shadow-lg space-y-4">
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
                <span className="text-slate-500">NIK:</span>{' '}
                <span className="font-mono-num">{selectedBerkas.nik}</span>
              </p>
              <p>
                <span className="text-slate-500">Asal TK/RA:</span> {selectedBerkas.asal_tk_ra}
              </p>
              <p>
                <span className="text-slate-500">Orang Tua:</span> {selectedBerkas.nama_ayah} &{' '}
                {selectedBerkas.nama_ibu} ({selectedBerkas.no_hp_ortu})
              </p>
              <p>
                <span className="text-slate-500">Alamat:</span> {selectedBerkas.alamat}
              </p>
              <div className="pt-2">
                <p className="font-semibold text-slate-700 mb-1">Berkas Terunggah:</p>
                <ul className="text-xs space-y-1 text-emerald-800 font-mono-num">
                  <li>Akta Kelahiran: {selectedBerkas.berkas_akta}</li>
                  <li>Kartu Keluarga: {selectedBerkas.berkas_kk}</li>
                  <li>Pas Foto 3x4: {selectedBerkas.berkas_foto}</li>
                </ul>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedBerkas(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
