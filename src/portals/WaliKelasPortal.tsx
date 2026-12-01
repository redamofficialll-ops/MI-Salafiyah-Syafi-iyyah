import React, { useEffect, useState } from 'react';
import { CheckCheck, Download, Printer, Save } from 'lucide-react';
import { RaporPrintModal } from '../components/RaporPrintModal';
import { getToneForAbsensi, StatusBadge } from '../components/ui/StatusBadge';
import { TEMPLAT_CATATAN_ISLAMI, TODAY_ISO } from '../data/seedData';
import { useSimm } from '../context/SimmContext';
import { EkskulSiswa, StatusAbsensi } from '../types/simm';
import { downloadCsvFile, formatTanggalId } from '../utils/helpers';

export const WaliKelasPortal: React.FC = () => {
  const {
    kelas,
    siswa,
    profiles,
    absensi,
    mapel,
    nilai,
    catatanRapor,
    tandaiSemuaHadir,
    setAbsensiSiswa,
    simpanCatatanRapor,
    showToast,
  } = useSimm();

  const [selectedKelasId, setSelectedKelasId] = useState<string>('k-4a');
  const [tab, setTab] = useState<'absensi' | 'rapor'>('absensi');
  const [printSiswaId, setPrintSiswaId] = useState<string | null>(null);

  const rombel = kelas.find((k) => k.id === selectedKelasId) ?? kelas[0];
  const wali = profiles.find((p) => p.id === rombel?.wali_kelas_id);
  const siswaRombel = siswa.filter(
    (s) => s.kelas_id === selectedKelasId && s.status_aktif === 'Aktif'
  );

  // State untuk form catatan & ekskul rapor
  const [raporSiswaId, setRaporSiswaId] = useState<string>(siswaRombel[0]?.id ?? 's-4a-1');
  const [catatanText, setCatatanText] = useState<string>('');
  const [ekskulList, setEkskulList] = useState<EkskulSiswa[]>([
    { nama: 'Tahfidz Al-Qur’an', predikat: 'Sangat Baik', keterangan: 'Lancar murojaah Juz 30' },
    { nama: 'Pramuka Siaga', predikat: 'Baik', keterangan: 'Aktif dalam kegiatan regu' },
    { nama: 'Hadroh', predikat: 'Baik', keterangan: 'Menguasai pukulan dasar' },
  ]);

  useEffect(() => {
    if (!siswaRombel.some((s) => s.id === raporSiswaId) && siswaRombel.length > 0) {
      setRaporSiswaId(siswaRombel[0].id);
    }
  }, [selectedKelasId, siswaRombel, raporSiswaId]);

  useEffect(() => {
    const existing = catatanRapor.find((c) => c.siswa_id === raporSiswaId);
    if (existing) {
      setCatatanText(existing.catatan_wali_kelas);
      if (existing.ekstrakurikuler.length > 0) {
        setEkskulList(existing.ekstrakurikuler);
      }
    } else {
      setCatatanText(TEMPLAT_CATATAN_ISLAMI[0]);
      setEkskulList([
        { nama: 'Tahfidz Al-Qur’an', predikat: 'Baik', keterangan: 'Aktif mengikuti setoran harian' },
        { nama: 'Pramuka Siaga', predikat: 'Baik', keterangan: 'Tertib mengikuti latihan mingguan' },
        { nama: 'Hadroh', predikat: 'Baik', keterangan: 'Berpartisipasi dalam seni Islami' },
      ]);
    }
  }, [raporSiswaId, catatanRapor]);

  // Hitung Leger & Peringkat Kelas
  const legerKelas = siswaRombel
    .map((s) => {
      const nilaiSiswa = nilai.filter((n) => n.siswa_id === s.id);
      const total = nilaiSiswa.reduce((sum, n) => sum + n.nilai_akhir, 0);
      const avg = nilaiSiswa.length > 0 ? total / nilaiSiswa.length : 0;
      return {
        siswa: s,
        jumlahMapel: nilaiSiswa.length,
        totalNilai: total,
        rataRata: avg,
      };
    })
    .sort((a, b) => b.rataRata - a.rataRata);

  const handleEksporAbsensiCsv = () => {
    const headers = ['NIS', 'Nama Siswa', 'Kelas', 'Tanggal', 'Status Kehadiran', 'Sumber', 'Catatan'];
    const rows = siswaRombel.map((s) => {
      const ab = absensi.find((a) => a.tanggal === TODAY_ISO && a.siswa_id === s.id);
      return [
        s.nis,
        s.nama_lengkap,
        rombel?.nama_kelas ?? '-',
        TODAY_ISO,
        ab?.status ?? 'Belum Diisi',
        ab?.sumber ?? '-',
        ab?.catatan ?? '',
      ];
    });
    downloadCsvFile(`Absensi_Kelas_${rombel?.nama_kelas ?? 'MI'}_${TODAY_ISO}.csv`, headers, rows);
    showToast('Rekap absensi kelas berhasil diunduh dalam format CSV.');
  };

  const handleSimpanRaporSiswa = (e: React.FormEvent) => {
    e.preventDefault();
    const rankIndex = legerKelas.findIndex((item) => item.siswa.id === raporSiswaId);
    simpanCatatanRapor({
      siswaId: raporSiswaId,
      kelasId: selectedKelasId,
      catatan_wali_kelas: catatanText,
      ekstrakurikuler: ekskulList,
      peringkat_kelas: rankIndex >= 0 ? rankIndex + 1 : undefined,
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header Wali Kelas */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-emerald-700">
            Ruang Wali Kelas · {wali?.nama ?? 'Wali Kelas'}
          </p>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Manajemen Rombel Kelas {rombel?.nama_kelas ?? ''} & E-Rapor
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-sm font-semibold text-slate-600">Pilih Rombel:</label>
          <select
            value={selectedKelasId}
            onChange={(e) => setSelectedKelasId(e.target.value)}
            className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-[#0F172A]"
          >
            {kelas.map((k) => (
              <option key={k.id} value={k.id}>
                Kelas {k.nama_kelas}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tab Navigasi */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] pb-3">
        <button
          type="button"
          onClick={() => setTab('absensi')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer ${
            tab === 'absensi'
              ? 'bg-[#10B981] text-white'
              : 'bg-white border border-[#E2E8F0] text-slate-700 hover:bg-slate-50'
          }`}
        >
          Absensi Harian 1-Klik
        </button>
        <button
          type="button"
          onClick={() => setTab('rapor')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer ${
            tab === 'rapor'
              ? 'bg-[#10B981] text-white'
              : 'bg-white border border-[#E2E8F0] text-slate-700 hover:bg-slate-50'
          }`}
        >
          Perwalian, Leger & Cetak E-Rapor A4
        </button>
      </div>

      {/* TAB 1: ABSENSI HARIAN 1-KLIK */}
      {tab === 'absensi' && (
        <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm overflow-hidden">
          <div className="p-5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">
                Daftar Hadir Siswa — {formatTanggalId(TODAY_ISO)}
              </h2>
              <p className="text-sm text-slate-500">
                Status siswa yang dicatat terlambat/izin/sakit oleh Guru Piket otomatis dipertahankan.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => tandaiSemuaHadir(selectedKelasId, TODAY_ISO)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-white text-sm font-semibold cursor-pointer"
              >
                <CheckCheck className="w-4 h-4" />
                <span>Tandai Semua Hadir</span>
              </button>
              <button
                type="button"
                onClick={handleEksporAbsensiCsv}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-[#0F172A] cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Unduh Laporan CSV</span>
              </button>
            </div>
          </div>

          {siswaRombel.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Belum ada siswa aktif terdaftar pada Kelas {rombel?.nama_kelas}.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-[#E2E8F0] text-xs text-slate-600">
                    <th className="py-3 px-4 font-semibold w-12">No</th>
                    <th className="py-3 px-4 font-semibold">NIS</th>
                    <th className="py-3 px-4 font-semibold">Nama Lengkap Siswa</th>
                    <th className="py-3 px-4 font-semibold">Status Hari Ini</th>
                    <th className="py-3 px-4 font-semibold">Keterangan / Sumber</th>
                    <th className="py-3 px-4 font-semibold text-right">Ubah Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {siswaRombel.map((s, idx) => {
                    const ab = absensi.find(
                      (a) => a.tanggal === TODAY_ISO && a.siswa_id === s.id
                    );
                    const totalHadirBulan = absensi.filter(
                      (a) => a.siswa_id === s.id && (a.status === 'Hadir' || a.status === 'Terlambat')
                    ).length;
                    const totalRekam = absensi.filter((a) => a.siswa_id === s.id).length;

                    return (
                      <tr key={s.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 tabular-nums text-slate-500">{idx + 1}</td>
                        <td className="py-3 px-4 font-mono-num text-xs">{s.nis}</td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#0F172A]">{s.nama_lengkap}</p>
                          <p className="text-xs text-slate-500 tabular-nums">
                            Rekap masuk: {totalHadirBulan}/{totalRekam || 1} hari tercatat
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge
                            label={ab?.status ?? 'Belum Diisi'}
                            tone={getToneForAbsensi(ab?.status ?? '')}
                          />
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-600">
                          {ab?.sumber === 'Guru Piket' ? (
                            <span className="font-semibold text-amber-800">
                              Sinkron Guru Piket: {ab.catatan}
                            </span>
                          ) : (
                            ab?.catatan || 'Tercatat oleh Wali Kelas'
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <select
                            value={ab?.status ?? 'Hadir'}
                            onChange={(e) =>
                              setAbsensiSiswa(
                                s.id,
                                selectedKelasId,
                                e.target.value as StatusAbsensi,
                                TODAY_ISO
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
                          >
                            <option value="Hadir">Hadir</option>
                            <option value="Terlambat">Terlambat</option>
                            <option value="Sakit">Sakit</option>
                            <option value="Izin">Izin</option>
                            <option value="Alpha">Alpha</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PERWALIAN, LEGER & CETAK E-RAPOR A4 */}
      {tab === 'rapor' && (
        <div className="space-y-6">
          {/* Status Kirim Nilai Dari Guru Mapel */}
          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
            <h2 className="text-lg font-bold text-[#0F172A] mb-1">
              Status Kirim Nilai dari Guru Mata Pelajaran
            </h2>
            <p className="text-sm text-slate-500 mb-4">
              Pantau mata pelajaran yang sudah final dikirim ke Wali Kelas untuk pencetakan E-Rapor.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {mapel.map((m) => {
                const sudahKirim = nilai.some(
                  (n) =>
                    n.kelas_id === selectedKelasId &&
                    n.mapel_id === m.id &&
                    n.status_kirim === 'Terkirim ke Wali Kelas'
                );
                const guru = profiles.find((g) => g.id === m.guru_pengampu_id);
                return (
                  <div
                    key={m.id}
                    className="p-3.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#0F172A]">{m.nama_mapel}</p>
                      <p className="text-xs text-slate-500 truncate">{guru?.nama ?? '-'}</p>
                    </div>
                    <div>
                      <StatusBadge
                        label={sudahKirim ? 'Sudah Dikirim' : 'Menunggu Guru'}
                        tone={sudahKirim ? 'emerald' : 'amber'}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Form Catatan Islami & Ekskul */}
            <div className="lg:col-span-7 bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#0F172A]">
                    Pengisian Catatan Rapor & Ekstrakurikuler
                  </h2>
                </div>
                {raporSiswaId && (
                  <button
                    type="button"
                    onClick={() => setPrintSiswaId(raporSiswaId)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Pratinjau & Cetak E-Rapor A4</span>
                  </button>
                )}
              </div>

              {siswaRombel.length === 0 ? (
                <p className="text-sm text-slate-500">Pilih kelas yang memiliki siswa aktif.</p>
              ) : (
                <form onSubmit={handleSimpanRaporSiswa} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold mb-1">Pilih Siswa</label>
                    <select
                      value={raporSiswaId}
                      onChange={(e) => setRaporSiswaId(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold"
                    >
                      {siswaRombel.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.nama_lengkap} (NIS {s.nis})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-1.5">
                      Pilih Templat Motivasi Islami (Opsional)
                    </label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {TEMPLAT_CATATAN_ISLAMI.map((tpl, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setCatatanText(tpl)}
                          className="px-3 py-1 rounded-lg border border-slate-300 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 text-xs font-medium text-slate-700 cursor-pointer"
                        >
                          Templat {idx + 1}
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={3}
                      value={catatanText}
                      onChange={(e) => setCatatanText(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      Nilai Ekstrakurikuler (Pramuka, Tahfidz, Hadroh)
                    </label>
                    <div className="space-y-2.5">
                      {ekskulList.map((eks, i) => (
                        <div
                          key={i}
                          className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]"
                        >
                          <input
                            type="text"
                            value={eks.nama}
                            onChange={(e) => {
                              const next = [...ekskulList];
                              next[i] = { ...next[i], nama: e.target.value };
                              setEkskulList(next);
                            }}
                            className="sm:col-span-4 px-2.5 py-1.5 rounded border border-slate-300 bg-white text-xs font-semibold"
                          />
                          <select
                            value={eks.predikat}
                            onChange={(e) => {
                              const next = [...ekskulList];
                              next[i] = {
                                ...next[i],
                                predikat: e.target.value as 'Sangat Baik' | 'Baik' | 'Cukup',
                              };
                              setEkskulList(next);
                            }}
                            className="sm:col-span-3 px-2.5 py-1.5 rounded border border-slate-300 bg-white text-xs font-semibold"
                          >
                            <option value="Sangat Baik">Sangat Baik</option>
                            <option value="Baik">Baik</option>
                            <option value="Cukup">Cukup</option>
                          </select>
                          <input
                            type="text"
                            value={eks.keterangan}
                            onChange={(e) => {
                              const next = [...ekskulList];
                              next[i] = { ...next[i], keterangan: e.target.value };
                              setEkskulList(next);
                            }}
                            className="sm:col-span-5 px-2.5 py-1.5 rounded border border-slate-300 bg-white text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-white text-sm font-semibold cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>Simpan Perubahan</span>
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Leger Peringkat Kelas */}
            <div className="lg:col-span-5 bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
              <h2 className="text-lg font-bold text-[#0F172A] mb-1">
                Leger & Peringkat Kelas {rombel?.nama_kelas}
              </h2>
              <p className="text-sm text-slate-500 mb-4">
                Klik nama siswa untuk langsung mencetak E-Rapor A4.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-[#E2E8F0] text-xs text-slate-600">
                      <th className="py-2.5 px-3 font-semibold">Peringkat</th>
                      <th className="py-2.5 px-3 font-semibold">Nama Siswa</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Rata-Rata</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Rapor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {legerKelas.map((row, idx) => (
                      <tr key={row.siswa.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-bold tabular-nums text-[#0F172A]">
                          #{idx + 1}
                        </td>
                        <td className="py-2.5 px-3 font-medium text-[#0F172A]">
                          {row.siswa.nama_lengkap}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-num font-semibold">
                          {row.rataRata.toFixed(1)}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => setPrintSiswaId(row.siswa.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Cetak</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {printSiswaId && (
        <RaporPrintModal siswaId={printSiswaId} onClose={() => setPrintSiswaId(null)} />
      )}
    </div>
  );
};
