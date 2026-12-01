import React, { useState } from 'react';
import { BookText, CalendarDays, Download, Send } from 'lucide-react';
import { StatusBadge } from '../components/ui/StatusBadge';
import { TODAY_ISO } from '../data/seedData';
import { useSimm } from '../context/SimmContext';
import {
  buatDeskripsiCapaian,
  downloadCsvFile,
  formatTanggalId,
  hitungNilaiAkhir,
  hitungPredikat,
} from '../utils/helpers';

export const GuruMapelPortal: React.FC = () => {
  const {
    profiles,
    mapel,
    kelas,
    siswa,
    jadwal,
    nilai,
    jurnal,
    simpanNilaiSiswa,
    kirimNilaiKeWaliKelas,
    tambahJurnal,
    showToast,
  } = useSimm();

  const [tab, setTab] = useState<'nilai' | 'jadwal' | 'jurnal'>('nilai');
  const [selectedGuruId, setSelectedGuruId] = useState<string>('gtk-6');
  const [selectedMapelId, setSelectedMapelId] = useState<string>('m-mtk');
  const [selectedKelasId, setSelectedKelasId] = useState<string>('k-4a');

  // State input nilai lokal per siswa agar responsif
  const [draftScores, setDraftScores] = useState<
    Record<string, { harian: number; pts: number; pas: number }>
  >({});

  // Jurnal harian
  const [materiPokok, setMateriPokok] = useState('');
  const [catatanKegiatan, setCatatanKegiatan] = useState('');
  const [siswaHadirJurnal, setSiswaHadirJurnal] = useState('6');

  const selectedGuru = profiles.find((g) => g.id === selectedGuruId) ?? profiles[0];
  const selectedMapel = mapel.find((m) => m.id === selectedMapelId) ?? mapel[0];
  const siswaRombel = siswa.filter(
    (s) => s.kelas_id === selectedKelasId && s.status_aktif === 'Aktif'
  );

  const getScoreValues = (siswaId: string) => {
    const key = `${siswaId}-${selectedMapelId}`;
    if (draftScores[key]) return draftScores[key];
    const existing = nilai.find(
      (n) => n.siswa_id === siswaId && n.mapel_id === selectedMapelId && n.kelas_id === selectedKelasId
    );
    return {
      harian: existing?.nilai_harian ?? 80,
      pts: existing?.nilai_pts ?? 80,
      pas: existing?.nilai_pas ?? 82,
    };
  };

  const handleScoreChange = (
    siswaId: string,
    field: 'harian' | 'pts' | 'pas',
    value: number
  ) => {
    const key = `${siswaId}-${selectedMapelId}`;
    const current = getScoreValues(siswaId);
    const next = { ...current, [field]: Math.min(100, Math.max(0, value || 0)) };
    setDraftScores((prev) => ({ ...prev, [key]: next }));
    simpanNilaiSiswa({
      siswaId,
      kelasId: selectedKelasId,
      mapelId: selectedMapelId,
      harian: next.harian,
      pts: next.pts,
      pas: next.pas,
    });
  };

  const handleKirimWaliKelas = () => {
    siswaRombel.forEach((s) => {
      const vals = getScoreValues(s.id);
      simpanNilaiSiswa({
        siswaId: s.id,
        kelasId: selectedKelasId,
        mapelId: selectedMapelId,
        harian: vals.harian,
        pts: vals.pts,
        pas: vals.pas,
      });
    });
    kirimNilaiKeWaliKelas(selectedKelasId, selectedMapelId);
  };

  const handleUnduhTemplateRdm = () => {
    const kelasNama = kelas.find((k) => k.id === selectedKelasId)?.nama_kelas ?? '';
    const headers = [
      'NIS',
      'NISN',
      'Nama Siswa',
      'Mata Pelajaran',
      'Kelas',
      'Nilai Harian',
      'Nilai PTS',
      'Nilai PAS',
      'Nilai Akhir',
      'Predikat',
    ];
    const rows = siswaRombel.map((s) => {
      const vals = getScoreValues(s.id);
      const akhir = hitungNilaiAkhir(vals.harian, vals.pts, vals.pas);
      const pred = hitungPredikat(akhir, selectedMapel.kkm);
      return [
        s.nis,
        s.nisn,
        s.nama_lengkap,
        selectedMapel.nama_mapel,
        kelasNama,
        vals.harian,
        vals.pts,
        vals.pas,
        akhir,
        pred,
      ];
    });
    downloadCsvFile(
      `Template_RDM_${selectedMapel.kode}_Kelas_${kelasNama}.csv`,
      headers,
      rows
    );
    showToast('Template Excel RDM (.CSV) berhasil diunduh.');
  };

  const handleSimpanJurnal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!materiPokok.trim()) return;
    tambahJurnal({
      tanggal: TODAY_ISO,
      kelas_id: selectedKelasId,
      mapel_id: selectedMapelId,
      guru_id: selectedGuruId,
      materi_pokok: materiPokok.trim(),
      catatan_kegiatan: catatanKegiatan.trim() || 'Pembelajaran berjalan tertib dan lancar.',
      siswa_hadir: Number(siswaHadirJurnal) || siswaRombel.length,
    });
    setMateriPokok('');
    setCatatanKegiatan('');
  };

  const jadwalGuru = jadwal.filter((j) => j.guru_id === selectedGuruId);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-emerald-700">
            Ruang Mengajar · {selectedGuru?.nama}
          </p>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Portal Guru Mata Pelajaran & Input Nilai RDM
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedGuruId}
            onChange={(e) => setSelectedGuruId(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium"
          >
            {profiles
              .filter((p) => p.peran === 'Guru Mapel' || p.peran === 'Guru Kelas')
              .map((g) => (
                <option key={g.id} value={g.id}>
                  {g.nama}
                </option>
              ))}
          </select>
        </div>
      </div>

      {/* Tab Navigasi */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] pb-3">
        <button
          type="button"
          onClick={() => setTab('nilai')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer ${
            tab === 'nilai'
              ? 'bg-[#10B981] text-white'
              : 'bg-white border border-[#E2E8F0] text-slate-700 hover:bg-slate-50'
          }`}
        >
          Input Nilai Harian, PTS & PAS
        </button>
        <button
          type="button"
          onClick={() => setTab('jadwal')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer ${
            tab === 'jadwal'
              ? 'bg-[#10B981] text-white'
              : 'bg-white border border-[#E2E8F0] text-slate-700 hover:bg-slate-50'
          }`}
        >
          <CalendarDays className="w-4 h-4" />
          <span>Jadwal Mengajar Mingguan</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('jurnal')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer ${
            tab === 'jurnal'
              ? 'bg-[#10B981] text-white'
              : 'bg-white border border-[#E2E8F0] text-slate-700 hover:bg-slate-50'
          }`}
        >
          <BookText className="w-4 h-4" />
          <span>Jurnal Materi Harian</span>
        </button>
      </div>

      {tab === 'nilai' && (
        <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm overflow-hidden">
          <div className="p-5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="block text-xs text-slate-500 mb-1">Mata Pelajaran</label>
                <select
                  value={selectedMapelId}
                  onChange={(e) => setSelectedMapelId(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold"
                >
                  {mapel.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nama_mapel} (KKM {m.kkm})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Kelas</label>
                <select
                  value={selectedKelasId}
                  onChange={(e) => setSelectedKelasId(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold"
                >
                  {kelas.map((k) => (
                    <option key={k.id} value={k.id}>
                      Kelas {k.nama_kelas}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleUnduhTemplateRdm}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-[#0F172A] cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Unduh Template Excel RDM</span>
              </button>
              <button
                type="button"
                onClick={handleKirimWaliKelas}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Kirim ke Wali Kelas</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-[#E2E8F0] text-xs text-slate-600">
                  <th className="py-3 px-4 font-semibold">Siswa</th>
                  <th className="py-3 px-3 font-semibold text-center w-24">Harian (40%)</th>
                  <th className="py-3 px-3 font-semibold text-center w-24">PTS (30%)</th>
                  <th className="py-3 px-3 font-semibold text-center w-24">PAS (30%)</th>
                  <th className="py-3 px-3 font-semibold text-center w-24">Nilai Akhir</th>
                  <th className="py-3 px-3 font-semibold text-center w-20">Predikat</th>
                  <th className="py-3 px-4 font-semibold">Deskripsi Otomatis</th>
                  <th className="py-3 px-4 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {siswaRombel.map((s) => {
                  const vals = getScoreValues(s.id);
                  const akhir = hitungNilaiAkhir(vals.harian, vals.pts, vals.pas);
                  const pred = hitungPredikat(akhir, selectedMapel.kkm);
                  const desc = buatDeskripsiCapaian(pred, selectedMapel.nama_mapel);
                  const savedRecord = nilai.find(
                    (n) =>
                      n.siswa_id === s.id &&
                      n.mapel_id === selectedMapelId &&
                      n.kelas_id === selectedKelasId
                  );
                  const terkirim = savedRecord?.status_kirim === 'Terkirim ke Wali Kelas';

                  return (
                    <tr key={s.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#0F172A]">{s.nama_lengkap}</p>
                        <p className="text-xs font-mono-num text-slate-500">NIS {s.nis}</p>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={vals.harian}
                          onChange={(e) =>
                            handleScoreChange(s.id, 'harian', Number(e.target.value))
                          }
                          className="w-16 px-2 py-1.5 rounded border border-slate-300 text-center font-mono-num text-sm"
                        />
                      </td>
                      <td className="py-3 px-3 text-center">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={vals.pts}
                          onChange={(e) =>
                            handleScoreChange(s.id, 'pts', Number(e.target.value))
                          }
                          className="w-16 px-2 py-1.5 rounded border border-slate-300 text-center font-mono-num text-sm"
                        />
                      </td>
                      <td className="py-3 px-3 text-center">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={vals.pas}
                          onChange={(e) =>
                            handleScoreChange(s.id, 'pas', Number(e.target.value))
                          }
                          className="w-16 px-2 py-1.5 rounded border border-slate-300 text-center font-mono-num text-sm"
                        />
                      </td>
                      <td className="py-3 px-3 text-center font-bold font-mono-num text-[#0F172A]">
                        {akhir}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <StatusBadge
                          label={pred}
                          tone={akhir >= selectedMapel.kkm ? 'emerald' : 'rose'}
                        />
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 max-w-xs">{desc}</td>
                      <td className="py-3 px-4 text-right">
                        <StatusBadge
                          label={terkirim ? 'Terkirim' : 'Draf'}
                          tone={terkirim ? 'emerald' : 'amber'}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'jadwal' && (
        <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
          <h2 className="text-lg font-bold text-[#0F172A] mb-4">
            Jadwal Mengajar Mingguan — {selectedGuru?.nama}
          </h2>
          {jadwalGuru.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada jadwal mengajar tercatat untuk guru ini.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {jadwalGuru.map((j) => {
                const kl = kelas.find((k) => k.id === j.kelas_id);
                const mp = mapel.find((m) => m.id === j.mapel_id);
                return (
                  <div
                    key={j.id}
                    className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                  >
                    <p className="text-xs font-semibold text-emerald-700 tabular-nums">
                      {j.hari} · Jam ke-{j.jam_ke} ({j.waktu})
                    </p>
                    <p className="text-base font-bold text-[#0F172A] mt-1">
                      {mp?.nama_mapel ?? '-'}
                    </p>
                    <p className="text-sm text-slate-600">Kelas {kl?.nama_kelas ?? '-'}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'jurnal' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
            <h2 className="text-lg font-bold text-[#0F172A] mb-4">Isi Jurnal Materi Harian</h2>
            <form onSubmit={handleSimpanJurnal} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1">Materi Pokok *</label>
                <input
                  type="text"
                  value={materiPokok}
                  onChange={(e) => setMateriPokok(e.target.value)}
                  placeholder="Contoh: Pecahan Senilai & Latihan Soal"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Jumlah Siswa Hadir</label>
                <input
                  type="number"
                  value={siswaHadirJurnal}
                  onChange={(e) => setSiswaHadirJurnal(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Catatan Pembelajaran</label>
                <textarea
                  rows={3}
                  value={catatanKegiatan}
                  onChange={(e) => setCatatanKegiatan(e.target.value)}
                  placeholder="Ringkasan aktivitas kelas atau siswa yang perlu bimbingan..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-white text-sm font-semibold cursor-pointer"
              >
                Simpan Jurnal Mengajar
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
            <h2 className="text-lg font-bold text-[#0F172A] mb-4">Riwayat Jurnal Mengajar</h2>
            <div className="space-y-3">
              {jurnal.map((jr) => {
                const kl = kelas.find((k) => k.id === jr.kelas_id);
                const mp = mapel.find((m) => m.id === jr.mapel_id);
                return (
                  <div
                    key={jr.id}
                    className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>
                        Kelas {kl?.nama_kelas ?? '-'} · {mp?.nama_mapel ?? '-'}
                      </span>
                      <span className="tabular-nums">{formatTanggalId(jr.tanggal)}</span>
                    </div>
                    <h3 className="text-base font-bold text-[#0F172A] mt-1">
                      {jr.materi_pokok}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">{jr.catatan_kegiatan}</p>
                    <p className="text-xs text-emerald-700 font-semibold mt-2 tabular-nums">
                      Siswa hadir di kelas: {jr.siswa_hadir} anak
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
