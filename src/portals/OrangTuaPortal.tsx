import React, { useState } from 'react';
import { BookOpen, CalendarCheck2, FileDown, Home } from 'lucide-react';
import { RaporPrintModal } from '../components/RaporPrintModal';
import { getToneForAbsensi, StatusBadge } from '../components/ui/StatusBadge';
import { TODAY_ISO } from '../data/seedData';
import { useSimm } from '../context/SimmContext';
import { formatTanggalId } from '../utils/helpers';

export const OrangTuaPortal: React.FC = () => {
  const { siswa, kelas, absensi, piketLogs, jadwal, mapel, nilai, catatanRapor, profiles } =
    useSimm();

  const siswaPilihanList = siswa.filter((s) => s.kelas_id === 'k-4a');
  const [selectedSiswaId, setSelectedSiswaId] = useState<string>(
    siswaPilihanList[0]?.id ?? 's-4a-1'
  );
  const [activeTab, setActiveTab] = useState<'beranda' | 'absensi' | 'rapor'>('beranda');
  const [showPrintModal, setShowPrintModal] = useState(false);

  const anak = siswa.find((s) => s.id === selectedSiswaId) ?? siswa[0];
  const kelasAnak = kelas.find((k) => k.id === anak?.kelas_id);
  const waliKelas = profiles.find((p) => p.id === kelasAnak?.wali_kelas_id);

  const absenHariIni = absensi.find(
    (a) => a.tanggal === TODAY_ISO && a.siswa_id === anak?.id
  );
  const piketHariIni = piketLogs.filter(
    (p) => p.tanggal === TODAY_ISO && p.siswa_id === anak?.id
  );
  const riwayatAbsen = absensi
    .filter((a) => a.siswa_id === anak?.id)
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  // Jadwal pelajaran besok (hari Selasa karena hari ini Senin, 30 Nov 2026)
  const jadwalBesok = jadwal
    .filter((j) => j.kelas_id === anak?.kelas_id && j.hari === 'Selasa')
    .sort((a, b) => a.jam_ke - b.jam_ke);

  const nilaiAnak = mapel.map((m) => {
    const n = nilai.find((item) => item.siswa_id === anak?.id && item.mapel_id === m.id);
    return { mapel: m, nilai: n };
  });

  const catatan = catatanRapor.find((c) => c.siswa_id === anak?.id);

  return (
    <div className="min-h-[calc(100vh-52px)] bg-[#F8FAFC] pb-24">
      <div className="max-w-xl mx-auto px-4 pt-6 space-y-5">
        {/* Header & Pemilih Anak (untuk pengujian koneksi Guru Piket) */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-emerald-700">
              Portal Wali Murid · Kelas {kelasAnak?.nama_kelas ?? '-'}
            </p>
            <h1 className="text-lg font-bold text-[#0F172A]">{anak?.nama_lengkap}</h1>
            <p className="text-xs text-slate-500">
              Wali Kelas: {waliKelas?.nama ?? '-'}
            </p>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Pratinjau Data Anak:
            </label>
            <select
              value={selectedSiswaId}
              onChange={(e) => setSelectedSiswaId(e.target.value)}
              className="w-full sm:w-auto px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
            >
              {siswaPilihanList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama_lengkap}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* TAB 1: BERANDA ANAK */}
        {activeTab === 'beranda' && (
          <div className="space-y-4">
            {/* Kartu Besar Status Kehadiran Hari Ini */}
            <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
              <div className="flex items-center justify-between gap-3 mb-3">
                <span className="text-xs font-semibold text-slate-500 tabular-nums">
                  Status Kehadiran · {formatTanggalId(TODAY_ISO)}
                </span>
                <StatusBadge
                  label={absenHariIni?.status ?? 'Belum Tercatat'}
                  tone={getToneForAbsensi(absenHariIni?.status ?? '')}
                />
              </div>

              <h2 className="text-2xl font-bold text-[#0F172A]">
                {absenHariIni?.status === 'Hadir'
                  ? 'Ananda Hadir di Madrasah'
                  : absenHariIni?.status === 'Terlambat'
                    ? 'Ananda Tercatat Terlambat Masuk'
                    : absenHariIni?.status === 'Sakit'
                      ? 'Ananda Sedang Istirahat / Sakit'
                      : absenHariIni?.status === 'Izin'
                        ? 'Ananda Izin Tidak Masuk / Pulang Awal'
                        : 'Menunggu Pembaruan Wali Kelas'}
              </h2>
              <p className="text-sm text-slate-600 mt-1.5">
                {absenHariIni?.catatan
                  ? absenHariIni.catatan
                  : 'Ananda mengikuti kegiatan belajar mengajar di kelas dengan tertib.'}
              </p>

              {/* Notifikasi Real-Time dari Guru Piket bila ada */}
              {piketHariIni.length > 0 && (
                <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-1">
                  <p className="text-xs font-bold text-amber-900">
                    Catatan Langsung Guru Piket Hari Ini
                  </p>
                  {piketHariIni.map((pk) => (
                    <div key={pk.id} className="text-sm text-amber-950">
                      <p className="font-semibold">
                        {pk.jenis_kejadian} (Pukul {pk.waktu})
                      </p>
                      <p className="text-xs text-amber-900 mt-0.5">{pk.keterangan}</p>
                      <p className="text-xs text-amber-800 mt-0.5">Tindakan: {pk.tindakan}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Kartu Jadwal Pelajaran Besok (Persiapan Buku Malam Ini) */}
            <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
              <h3 className="text-base font-bold text-[#0F172A] mb-1">
                Jadwal Pelajaran Besok (Selasa)
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Panduan menyiapkan buku pelajaran dan seragam anak malam ini
              </p>

              <div className="divide-y divide-slate-100">
                {jadwalBesok.map((j) => {
                  const mp = mapel.find((m) => m.id === j.mapel_id);
                  return (
                    <div key={j.id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-[#0F172A] text-[15px]">
                          {mp?.nama_mapel ?? '-'}
                        </p>
                        <p className="text-xs text-slate-500">Jam ke-{j.jam_ke}</p>
                      </div>
                      <span className="text-xs font-mono-num font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md">
                        {j.waktu}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: RIWAYAT ABSENSI */}
        {activeTab === 'absensi' && (
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
            <h2 className="text-lg font-bold text-[#0F172A] mb-1">Riwayat Kehadiran Siswa</h2>
            <p className="text-xs text-slate-500 mb-4">
              Catatan kehadiran harian yang diisi oleh Wali Kelas & Guru Piket
            </p>
            <div className="divide-y divide-slate-100">
              {riwayatAbsen.map((item) => (
                <div key={item.id} className="py-3.5 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-sm text-[#0F172A] tabular-nums">
                      {formatTanggalId(item.tanggal)}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {item.catatan ? item.catatan : `Dicatat oleh ${item.sumber}`}
                    </p>
                  </div>
                  <StatusBadge label={item.status} tone={getToneForAbsensi(item.status)} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: HASIL BELAJAR & UNDUH E-RAPOR PDF */}
        {activeTab === 'rapor' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">E-Rapor Semester Ganjil</h2>
                <p className="text-xs text-slate-500">
                  Tahun Ajaran 2026/2027 · Kelas {kelasAnak?.nama_kelas ?? '-'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPrintModal(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                <FileDown className="w-4 h-4" />
                <span>Unduh E-Rapor PDF</span>
              </button>
            </div>

            {catatan && (
              <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-5">
                <p className="text-xs font-semibold text-emerald-700 mb-1">
                  Catatan Apresiasi Wali Kelas
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {catatan.catatan_wali_kelas}
                </p>
              </div>
            )}

            <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
              <h3 className="text-base font-bold text-[#0F172A] mb-3">
                Daftar Nilai Mata Pelajaran
              </h3>
              <div className="divide-y divide-slate-100">
                {nilaiAnak.map((row) => (
                  <div key={row.mapel.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-sm text-[#0F172A]">
                        {row.mapel.nama_mapel}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        KKM {row.mapel.kkm}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-base font-bold font-mono-num text-[#0F172A]">
                        {row.nilai?.nilai_akhir ?? '-'}
                      </span>
                      <StatusBadge
                        label={row.nilai?.predikat ?? '-'}
                        tone={
                          (row.nilai?.nilai_akhir ?? 0) >= row.mapel.kkm ? 'emerald' : 'amber'
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3 Tab Navigasi Bawah Mobile-First */}
      <nav className="no-print fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-[#E2E8F0]">
        <div className="max-w-xl mx-auto grid grid-cols-3">
          <button
            type="button"
            onClick={() => setActiveTab('beranda')}
            className={`flex flex-col items-center justify-center py-2.5 gap-1 text-xs font-semibold cursor-pointer ${
              activeTab === 'beranda' ? 'text-emerald-700' : 'text-slate-500 hover:text-[#0F172A]'
            }`}
          >
            <Home className="w-5 h-5" />
            <span>Beranda Anak</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('absensi')}
            className={`flex flex-col items-center justify-center py-2.5 gap-1 text-xs font-semibold cursor-pointer ${
              activeTab === 'absensi' ? 'text-emerald-700' : 'text-slate-500 hover:text-[#0F172A]'
            }`}
          >
            <CalendarCheck2 className="w-5 h-5" />
            <span>Riwayat Absensi</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('rapor')}
            className={`flex flex-col items-center justify-center py-2.5 gap-1 text-xs font-semibold cursor-pointer ${
              activeTab === 'rapor' ? 'text-emerald-700' : 'text-slate-500 hover:text-[#0F172A]'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span>Hasil Belajar</span>
          </button>
        </div>
      </nav>

      {showPrintModal && anak && (
        <RaporPrintModal siswaId={anak.id} onClose={() => setShowPrintModal(false)} />
      )}
    </div>
  );
};
