import React from 'react';
import { Printer, X } from 'lucide-react';
import { useSimm } from '../context/SimmContext';
import { formatTanggalId } from '../utils/helpers';

interface RaporPrintModalProps {
  siswaId: string;
  onClose: () => void;
}

export const RaporPrintModal: React.FC<RaporPrintModalProps> = ({ siswaId, onClose }) => {
  const { sekolahInfo, siswa, kelas, mapel, nilai, catatanRapor, absensi, profiles, tahunAjaran } =
    useSimm();

  const student = siswa.find((s) => s.id === siswaId);
  if (!student) return null;

  const studentClass = kelas.find((k) => k.id === student.kelas_id);
  const waliKelas = profiles.find((p) => p.id === studentClass?.wali_kelas_id);
  const activeTa = tahunAjaran.find((t) => t.aktif) ?? tahunAjaran[0];
  const studentCatatan = catatanRapor.find((c) => c.siswa_id === student.id);

  const studentNilai = mapel.map((m) => {
    const n = nilai.find((item) => item.siswa_id === student.id && item.mapel_id === m.id);
    return {
      mapel: m,
      nilai: n,
    };
  });

  const paiMapel = studentNilai.filter(
    (item) => item.mapel.kelompok === 'Pendidikan Agama Islam & Bahasa Arab'
  );
  const umumMapel = studentNilai.filter(
    (item) => item.mapel.kelompok === 'Umum & Muatan Nasional'
  );

  const absensiSiswa = absensi.filter((a) => a.siswa_id === student.id);
  const countSakit = absensiSiswa.filter((a) => a.status === 'Sakit').length;
  const countIzin = absensiSiswa.filter((a) => a.status === 'Izin').length;
  const countAlpha = absensiSiswa.filter((a) => a.status === 'Alpha').length;

  const rataRata = (() => {
    const filled = studentNilai.filter((x) => x.nilai);
    if (filled.length === 0) return 0;
    const sum = filled.reduce((acc, cur) => acc + (cur.nilai?.nilai_akhir ?? 0), 0);
    return (sum / filled.length).toFixed(1);
  })();

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 overflow-y-auto flex justify-center p-4 sm:p-6 print:p-0 print:bg-white print:static">
      <div className="w-full max-w-[840px] bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden print-sheet">
        {/* Toolbar Modal (disembunyikan saat print) */}
        <div className="no-print flex items-center justify-between px-6 py-4 bg-slate-50 border-b border-slate-200">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Pratinjau Cetak E-Rapor Resmi (Kertas A4)
            </h3>
            <p className="text-xs text-slate-500">
              {student.nama_lengkap} · Kelas {studentClass?.nama_kelas ?? '-'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak / Unduh PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-sm font-medium transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Tutup</span>
            </button>
          </div>
        </div>

        {/* Lembar A4 Rapor */}
        <div className="p-8 sm:p-10 text-slate-900 print:p-0">
          {/* Kop Resmi Madrasah Ibtidaiyah */}
          <div className="border-b-2 border-slate-900 pb-4 mb-6 text-center">
            <p className="text-xs font-semibold tracking-wide text-slate-700">
              KEMENTERIAN AGAMA REPUBLIK INDONESIA · KANTOR KABUPATEN SLEMAN
            </p>
            <h1 className="text-xl font-bold text-slate-900 mt-0.5">
              {sekolahInfo.nama_madrasah.toUpperCase()}
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              NSM: {sekolahInfo.nsm} · NPSN: {sekolahInfo.npsn} · Status Terakreditasi {sekolahInfo.akreditasi}
            </p>
            <p className="text-xs text-slate-600">
              {sekolahInfo.alamat} · Telp. {sekolahInfo.telepon}
            </p>
          </div>

          <h2 className="text-center text-base font-bold underline underline-offset-4 mb-5">
            LAPORAN HASIL BELAJAR PESERTA DIDIK (E-RAPOR)
          </h2>

          {/* Identitas Siswa */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1.5 text-sm mb-6 pb-4 border-b border-slate-200">
            <div className="flex justify-between sm:justify-start gap-2">
              <span className="w-36 text-slate-600">Nama Peserta Didik</span>
              <span className="font-semibold">: {student.nama_lengkap}</span>
            </div>
            <div className="flex justify-between sm:justify-start gap-2">
              <span className="w-36 text-slate-600">Kelas / Rombel</span>
              <span className="font-semibold">: {studentClass?.nama_kelas ?? '-'}</span>
            </div>
            <div className="flex justify-between sm:justify-start gap-2">
              <span className="w-36 text-slate-600">NIS / NISN</span>
              <span className="font-mono-num">
                : {student.nis} / {student.nisn}
              </span>
            </div>
            <div className="flex justify-between sm:justify-start gap-2">
              <span className="w-36 text-slate-600">Semester</span>
              <span>: {activeTa.semester}</span>
            </div>
            <div className="flex justify-between sm:justify-start gap-2">
              <span className="w-36 text-slate-600">Nama Orang Tua</span>
              <span>: {student.nama_ayah} / {student.nama_ibu}</span>
            </div>
            <div className="flex justify-between sm:justify-start gap-2">
              <span className="w-36 text-slate-600">Tahun Ajaran</span>
              <span className="tabular-nums">: {activeTa.tahun}</span>
            </div>
          </div>

          {/* Tabel Nilai Akademik */}
          <h3 className="text-sm font-bold mb-2">A. Capaian Nilai Mata Pelajaran</h3>
          <table className="w-full border-collapse border border-slate-300 text-xs mb-5">
            <thead>
              <tr className="bg-slate-100 text-slate-800">
                <th className="border border-slate-300 px-2 py-2 text-center w-9">No</th>
                <th className="border border-slate-300 px-3 py-2 text-left">Mata Pelajaran</th>
                <th className="border border-slate-300 px-2 py-2 text-center w-12">KKM</th>
                <th className="border border-slate-300 px-2 py-2 text-center w-14">Nilai</th>
                <th className="border border-slate-300 px-2 py-2 text-center w-16">Predikat</th>
                <th className="border border-slate-300 px-3 py-2 text-left">
                  Deskripsi Capaian Kompetensi
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="bg-slate-50 font-semibold">
                <td colSpan={6} className="border border-slate-300 px-3 py-1.5">
                  Kelompok A — Pendidikan Agama Islam & Bahasa Arab
                </td>
              </tr>
              {paiMapel.map((row, idx) => (
                <tr key={row.mapel.id}>
                  <td className="border border-slate-300 px-2 py-1.5 text-center tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="border border-slate-300 px-3 py-1.5 font-medium">
                    {row.mapel.nama_mapel}
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center tabular-nums">
                    {row.mapel.kkm}
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-semibold tabular-nums">
                    {row.nilai?.nilai_akhir ?? '-'}
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-semibold">
                    {row.nilai?.predikat ?? '-'}
                  </td>
                  <td className="border border-slate-300 px-3 py-1.5 text-slate-700 leading-relaxed">
                    {row.nilai?.deskripsi ?? 'Nilai belum dikirim oleh guru mata pelajaran.'}
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-50 font-semibold">
                <td colSpan={6} className="border border-slate-300 px-3 py-1.5">
                  Kelompok B — Muatan Umum & Nasional
                </td>
              </tr>
              {umumMapel.map((row, idx) => (
                <tr key={row.mapel.id}>
                  <td className="border border-slate-300 px-2 py-1.5 text-center tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="border border-slate-300 px-3 py-1.5 font-medium">
                    {row.mapel.nama_mapel}
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center tabular-nums">
                    {row.mapel.kkm}
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-semibold tabular-nums">
                    {row.nilai?.nilai_akhir ?? '-'}
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-semibold">
                    {row.nilai?.predikat ?? '-'}
                  </td>
                  <td className="border border-slate-300 px-3 py-1.5 text-slate-700 leading-relaxed">
                    {row.nilai?.deskripsi ?? 'Nilai belum dikirim oleh guru mata pelajaran.'}
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-50 font-semibold">
                <td colSpan={3} className="border border-slate-300 px-3 py-2 text-right">
                  Rata-Rata Nilai Keseluruhan
                </td>
                <td className="border border-slate-300 px-2 py-2 text-center tabular-nums">
                  {rataRata}
                </td>
                <td colSpan={2} className="border border-slate-300 px-3 py-2">
                  {studentCatatan?.peringkat_kelas
                    ? `Peringkat ke-${studentCatatan.peringkat_kelas} di Kelas ${studentClass?.nama_kelas ?? ''}`
                    : 'Tuntas seluruh mata pelajaran'}
                </td>
              </tr>
            </tbody>
          </table>

          {/* Ekstrakurikuler & Ketidakhadiran */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
            <div>
              <h3 className="text-sm font-bold mb-2">B. Kegiatan Ekstrakurikuler</h3>
              <table className="w-full border-collapse border border-slate-300 text-xs">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 px-2.5 py-1.5 text-left">Kegiatan</th>
                    <th className="border border-slate-300 px-2.5 py-1.5 text-center">Predikat</th>
                    <th className="border border-slate-300 px-2.5 py-1.5 text-left">Keterangan</th>
                  </tr>
                </thead>
                <tbody>
                  {(studentCatatan?.ekstrakurikuler ?? []).length > 0 ? (
                    studentCatatan!.ekstrakurikuler.map((eks, i) => (
                      <tr key={i}>
                        <td className="border border-slate-300 px-2.5 py-1.5 font-medium">
                          {eks.nama}
                        </td>
                        <td className="border border-slate-300 px-2.5 py-1.5 text-center">
                          {eks.predikat}
                        </td>
                        <td className="border border-slate-300 px-2.5 py-1.5">{eks.keterangan}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="border border-slate-300 px-2.5 py-2 text-slate-500">
                        Belum ada data ekstrakurikuler yang dicatat.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div>
              <h3 className="text-sm font-bold mb-2">C. Rekap Ketidakhadiran</h3>
              <table className="w-full border-collapse border border-slate-300 text-xs">
                <tbody>
                  <tr>
                    <td className="border border-slate-300 px-3 py-1.5 w-40">Sakit</td>
                    <td className="border border-slate-300 px-3 py-1.5 tabular-nums font-medium">
                      {countSakit} hari
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 px-3 py-1.5">Izin</td>
                    <td className="border border-slate-300 px-3 py-1.5 tabular-nums font-medium">
                      {countIzin} hari
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 px-3 py-1.5">Tanpa Keterangan (Alpha)</td>
                    <td className="border border-slate-300 px-3 py-1.5 tabular-nums font-medium">
                      {countAlpha} hari
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Catatan Wali Kelas */}
          <div className="mb-8">
            <h3 className="text-sm font-bold mb-1.5">D. Catatan & Motivasi Wali Kelas</h3>
            <div className="border border-slate-300 rounded p-3 text-xs leading-relaxed bg-slate-50/50">
              {studentCatatan?.catatan_wali_kelas ??
                'Ananda mengikuti kegiatan pembelajaran dengan baik dan berakhlak santun di lingkungan madrasah.'}
            </div>
          </div>

          {/* Tanda Tangan */}
          <div className="grid grid-cols-3 gap-6 text-xs text-center pt-2">
            <div>
              <p className="text-slate-600">Mengetahui,</p>
              <p className="font-semibold">Orang Tua / Wali</p>
              <div className="h-16" />
              <p className="font-semibold underline underline-offset-2">{student.nama_ayah}</p>
            </div>
            <div>
              <p className="text-slate-600">Mengetahui,</p>
              <p className="font-semibold">Kepala Madrasah</p>
              <div className="h-16" />
              <p className="font-semibold underline underline-offset-2">
                {sekolahInfo.kepala_madrasah}
              </p>
              <p className="text-[11px] text-slate-600">NIP. {sekolahInfo.nip_kepala}</p>
            </div>
            <div>
              <p className="text-slate-600">Sleman, {formatTanggalId('2026-12-19')}</p>
              <p className="font-semibold">Wali Kelas {studentClass?.nama_kelas ?? ''}</p>
              <div className="h-16" />
              <p className="font-semibold underline underline-offset-2">
                {waliKelas?.nama ?? 'Wali Kelas'}
              </p>
              <p className="text-[11px] text-slate-600">NIP. {waliKelas?.nip_nuptk ?? '-'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
