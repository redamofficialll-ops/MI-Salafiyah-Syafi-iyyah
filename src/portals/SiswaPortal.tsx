import React from 'react';
import { Award, Clock } from 'lucide-react';
import { StatusBadge } from '../components/ui/StatusBadge';
import { TODAY_ISO } from '../data/seedData';
import { useSimm } from '../context/SimmContext';
import { formatTanggalId } from '../utils/helpers';

export const SiswaPortal: React.FC = () => {
  const { siswa, kelas, jadwal, mapel, nilai, absensi, catatanRapor, profiles } = useSimm();

  const student = siswa.find((s) => s.id === 's-4a-1') ?? siswa[0];
  const studentClass = kelas.find((k) => k.id === student?.kelas_id);
  const waliKelas = profiles.find((p) => p.id === studentClass?.wali_kelas_id);

  const jadwalHariIni = jadwal
    .filter((j) => j.kelas_id === student?.kelas_id && j.hari === 'Senin')
    .sort((a, b) => a.jam_ke - b.jam_ke);

  const absenSiswa = absensi.filter((a) => a.siswa_id === student?.id);
  const hadirTotal = absenSiswa.filter(
    (a) => a.status === 'Hadir' || a.status === 'Terlambat'
  ).length;
  const kehadiranPct =
    absenSiswa.length > 0 ? Math.round((hadirTotal / absenSiswa.length) * 100) : 100;

  const nilaiSaya = mapel.map((m) => ({
    mapel: m,
    nilai: nilai.find((n) => n.siswa_id === student?.id && n.mapel_id === m.id),
  }));

  const catatan = catatanRapor.find((c) => c.siswa_id === student?.id);

  // Lingkaran SVG persentase kehadiran
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (kehadiranPct / 100) * circumference;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header Profil Siswa */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-emerald-700">
            Portal Belajar Siswa · {formatTanggalId(TODAY_ISO)}
          </p>
          <h1 className="text-2xl font-bold text-[#0F172A] mt-0.5">
            Assalamu’alaikum, {student?.nama_lengkap}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Kelas {studentClass?.nama_kelas ?? '-'} · NIS{' '}
            <span className="font-mono-num">{student?.nis}</span> · Wali Kelas:{' '}
            {waliKelas?.nama ?? '-'}
          </p>
        </div>

        <div className="flex items-center gap-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-5 py-3">
          <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r={radius}
                stroke="#E2E8F0"
                strokeWidth="8"
                fill="none"
              />
              <circle
                cx="50"
                cy="50"
                r={radius}
                stroke="#10B981"
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
              />
            </svg>
            <span className="absolute text-lg font-bold font-mono-num text-[#0F172A]">
              {kehadiranPct}%
            </span>
          </div>
          <div>
            <p className="text-sm font-bold text-[#0F172A]">Kehadiran Pribadi</p>
            <p className="text-xs text-slate-500 tabular-nums">
              {hadirTotal} dari {absenSiswa.length} hari tercatat hadir
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Timeline Jadwal Hari Ini */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-emerald-700" />
              <h2 className="text-lg font-bold text-[#0F172A]">Jadwal Pelajaran Hari Ini (Senin)</h2>
            </div>

            <div className="space-y-4">
              {jadwalHariIni.map((j, index) => {
                const mp = mapel.find((m) => m.id === j.mapel_id);
                const gr = profiles.find((g) => g.id === j.guru_id);
                return (
                  <div
                    key={j.id}
                    className="flex items-start gap-3.5 pb-4 border-b border-slate-100 last:border-0 last:pb-0"
                  >
                    <div className="w-7 h-7 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center justify-center text-xs font-bold tabular-nums shrink-0 mt-0.5">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-mono-num font-semibold text-emerald-700">
                        {j.waktu}
                      </p>
                      <h3 className="text-base font-bold text-[#0F172A]">
                        {mp?.nama_mapel ?? '-'}
                      </h3>
                      <p className="text-xs text-slate-500">{gr?.nama ?? '-'}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Catatan Apresiasi Wali Kelas */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
            <div className="flex items-center gap-2 mb-3">
              <Award className="w-5 h-5 text-emerald-700" />
              <h2 className="text-lg font-bold text-[#0F172A]">Pesan Apresiasi Wali Kelas</h2>
            </div>
            <p className="text-[15px] text-slate-700 leading-relaxed">
              {catatan?.catatan_wali_kelas ??
                'Terus semangat belajar, menjaga adab kepada guru dan orang tua, serta rajin beribadah.'}
            </p>
            {(catatan?.ekstrakurikuler ?? []).length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                <p className="text-xs font-semibold text-slate-500">Ekstrakurikuler yang Diikuti:</p>
                {catatan!.ekstrakurikuler.map((eks, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <span className="font-medium text-[#0F172A]">{eks.nama}</span>
                    <StatusBadge label={eks.predikat} tone="emerald" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Daftar Nilai Belajar */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
          <h2 className="text-lg font-bold text-[#0F172A] mb-1">Daftar Nilai Mata Pelajaran</h2>
          <p className="text-sm text-slate-500 mb-4">
            Nilai Harian, PTS, dan PAS Semester Ganjil Tahun Ajaran 2026/2027
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-[#E2E8F0] text-xs text-slate-600">
                  <th className="py-2.5 px-3 font-semibold">Mata Pelajaran</th>
                  <th className="py-2.5 px-3 font-semibold text-center">Harian</th>
                  <th className="py-2.5 px-3 font-semibold text-center">PTS</th>
                  <th className="py-2.5 px-3 font-semibold text-center">PAS</th>
                  <th className="py-2.5 px-3 font-semibold text-center">Akhir</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Predikat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {nilaiSaya.map((row) => (
                  <tr key={row.mapel.id} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-semibold text-[#0F172A]">
                      {row.mapel.nama_mapel}
                    </td>
                    <td className="py-3 px-3 text-center font-mono-num">
                      {row.nilai?.nilai_harian ?? '-'}
                    </td>
                    <td className="py-3 px-3 text-center font-mono-num">
                      {row.nilai?.nilai_pts ?? '-'}
                    </td>
                    <td className="py-3 px-3 text-center font-mono-num">
                      {row.nilai?.nilai_pas ?? '-'}
                    </td>
                    <td className="py-3 px-3 text-center font-mono-num font-bold text-[#0F172A]">
                      {row.nilai?.nilai_akhir ?? '-'}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <StatusBadge
                        label={row.nilai?.predikat ?? '-'}
                        tone={
                          (row.nilai?.nilai_akhir ?? 0) >= row.mapel.kkm ? 'emerald' : 'amber'
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
