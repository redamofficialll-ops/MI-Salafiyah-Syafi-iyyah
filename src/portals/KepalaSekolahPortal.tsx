import React from 'react';
import { BarChart3, CheckCircle2, ClipboardList, Users } from 'lucide-react';
import { getToneForPpdb, StatusBadge } from '../components/ui/StatusBadge';
import { TODAY_ISO } from '../data/seedData';
import { useSimm } from '../context/SimmContext';
import { formatRupiah, formatTanggalId } from '../utils/helpers';

export const KepalaSekolahPortal: React.FC = () => {
  const {
    sekolahInfo,
    siswa,
    profiles,
    absensi,
    ppdbGelombang,
    ppdbPendaftar,
    kelas,
    mapel,
    nilai,
    piketLogs,
    kas,
    setActiveRole,
  } = useSimm();

  const activeStudents = siswa.filter((s) => s.status_aktif === 'Aktif');
  const todayAbsensi = absensi.filter((a) => a.tanggal === TODAY_ISO);
  const hadirCount = todayAbsensi.filter(
    (a) => a.status === 'Hadir' || a.status === 'Terlambat'
  ).length;
  const studentPresencePct =
    todayAbsensi.length > 0 ? Math.round((hadirCount / todayAbsensi.length) * 100) : 100;

  const gtkHadir = profiles.filter((g) => g.status_kehadiran_hari_ini === 'Hadir').length;
  const gtkPct = profiles.length > 0 ? Math.round((gtkHadir / profiles.length) * 100) : 0;

  const totalPemasukan = kas
    .filter((k) => k.kategori === 'Pemasukan')
    .reduce((sum, item) => sum + item.nominal, 0);
  const totalPengeluaran = kas
    .filter((k) => k.kategori === 'Pengeluaran')
    .reduce((sum, item) => sum + item.nominal, 0);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header Ringkas */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-sky-700">
            Dasbor Pimpinan · {formatTanggalId(TODAY_ISO)}
          </p>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Ringkasan Eksekutif {sekolahInfo.nama_madrasah}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveRole('tata_usaha')}
            className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-[#0F172A] cursor-pointer"
          >
            Update Konten Aplikasi &amp; TU
          </button>
          <button
            type="button"
            onClick={() => setActiveRole('wali_kelas')}
            className="px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer"
          >
            Pantau E-Rapor Kelas
          </button>
        </div>
      </div>

      {/* 4 Kartu KPI Utama */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-5">
          <div className="flex items-center justify-between text-slate-500 text-sm mb-2">
            <span>Kehadiran Siswa Hari Ini</span>
            <Users className="w-4 h-4 text-sky-700" />
          </div>
          <p className="text-3xl font-bold text-[#0F172A] tabular-nums">{studentPresencePct}%</p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {hadirCount} dari {todayAbsensi.length} siswa tercatat masuk · {activeStudents.length} total siswa aktif
          </p>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-5">
          <div className="flex items-center justify-between text-slate-500 text-sm mb-2">
            <span>Kehadiran Guru & Tendik</span>
            <CheckCircle2 className="w-4 h-4 text-sky-700" />
          </div>
          <p className="text-3xl font-bold text-[#0F172A] tabular-nums">{gtkPct}%</p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {gtkHadir} dari {profiles.length} GTK hadir mengajar
          </p>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-5">
          <div className="flex items-center justify-between text-slate-500 text-sm mb-2">
            <span>Pendaftar SPMB Masuk</span>
            <ClipboardList className="w-4 h-4 text-sky-700" />
          </div>
          <p className="text-3xl font-bold text-[#0F172A] tabular-nums">
            {ppdbPendaftar.length} Calon
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {
              ppdbPendaftar.filter(
                (p) => p.status_seleksi === 'Diterima' || p.status_seleksi === 'Sudah Masuk Kelas'
              ).length
            }{' '}
            diterima ·{' '}
            {ppdbPendaftar.filter((p) => p.status_seleksi === 'Menunggu Verifikasi').length} menunggu
            verifikasi
          </p>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-5">
          <div className="flex items-center justify-between text-slate-500 text-sm mb-2">
            <span>Saldo Kas Administrasi</span>
            <BarChart3 className="w-4 h-4 text-sky-700" />
          </div>
          <p className="text-2xl font-bold text-[#0F172A] tabular-nums">
            {formatRupiah(totalPemasukan - totalPengeluaran)}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            Masuk {formatRupiah(totalPemasukan)} · Keluar {formatRupiah(totalPengeluaran)}
          </p>
        </div>
      </div>

      {/* Progres E-Rapor Kelas 1A-6B & Rekap SPMB per Gelombang */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
          <h2 className="text-lg font-bold text-[#0F172A] mb-1">
            Progres Kelengkapan Nilai E-Rapor Tiap Kelas (1A–6B)
          </h2>
          <p className="text-sm text-slate-500 mb-5">
            Persentase mata pelajaran yang sudah dikirim oleh Guru Mapel ke Wali Kelas
          </p>

          <div className="space-y-3">
            {kelas.map((k) => {
              const siswaDiKelas = activeStudents.filter((s) => s.kelas_id === k.id);
              const totalSlotMapel = mapel.length;
              const mapelTerkirim = mapel.filter((m) =>
                nilai.some(
                  (n) =>
                    n.kelas_id === k.id &&
                    n.mapel_id === m.id &&
                    n.status_kirim === 'Terkirim ke Wali Kelas'
                )
              ).length;
              const pct =
                siswaDiKelas.length > 0 ? Math.round((mapelTerkirim / totalSlotMapel) * 100) : 0;

              return (
                <div key={k.id} className="grid grid-cols-12 items-center gap-3 text-sm">
                  <div className="col-span-3 sm:col-span-2 font-semibold text-[#0F172A]">
                    Kelas {k.nama_kelas}
                  </div>
                  <div className="col-span-6 sm:col-span-7">
                    <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          pct >= 80 ? 'bg-[#0EA5E9]' : pct > 0 ? 'bg-amber-500' : 'bg-slate-300'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  <div className="col-span-3 text-right tabular-nums text-xs font-semibold text-slate-700">
                    {mapelTerkirim}/{totalSlotMapel} mapel ({pct}%)
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
            <h2 className="text-lg font-bold text-[#0F172A] mb-4">
              Rekap Pendaftar SPMB per Gelombang
            </h2>
            <div className="space-y-3">
              {ppdbGelombang.map((g) => {
                const count = ppdbPendaftar.filter((p) => p.gelombang_id === g.id).length;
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
                    className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] hover:border-sky-300 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={fallbackImg}
                        alt={g.nama}
                        className="w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0 shadow-2xs"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-sky-800">
                            {g.kode}
                          </span>
                          <p className="text-sm font-semibold text-[#0F172A] truncate">{g.nama}</p>
                        </div>
                        <p className="text-xs text-slate-500 tabular-nums">
                          Kuota {g.kuota_total} kursi · Status: <span className="font-medium text-slate-700">{g.status}</span>
                        </p>
                      </div>
                    </div>
                    <span className="text-sm sm:text-base font-bold text-sky-700 tabular-nums shrink-0">
                      {count} pendaftar
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
            <h2 className="text-lg font-bold text-[#0F172A] mb-3">
              Laporan Piket Harian Terbaru
            </h2>
            {piketLogs.filter((l) => l.tanggal === TODAY_ISO).length === 0 ? (
              <p className="text-sm text-slate-500">Tidak ada kejadian piket hari ini.</p>
            ) : (
              <div className="space-y-2.5">
                {piketLogs
                  .filter((l) => l.tanggal === TODAY_ISO)
                  .slice(0, 4)
                  .map((log) => {
                    const st = siswa.find((s) => s.id === log.siswa_id);
                    const kl = kelas.find((k) => k.id === log.kelas_id);
                    return (
                      <div
                        key={log.id}
                        className="flex items-start justify-between gap-3 py-2 border-b border-slate-100 last:border-0 text-sm"
                      >
                        <div>
                          <p className="font-semibold text-[#0F172A]">
                            {st?.nama_lengkap ?? '-'} (Kelas {kl?.nama_kelas ?? '-'})
                          </p>
                          <p className="text-xs text-slate-600">{log.keterangan}</p>
                        </div>
                        <StatusBadge
                          label={log.jenis_kejadian}
                          tone={getToneForPpdb('Menunggu Verifikasi')}
                        />
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
