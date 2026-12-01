import React, { useState } from 'react';
import { BookOpenCheck, Clock, UserCheck } from 'lucide-react';
import { StatusBadge } from '../components/ui/StatusBadge';
import { TODAY_ISO } from '../data/seedData';
import { useSimm } from '../context/SimmContext';
import { PiketLogSiswa } from '../types/simm';
import { formatTanggalId } from '../utils/helpers';

export const GuruPiketPortal: React.FC = () => {
  const {
    siswa,
    kelas,
    profiles,
    piketLogs,
    bukuTamu,
    guruPengganti,
    catatPiketSiswa,
    tambahBukuTamu,
    tambahGuruPengganti,
  } = useSimm();

  const [tab, setTab] = useState<'siswa' | 'tamu' | 'pengganti'>('siswa');

  // Form Log Siswa Piket
  const [selectedKelasId, setSelectedKelasId] = useState<string>('k-4a');
  const siswaDiKelas = siswa.filter(
    (s) => s.kelas_id === selectedKelasId && s.status_aktif === 'Aktif'
  );
  const [selectedSiswaId, setSelectedSiswaId] = useState<string>(siswaDiKelas[0]?.id ?? 's-4a-1');
  const [jenisKejadian, setJenisKejadian] =
    useState<PiketLogSiswa['jenis_kejadian']>('Terlambat');
  const [waktu, setWaktu] = useState<string>('07:25');
  const [keterangan, setKeterangan] = useState<string>('');
  const [tindakan, setTindakan] = useState<string>('Diarahkan ke kelas & dicatat di piket.');

  // Form Buku Tamu
  const [namaTamu, setNamaTamu] = useState('');
  const [instansiTamu, setInstansiTamu] = useState('');
  const [keperluanTamu, setKeperluanTamu] = useState('');
  const [bertemuDengan, setBertemuDengan] = useState('H. Ahmad Fauzan, S.Ag., M.Pd.I.');

  // Form Guru Pengganti
  const [guruBerhalangan, setGuruBerhalangan] = useState('Rizky Pratama, S.Pd.');
  const [guruPenggantiNama, setGuruPenggantiNama] = useState('Ustadz Muhammad Ridwan, S.Pd.I.');
  const [gpKelasId, setGpKelasId] = useState('k-4a');
  const [gpMapel, setGpMapel] = useState('PJOK');
  const [gpJam, setGpJam] = useState('Jam ke-1 & 2');
  const [gpTugas, setGpTugas] = useState('');

  const handleKelasChange = (newKelasId: string) => {
    setSelectedKelasId(newKelasId);
    const first = siswa.find((s) => s.kelas_id === newKelasId && s.status_aktif === 'Aktif');
    if (first) setSelectedSiswaId(first.id);
  };

  const handleSubmitPiket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSiswaId || !keterangan.trim()) return;
    catatPiketSiswa({
      tanggal: TODAY_ISO,
      siswa_id: selectedSiswaId,
      kelas_id: selectedKelasId,
      jenis_kejadian: jenisKejadian,
      waktu,
      keterangan: keterangan.trim(),
      tindakan: tindakan.trim() || 'Dicatat oleh petugas piket.',
      petugas_piket: 'Ustadz Muhammad Ridwan, S.Pd.I.',
    });
    setKeterangan('');
  };

  const handleSubmitTamu = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaTamu.trim() || !keperluanTamu.trim()) return;
    tambahBukuTamu({
      tanggal: TODAY_ISO,
      waktu: new Date().toTimeString().slice(0, 5),
      nama_tamu: namaTamu.trim(),
      instansi: instansiTamu.trim() || 'Umum / Wali Murid',
      keperluan: keperluanTamu.trim(),
      bertemu_dengan: bertemuDengan,
    });
    setNamaTamu('');
    setInstansiTamu('');
    setKeperluanTamu('');
  };

  const handleSubmitGuruPengganti = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gpTugas.trim()) return;
    tambahGuruPengganti({
      tanggal: TODAY_ISO,
      guru_berhalangan: guruBerhalangan,
      guru_pengganti: guruPenggantiNama,
      kelas_id: gpKelasId,
      mapel_nama: gpMapel,
      jam_ke: gpJam,
      tugas_materi: gpTugas.trim(),
    });
    setGpTugas('');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <p className="text-xs font-semibold text-emerald-700">
          Kontrol Harian Sekolah · {formatTanggalId(TODAY_ISO)}
        </p>
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
          Meja Guru Piket, UKS & Buku Tamu
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Catatan keterlambatan, izin pulang awal, atau siswa sakit di UKS langsung masuk ke absensi
          Wali Kelas dan notifikasi Orang Tua hari ini.
        </p>
      </div>

      {/* Tab Navigasi Guru Piket */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] pb-3">
        <button
          type="button"
          onClick={() => setTab('siswa')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer ${
            tab === 'siswa'
              ? 'bg-[#10B981] text-white'
              : 'bg-white border border-[#E2E8F0] text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Catat Siswa Terlambat / Izin / UKS</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('tamu')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer ${
            tab === 'tamu'
              ? 'bg-[#10B981] text-white'
              : 'bg-white border border-[#E2E8F0] text-slate-700 hover:bg-slate-50'
          }`}
        >
          <BookOpenCheck className="w-4 h-4" />
          <span>Buku Tamu Madrasah</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('pengganti')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer ${
            tab === 'pengganti'
              ? 'bg-[#10B981] text-white'
              : 'bg-white border border-[#E2E8F0] text-slate-700 hover:bg-slate-50'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>Rekap Guru Pengganti</span>
        </button>
      </div>

      {tab === 'siswa' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
            <h2 className="text-lg font-bold text-[#0F172A] mb-4">
              Input Cepat Kejadian Siswa
            </h2>
            <form onSubmit={handleSubmitPiket} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold mb-1">Kelas</label>
                  <select
                    value={selectedKelasId}
                    onChange={(e) => handleKelasChange(e.target.value)}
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
                  <label className="block text-sm font-semibold mb-1">Waktu Kejadian</label>
                  <input
                    type="time"
                    value={waktu}
                    onChange={(e) => setWaktu(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-mono-num"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">Pilih Siswa</label>
                <select
                  value={selectedSiswaId}
                  onChange={(e) => setSelectedSiswaId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                >
                  {siswaDiKelas.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nama_lengkap} (NIS {s.nis})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1.5">Kategori Kejadian</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Terlambat', 'Izin Pulang Awal', 'Sakit di UKS'] as const).map((jenis) => (
                    <button
                      key={jenis}
                      type="button"
                      onClick={() => setJenisKejadian(jenis)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                        jenisKejadian === jenis
                          ? 'bg-[#0F172A] text-white border-[#0F172A]'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {jenis}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">Alasan / Keterangan *</label>
                <textarea
                  rows={2}
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  placeholder="Contoh: Terlambat 10 menit karena ban sepeda bocor..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">Tindakan Petugas</label>
                <input
                  type="text"
                  value={tindakan}
                  onChange={(e) => setTindakan(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-white text-sm font-semibold cursor-pointer"
              >
                Simpan & Teruskan ke Wali Kelas + Orang Tua
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
            <h2 className="text-lg font-bold text-[#0F172A] mb-4">
              Catatan Piket Siswa Hari Ini
            </h2>
            <div className="space-y-3">
              {piketLogs.map((log) => {
                const st = siswa.find((s) => s.id === log.siswa_id);
                const kl = kelas.find((k) => k.id === log.kelas_id);
                return (
                  <div
                    key={log.id}
                    className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                        <span className="font-mono-num font-semibold text-slate-700">
                          {formatTanggalId(log.tanggal)} · {log.waktu}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Kelas {kl?.nama_kelas ?? '-'}</span>
                      </div>
                      <h3 className="text-base font-bold text-[#0F172A]">
                        {st?.nama_lengkap ?? '-'}
                      </h3>
                      <p className="text-sm text-slate-700 mt-1">{log.keterangan}</p>
                      <p className="text-xs text-slate-500 mt-1">Tindakan: {log.tindakan}</p>
                    </div>
                    <StatusBadge label={log.jenis_kejadian} tone="amber" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'tamu' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
            <h2 className="text-lg font-bold text-[#0F172A] mb-4">Catat Tamu Baru</h2>
            <form onSubmit={handleSubmitTamu} className="space-y-4">
              <input
                type="text"
                value={namaTamu}
                onChange={(e) => setNamaTamu(e.target.value)}
                placeholder="Nama Lengkap Tamu *"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="text"
                value={instansiTamu}
                onChange={(e) => setInstansiTamu(e.target.value)}
                placeholder="Asal Instansi / Wali Murid"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="text"
                value={bertemuDengan}
                onChange={(e) => setBertemuDengan(e.target.value)}
                placeholder="Bertemu dengan..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <textarea
                rows={2}
                value={keperluanTamu}
                onChange={(e) => setKeperluanTamu(e.target.value)}
                placeholder="Keperluan kunjungan *"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-white text-sm font-semibold cursor-pointer"
              >
                Simpan ke Buku Tamu
              </button>
            </form>
          </div>
          <div className="lg:col-span-7 bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
            <h2 className="text-lg font-bold text-[#0F172A] mb-4">Daftar Kunjungan Tamu</h2>
            <div className="divide-y divide-slate-100">
              {bukuTamu.map((t) => (
                <div key={t.id} className="py-3">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{t.instansi}</span>
                    <span className="font-mono-num">
                      {formatTanggalId(t.tanggal)} · {t.waktu}
                    </span>
                  </div>
                  <p className="font-bold text-[#0F172A] text-sm mt-0.5">{t.nama_tamu}</p>
                  <p className="text-sm text-slate-700 mt-0.5">{t.keperluan}</p>
                  <p className="text-xs text-slate-500 mt-1">Menemui: {t.bertemu_dengan}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'pengganti' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
            <h2 className="text-lg font-bold text-[#0F172A] mb-4">
              Tugaskan Guru Pengganti
            </h2>
            <form onSubmit={handleSubmitGuruPengganti} className="space-y-3">
              <div>
                <label className="block text-sm font-semibold mb-1">Guru Berhalangan</label>
                <select
                  value={guruBerhalangan}
                  onChange={(e) => setGuruBerhalangan(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                >
                  {profiles.map((g) => (
                    <option key={g.id} value={g.nama}>
                      {g.nama} ({g.status_kehadiran_hari_ini})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Guru Pengganti</label>
                <select
                  value={guruPenggantiNama}
                  onChange={(e) => setGuruPenggantiNama(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                >
                  {profiles.map((g) => (
                    <option key={g.id} value={g.nama}>
                      {g.nama}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={gpKelasId}
                  onChange={(e) => setGpKelasId(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                >
                  {kelas.map((k) => (
                    <option key={k.id} value={k.id}>
                      Kelas {k.nama_kelas}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={gpMapel}
                  onChange={(e) => setGpMapel(e.target.value)}
                  placeholder="Mata Pelajaran"
                  className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <input
                type="text"
                value={gpJam}
                onChange={(e) => setGpJam(e.target.value)}
                placeholder="Jam ke-"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <textarea
                rows={2}
                value={gpTugas}
                onChange={(e) => setGpTugas(e.target.value)}
                placeholder="Tugas / Materi kelas pengganti *"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#0F172A] text-white text-sm font-semibold cursor-pointer"
              >
                Simpan Penugasan Pengganti
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
            <h2 className="text-lg font-bold text-[#0F172A] mb-4">
              Daftar Guru Pengganti Hari Ini
            </h2>
            <div className="space-y-3">
              {guruPengganti.map((gp) => (
                <div
                  key={gp.id}
                  className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1"
                >
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>
                      Kelas {kelas.find((k) => k.id === gp.kelas_id)?.nama_kelas ?? '-'} ·{' '}
                      {gp.mapel_nama} ({gp.jam_ke})
                    </span>
                    <span className="tabular-nums">{formatTanggalId(gp.tanggal)}</span>
                  </div>
                  <p className="text-sm font-bold text-[#0F172A]">
                    Pengganti: {gp.guru_pengganti}
                  </p>
                  <p className="text-xs text-slate-600">Menggantikan: {gp.guru_berhalangan}</p>
                  <p className="text-sm text-slate-700 pt-1">Tugas: {gp.tugas_materi}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
