import React, { useState, useEffect } from 'react';
import {
  X,
  Database,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  RefreshCw,
  UploadCloud,
  DownloadCloud,
  ExternalLink,
  ShieldCheck,
  Power,
  Zap,
  ArrowRight,
  FileSpreadsheet,
  ShieldAlert,
  Code2,
  Download,
} from 'lucide-react';
import {
  getSupabaseConfig,
  saveSupabaseConfig,
  clearSupabaseConfig,
  testSupabaseConnection,
  uploadAllLocalToSupabase,
  fetchAllFromSupabase,
  isSupabaseConfigured,
  SUPABASE_TABLES,
} from '../lib/supabase';
import {
  fetchAllFromSheets,
  isSheetsPrimaryActive,
  getSupabaseBackupMeta,
  saveSupabaseBackupMeta,
  SupabaseBackupMeta,
} from '../lib/googleSheets';
import { SIMM_APPS_SCRIPT } from '../lib/appsScriptTemplate';
import { SUPABASE_SQL_DDL } from '../lib/supabaseSchema';
import { useSimm } from '../context/SimmContext';
import { SekolahInfo } from '../types/simm';
import { GoogleSheetsBackupTab } from './GoogleSheetsBackupTab';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const SupabaseConnectionModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const {
    state,
    setState,
    showToast,
    refreshSupabaseStatus,
    supabaseModalTab,
    sheetsConnected,
  } = useSimm();

  const [activeTab, setActiveTab] = useState<'sheets' | 'script' | 'config' | 'sql' | 'guide'>(
    'sheets'
  );
  const [url, setUrl] = useState('');
  const [anonKey, setAnonKey] = useState('');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    tablesReady?: boolean;
    message: string;
    latencyMs?: number;
  } | null>(null);
  const [backingUp, setBackingUp] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [pendingRestoreFromSupabase, setPendingRestoreFromSupabase] = useState<{
    data: Record<string, unknown[]>;
    totalRows: number;
    tableCount: number;
  } | null>(null);
  const [syncFeedback, setSyncFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [isConfigured, setIsConfigured] = useState(false);
  const [lastBackupMeta, setLastBackupMeta] = useState<SupabaseBackupMeta | null>(() =>
    getSupabaseBackupMeta()
  );

  useEffect(() => {
    if (isOpen) {
      setActiveTab(supabaseModalTab || 'sheets');
      const cfg = getSupabaseConfig();
      setUrl(cfg.url || '');
      setAnonKey(cfg.anonKey || '');
      setIsConfigured(isSupabaseConfigured());
      setLastBackupMeta(getSupabaseBackupMeta());
      setTestResult(null);
      setSyncFeedback(null);
      setPendingRestoreFromSupabase(null);
      setConfirmDisconnect(false);
    }
  }, [isOpen, supabaseModalTab]);

  if (!isOpen) return null;

  const handleTestConnection = async () => {
    if (!url.trim() || !anonKey.trim()) {
      setTestResult({
        ok: false,
        message: 'Harap masukkan Project URL dan Anon Key Supabase terlebih dahulu.',
      });
      return;
    }

    setTesting(true);
    setTestResult(null);
    setSyncFeedback(null);
    try {
      const res = await testSupabaseConnection({
        url: url.trim(),
        anonKey: anonKey.trim(),
      });
      setTestResult(res);
      if (res.ok && res.tablesReady) {
        showToast('Koneksi & tabel backup Supabase siap digunakan!');
      } else if (res.ok) {
        showToast('Terhubung ke Supabase, silakan jalankan skrip SQL tabel.');
      }
    } finally {
      setTesting(false);
    }
  };

  const handleSaveAndConnect = async () => {
    if (!url.trim() || !anonKey.trim()) {
      setTestResult({
        ok: false,
        message: 'Project URL dan Anon Key wajib diisi.',
      });
      return;
    }

    setTesting(true);
    setSyncFeedback(null);
    const test = await testSupabaseConnection({
      url: url.trim(),
      anonKey: anonKey.trim(),
    });
    setTesting(false);
    setTestResult(test);

    if (!test.ok) {
      showToast('Koneksi gagal. Periksa kembali URL dan Anon Key Supabase Anda.');
      return;
    }

    saveSupabaseConfig({
      url: url.trim(),
      anonKey: anonKey.trim(),
    });
    setIsConfigured(true);
    refreshSupabaseStatus();

    showToast(
      test.tablesReady
        ? 'Konfigurasi Backup Supabase berhasil disimpan & siap!'
        : 'Koneksi Supabase disimpan. Lanjutkan dengan menjalankan Skrip SQL Tabel.'
    );
  };

  const handleDisconnect = () => {
    clearSupabaseConfig();
    setUrl('');
    setAnonKey('');
    setIsConfigured(false);
    setTestResult(null);
    setSyncFeedback(null);
    setConfirmDisconnect(false);
    refreshSupabaseStatus();
    showToast('Koneksi Backup Supabase diputuskan.');
  };

  const handleBackupSpreadsheetToSupabase = async () => {
    setBackingUp(true);
    setSyncFeedback(null);
    setPendingRestoreFromSupabase(null);
    try {
      let payload = {
        sekolahInfo: state.sekolahInfo,
        siswa: state.siswa,
        profiles: state.profiles,
        ppdbGelombang: state.ppdbGelombang,
        ppdbPendaftar: state.ppdbPendaftar,
        berita: state.berita,
        jadwal: state.jadwal,
        piketLogs: state.piketLogs,
        nilai: state.nilai,
        catatanRapor: state.catatanRapor,
        kas: state.kas,
        bukuTamu: state.bukuTamu,
        galeriList: state.galeriList,
        agenda: state.agenda,
        prestasiList: state.prestasiList,
        fasilitasList: state.fasilitasList,
        karyaList: state.karyaList,
        dokumenList: state.dokumenList,
        pilarProgramList: state.pilarProgramList,
        absensi: state.absensi,
        guruPengganti: state.guruPengganti,
        jurnal: state.jurnal,
      };
      let sourceLabel = 'Data Aplikasi (tersinkron dengan Spreadsheet)';

      if (isSheetsPrimaryActive()) {
        try {
          const sheetRes = await fetchAllFromSheets();
          const td = sheetRes.tablesData;
          payload = {
            sekolahInfo:
              td.sekolah_info && td.sekolah_info.length > 0
                ? ({ ...state.sekolahInfo, ...(td.sekolah_info[0] as Partial<SekolahInfo>) } as SekolahInfo)
                : state.sekolahInfo,
            siswa: (td.siswa as unknown as typeof state.siswa | undefined) ?? state.siswa,
            profiles: (td.profiles as unknown as typeof state.profiles | undefined) ?? state.profiles,
            ppdbGelombang:
              (td.ppdb_gelombang as unknown as typeof state.ppdbGelombang | undefined) ??
              state.ppdbGelombang,
            ppdbPendaftar:
              (td.ppdb_pendaftar as unknown as typeof state.ppdbPendaftar | undefined) ??
              state.ppdbPendaftar,
            berita: (td.berita_sekolah as unknown as typeof state.berita | undefined) ?? state.berita,
            jadwal: (td.jadwal_pelajaran as unknown as typeof state.jadwal | undefined) ?? state.jadwal,
            piketLogs:
              (td.piket_log_siswa as unknown as typeof state.piketLogs | undefined) ??
              state.piketLogs,
            nilai: (td.nilai_siswa as unknown as typeof state.nilai | undefined) ?? state.nilai,
            catatanRapor:
              (td.catatan_rapor as unknown as typeof state.catatanRapor | undefined) ??
              state.catatanRapor,
            kas: (td.kas_administrasi as unknown as typeof state.kas | undefined) ?? state.kas,
            bukuTamu:
              (td.buku_tamu as unknown as typeof state.bukuTamu | undefined) ?? state.bukuTamu,
            galeriList:
              (td.galeri_kegiatan as unknown as typeof state.galeriList | undefined) ??
              state.galeriList,
            agenda:
              (td.agenda_akademik as unknown as typeof state.agenda | undefined) ?? state.agenda,
            prestasiList:
              (td.prestasi_sekolah as unknown as typeof state.prestasiList | undefined) ??
              state.prestasiList,
            fasilitasList:
              (td.fasilitas_sekolah as unknown as typeof state.fasilitasList | undefined) ??
              state.fasilitasList,
            karyaList:
              (td.karya_siswa as unknown as typeof state.karyaList | undefined) ?? state.karyaList,
            dokumenList:
              (td.dokumen_unduhan as unknown as typeof state.dokumenList | undefined) ??
              state.dokumenList,
            pilarProgramList:
              (td.program_pilar as unknown as typeof state.pilarProgramList | undefined) ??
              state.pilarProgramList,
            absensi:
              (td.absensi_harian as unknown as typeof state.absensi | undefined) ?? state.absensi,
            guruPengganti:
              (td.guru_pengganti as unknown as typeof state.guruPengganti | undefined) ??
              state.guruPengganti,
            jurnal:
              (td.jurnal_mengajar as unknown as typeof state.jurnal | undefined) ?? state.jurnal,
          };
          sourceLabel = `Google Spreadsheet "${sheetRes.metadata.title}"`;
        } catch {
          // Gunakan snapshot aplikasi jika sheet kosong/offline
        }
      }

      const res = await uploadAllLocalToSupabase(payload);
      const total = Object.values(res.stats).reduce((a, b) => a + b, 0);
      const tableCount = Object.keys(res.stats).length;

      if (res.success) {
        const meta: SupabaseBackupMeta = {
          lastBackupAt: new Date().toLocaleString('id-ID'),
          sourceLabel,
          totalRows: total,
          totalTables: tableCount,
        };
        saveSupabaseBackupMeta(meta);
        setLastBackupMeta(meta);

        const msg = `Backup ke Supabase berhasil! ${total} baris dari ${tableCount} tabel (${sourceLabel}) telah dicadangkan ke PostgreSQL Supabase.`;
        setSyncFeedback({ ok: true, message: msg });
        showToast('Backup data ke Supabase berhasil!');
      } else {
        const msg =
          total > 0
            ? `Berhasil mencadangkan ${total} baris (${tableCount} tabel). Catatan kendala: ${res.errors.slice(0, 2).join('; ')}`
            : `Gagal backup ke Supabase: ${res.errors.slice(0, 2).join('; ')}`;
        setSyncFeedback({ ok: false, message: msg });
        showToast('Sebagian tabel backup Supabase memerlukan Skrip SQL terbaru.');
      }
    } catch {
      setSyncFeedback({
        ok: false,
        message: 'Terjadi kesalahan jaringan saat mencadangkan data ke Supabase.',
      });
      showToast('Gagal mencadangkan data ke Supabase.');
    } finally {
      setBackingUp(false);
    }
  };

  const handlePrepareRestoreFromSupabase = async () => {
    setRestoring(true);
    setSyncFeedback(null);
    setPendingRestoreFromSupabase(null);
    try {
      const res = await fetchAllFromSupabase();
      if (res.success && res.data) {
        const nonEmptyTables = Object.entries(res.data).filter(([, rows]) => rows && rows.length > 0);
        const totalRows = nonEmptyTables.reduce((sum, [, rows]) => sum + rows.length, 0);
        if (totalRows === 0) {
          setSyncFeedback({
            ok: false,
            message: 'Tabel backup di Supabase masih kosong. Lakukan Backup ke Supabase terlebih dahulu.',
          });
          return;
        }
        setPendingRestoreFromSupabase({
          data: res.data,
          totalRows,
          tableCount: nonEmptyTables.length,
        });
      } else {
        setSyncFeedback({
          ok: false,
          message: res.error || 'Tidak ada data backup yang ditemukan di Supabase.',
        });
      }
    } catch {
      setSyncFeedback({
        ok: false,
        message: 'Gagal membaca data backup dari Supabase.',
      });
    } finally {
      setRestoring(false);
    }
  };

  const handleConfirmRestoreFromSupabase = () => {
    if (!pendingRestoreFromSupabase) return;
    const data = pendingRestoreFromSupabase.data;

    setState((prev) => {
      const next = { ...prev };
      if (data.sekolah_info && data.sekolah_info.length > 0) {
        next.sekolahInfo = {
          ...prev.sekolahInfo,
          ...(data.sekolah_info[0] as Partial<SekolahInfo>),
        };
      }
      if (data.siswa && data.siswa.length > 0) next.siswa = data.siswa as typeof prev.siswa;
      if (data.profiles && data.profiles.length > 0) next.profiles = data.profiles as typeof prev.profiles;
      if (data.ppdb_gelombang && data.ppdb_gelombang.length > 0) {
        next.ppdbGelombang = data.ppdb_gelombang as typeof prev.ppdbGelombang;
      }
      if (data.ppdb_pendaftar && data.ppdb_pendaftar.length > 0) {
        next.ppdbPendaftar = data.ppdb_pendaftar as typeof prev.ppdbPendaftar;
      }
      if (data.berita_sekolah && data.berita_sekolah.length > 0) {
        next.berita = data.berita_sekolah as typeof prev.berita;
      }
      if (data.jadwal_pelajaran && data.jadwal_pelajaran.length > 0) {
        next.jadwal = data.jadwal_pelajaran as typeof prev.jadwal;
      }
      if (data.piket_log_siswa && data.piket_log_siswa.length > 0) {
        next.piketLogs = data.piket_log_siswa as typeof prev.piketLogs;
      }
      if (data.nilai_siswa && data.nilai_siswa.length > 0) next.nilai = data.nilai_siswa as typeof prev.nilai;
      if (data.catatan_rapor && data.catatan_rapor.length > 0) {
        next.catatanRapor = data.catatan_rapor as typeof prev.catatanRapor;
      }
      if (data.kas_administrasi && data.kas_administrasi.length > 0) {
        next.kas = data.kas_administrasi as typeof prev.kas;
      }
      if (data.buku_tamu && data.buku_tamu.length > 0) {
        next.bukuTamu = data.buku_tamu as typeof prev.bukuTamu;
      }
      if (data.galeri_kegiatan && data.galeri_kegiatan.length > 0) {
        next.galeriList = data.galeri_kegiatan as typeof prev.galeriList;
      }
      if (data.agenda_akademik && data.agenda_akademik.length > 0) {
        next.agenda = data.agenda_akademik as typeof prev.agenda;
      }
      if (data.prestasi_sekolah && data.prestasi_sekolah.length > 0) {
        next.prestasiList = data.prestasi_sekolah as typeof prev.prestasiList;
      }
      if (data.fasilitas_sekolah && data.fasilitas_sekolah.length > 0) {
        next.fasilitasList = data.fasilitas_sekolah as typeof prev.fasilitasList;
      }
      if (data.karya_siswa && data.karya_siswa.length > 0) {
        next.karyaList = data.karya_siswa as typeof prev.karyaList;
      }
      if (data.dokumen_unduhan && data.dokumen_unduhan.length > 0) {
        next.dokumenList = data.dokumen_unduhan as typeof prev.dokumenList;
      }
      if (data.program_pilar && data.program_pilar.length > 0) {
        next.pilarProgramList = data.program_pilar as typeof prev.pilarProgramList;
      }
      if (data.absensi_harian && data.absensi_harian.length > 0) {
        next.absensi = data.absensi_harian as typeof prev.absensi;
      }
      if (data.guru_pengganti && data.guru_pengganti.length > 0) {
        next.guruPengganti = data.guru_pengganti as typeof prev.guruPengganti;
      }
      if (data.jurnal_mengajar && data.jurnal_mengajar.length > 0) {
        next.jurnal = data.jurnal_mengajar as typeof prev.jurnal;
      }
      return next;
    });

    const msg = `Berhasil memulihkan ${pendingRestoreFromSupabase.totalRows} baris data (${pendingRestoreFromSupabase.tableCount} tabel) dari Backup Supabase ke aplikasi!`;
    setPendingRestoreFromSupabase(null);
    setSyncFeedback({ ok: true, message: msg });
    showToast('Data cadangan dari Supabase berhasil dipulihkan!');
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_DDL);
    setCopiedSql(true);
    showToast('Skrip SQL berhasil disalin ke clipboard!');
    setTimeout(() => setCopiedSql(false), 2500);
  };

  const handleCopyScript = () => {
    navigator.clipboard.writeText(SIMM_APPS_SCRIPT);
    setCopiedScript(true);
    showToast('Kode Code.gs berhasil disalin! Tempel di Ekstensi > Apps Script Spreadsheet Anda.');
    setTimeout(() => setCopiedScript(false), 2500);
  };

  const handleDownloadScript = () => {
    const blob = new Blob([SIMM_APPS_SCRIPT], { type: 'text/plain;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = 'Code.gs';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(blobUrl);
    showToast('File Code.gs berhasil diunduh!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Modal */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-400">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-white">
                  Database Google Sheets (Tanpa Login) &amp; Backup Supabase
                </h3>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                    sheetsConnected
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                      : 'bg-slate-700 text-slate-300 border border-slate-600'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      sheetsConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                    }`}
                  />
                  {sheetsConnected ? 'Sheets Terhubung' : 'Mode Lokal'}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Google Spreadsheet langsung sebagai database utama ({SUPABASE_TABLES.length} tabel) · Supabase sebagai backup.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigasi Modal */}
        <div className="flex overflow-x-auto border-b border-slate-200 bg-slate-50 px-5 pt-3 gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('sheets')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'sheets'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Koneksi Spreadsheet</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('script')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'script'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Code2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Skrip Apps Script</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('config')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'config'
                ? 'border-sky-600 text-sky-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Database className="w-3.5 h-3.5 text-sky-600" />
            <span>Backup Supabase</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sql')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'sql'
                ? 'border-sky-600 text-sky-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Skrip SQL Backup
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('guide')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'guide'
                ? 'border-sky-600 text-sky-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Panduan
          </button>
        </div>

        {/* Konten Tab */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {activeTab === 'sheets' && (
            <GoogleSheetsBackupTab onOpenScriptTab={() => setActiveTab('script')} />
          )}

          {activeTab === 'script' && (
            <div className="space-y-3">
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-950 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-sm">
                      Kode Google Apps Script (Code.gs) — Sinkron 2 Arah Tanpa Login
                    </p>
                    <p className="text-[11px] text-emerald-800">
                      Mendukung sinkron otomatis Aplikasi ↔ Google Spreadsheet (edit dari aplikasi langsung masuk ke Sheets, edit di Sheets otomatis masuk ke aplikasi).
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleDownloadScript}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-emerald-300 hover:bg-emerald-100 text-emerald-800 font-bold cursor-pointer transition-colors shadow-2xs"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Unduh Code.gs</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyScript}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer transition-colors shadow-2xs"
                    >
                      {copiedScript ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedScript ? 'Tersalin!' : 'Salin Kode .gs'}</span>
                    </button>
                  </div>
                </div>
                <ol className="list-decimal pl-5 space-y-1 text-[11px] leading-relaxed">
                  <li>
                    Buka Google Spreadsheet yang sudah Anda buat, lalu klik menu <b>Ekstensi &gt; Apps Script</b>.
                  </li>
                  <li>
                    Hapus seluruh kode awal di editor <code>Code.gs</code>, tempel skrip di bawah ini, lalu tekan <b>Simpan (Ctrl+S)</b>.
                  </li>
                  <li>
                    Klik <b>Terapkan (Deploy) &gt; Deployment baru &gt; Jenis: Aplikasi Web</b>, atur <b>Jalankan sebagai: Saya</b> dan <b>Yang memiliki akses: Siapa saja (Anyone)</b>.
                  </li>
                  <li>
                    Salin <b>URL Aplikasi Web</b> yang muncul, tempel di tab <b>Koneksi Spreadsheet</b>, lalu klik <b>Simpan &amp; Aktifkan Koneksi</b>.
                  </li>
                </ol>
              </div>

              <div className="relative">
                <pre className="p-4 bg-slate-900 text-emerald-100 rounded-xl text-[11px] font-mono overflow-x-auto max-h-[340px] leading-relaxed border border-slate-800">
                  {SIMM_APPS_SCRIPT}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'config' && (
            <div className="space-y-4">
              {/* Status Banner Backup Supabase */}
              <div
                className={`p-3.5 rounded-xl border flex items-start gap-3 ${
                  isConfigured
                    ? 'bg-sky-50 border-sky-200 text-sky-950'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                {isConfigured ? (
                  <CheckCircle2 className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div className="text-xs">
                  <p className="font-bold text-sm">
                    {isConfigured
                      ? 'Backup Supabase Siap (Cadangan dari Google Spreadsheet)'
                      : 'Koneksi Backup Supabase Belum Dikonfigurasi'}
                  </p>
                  <p className="mt-0.5 opacity-90">
                    {isConfigured
                      ? 'Supabase diatur khusus sebagai penyimpanan cadangan (backup) untuk Google Spreadsheet Anda. Gunakan tombol Backup di bawah ini untuk menyalin isi Spreadsheet ke PostgreSQL Supabase.'
                      : 'Masukkan Project URL dan Anon Key Supabase jika Anda ingin mengaktifkan penyimpanan backup cloud kedua untuk data Google Spreadsheet.'}
                  </p>
                  {lastBackupMeta && (
                    <p className="mt-1.5 font-semibold text-sky-800">
                      Backup Supabase terakhir: {lastBackupMeta.lastBackupAt} ({lastBackupMeta.totalRows} baris · {lastBackupMeta.sourceLabel})
                    </p>
                  )}
                </div>
              </div>

              {/* Form Input Kredensial Supabase */}
              <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Supabase Project URL
                  </label>
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://abcdefghijklmn.supabase.co"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-mono focus:ring-2 focus:ring-sky-500 focus:outline-none"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Ditemukan di Supabase Dashboard &gt; Project Settings &gt; API &gt; Project URL.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Supabase Anon / Public Key
                  </label>
                  <textarea
                    rows={2}
                    value={anonKey}
                    onChange={(e) => setAnonKey(e.target.value)}
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-mono focus:ring-2 focus:ring-sky-500 focus:outline-none"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Kunci publik bertipe <code className="text-sky-700 font-bold">anon / public</code> (aman untuk peramban client-side).
                  </p>
                </div>

                {/* Tombol Aksi Koneksi */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={handleTestConnection}
                    disabled={testing}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer transition-colors shadow-2xs"
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-500" />
                    <span>{testing ? 'Menguji...' : 'Uji Koneksi'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveAndConnect}
                    disabled={testing}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer transition-colors shadow-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Simpan Koneksi Backup</span>
                  </button>

                  {isConfigured && !confirmDisconnect && (
                    <button
                      type="button"
                      onClick={() => setConfirmDisconnect(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold cursor-pointer transition-colors"
                    >
                      <Power className="w-3.5 h-3.5" />
                      <span>Putuskan</span>
                    </button>
                  )}

                  {isConfigured && confirmDisconnect && (
                    <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5 text-xs">
                      <span className="text-red-800 font-semibold">Putuskan?</span>
                      <button
                        type="button"
                        onClick={handleDisconnect}
                        className="px-2 py-0.5 rounded bg-red-600 hover:bg-red-700 text-white font-bold cursor-pointer"
                      >
                        Ya, Putuskan
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDisconnect(false)}
                        className="px-2 py-0.5 rounded bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 font-medium cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  )}
                </div>

                {/* Hasil Uji Koneksi */}
                {testResult && (
                  <div
                    className={`mt-2 p-3 rounded-lg text-xs flex flex-wrap items-center justify-between gap-2 ${
                      testResult.ok
                        ? testResult.tablesReady === false
                          ? 'bg-amber-50 text-amber-900 border border-amber-300'
                          : 'bg-emerald-100/70 text-emerald-800 border border-emerald-300'
                        : 'bg-red-100/70 text-red-800 border border-red-300'
                    }`}
                  >
                    <div className="flex items-start gap-2 flex-1 min-w-0">
                      {testResult.ok ? (
                        testResult.tablesReady === false ? (
                          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        )
                      ) : (
                        <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      )}
                      <span>{testResult.message}</span>
                    </div>
                    {testResult.ok && testResult.tablesReady === false && (
                      <button
                        type="button"
                        onClick={() => setActiveTab('sql')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold shrink-0 cursor-pointer"
                      >
                        <span>Buka Skrip SQL</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Operasi Backup dari Spreadsheet ke Supabase */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <RefreshCw className="w-3.5 h-3.5 text-sky-600" />
                    <span>Cadangan (Backup) &amp; Pemulihan Supabase</span>
                  </h4>
                  <span className="text-[11px] text-slate-500">
                    {SUPABASE_TABLES.length} Tabel Cadangan
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleBackupSpreadsheetToSupabase}
                    disabled={backingUp || restoring || !isConfigured}
                    className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
                  >
                    <UploadCloud className="w-4 h-4" />
                    <span>
                      {backingUp
                        ? 'Membackup ke Supabase...'
                        : 'Backup Spreadsheet ke Supabase'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handlePrepareRestoreFromSupabase}
                    disabled={backingUp || restoring || !isConfigured}
                    className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
                  >
                    <DownloadCloud className="w-4 h-4 text-sky-600" />
                    <span>
                      {restoring ? 'Membaca Backup...' : 'Pulihkan dari Backup Supabase'}
                    </span>
                  </button>
                </div>

                {pendingRestoreFromSupabase && (
                  <div className="p-3.5 rounded-xl border-2 border-rose-400 bg-rose-50 space-y-2.5">
                    <div className="flex items-start gap-2 text-xs text-rose-950">
                      <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">Konfirmasi Pemulihan dari Backup Supabase</p>
                        <p className="mt-0.5">
                          Ditemukan <b>{pendingRestoreFromSupabase.totalRows} baris data</b> (
                          {pendingRestoreFromSupabase.tableCount} tabel) dari cadangan Supabase. Data aplikasi saat ini akan diganti dengan cadangan ini.
                        </p>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setPendingRestoreFromSupabase(null)}
                        className="px-3 py-1 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-semibold cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmRestoreFromSupabase}
                        className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                      >
                        Konfirmasi &amp; Pulihkan
                      </button>
                    </div>
                  </div>
                )}

                {syncFeedback && (
                  <div
                    className={`p-3 rounded-lg text-xs flex items-start gap-2 ${
                      syncFeedback.ok
                        ? 'bg-emerald-100/70 text-emerald-900 border border-emerald-300'
                        : 'bg-amber-50 text-amber-900 border border-amber-300'
                    }`}
                  >
                    {syncFeedback.ok ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    )}
                    <span>{syncFeedback.message}</span>
                  </div>
                )}

                {!isConfigured && (
                  <p className="text-[11px] text-amber-700 italic">
                    * Hubungkan koneksi Backup Supabase terlebih dahulu untuk mencadangkan data dari Google Spreadsheet.
                  </p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'sql' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-sky-50 border border-sky-200 rounded-xl text-xs text-sky-900">
                <p>
                  Jalankan skrip ini di <b>Supabase SQL Editor</b> untuk menyiapkan {SUPABASE_TABLES.length} tabel penyimpanan backup dari Google Spreadsheet.
                </p>
                <button
                  type="button"
                  onClick={handleCopySql}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold cursor-pointer transition-colors shadow-2xs shrink-0"
                >
                  {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSql ? 'Tersalin!' : 'Salin Skrip SQL'}</span>
                </button>
              </div>

              <div className="relative">
                <pre className="p-4 bg-slate-900 text-slate-100 rounded-xl text-[11px] font-mono overflow-x-auto max-h-[350px] leading-relaxed border border-slate-800">
                  {SUPABASE_SQL_DDL}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'guide' && (
            <div className="space-y-4 text-xs text-slate-700">
              <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2.5">
                <h4 className="font-bold text-emerald-950 flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                  <span>1. Menghubungkan Spreadsheet Anda Tanpa Login Google:</span>
                </h4>
                <ol className="list-decimal pl-5 space-y-2">
                  <li>
                    Buka Google Spreadsheet yang sudah Anda buat, lalu masuk ke <b>Ekstensi &gt; Apps Script</b>.
                  </li>
                  <li>
                    Salin kode dari tab <b>Skrip Apps Script</b> di modal ini, tempelkan ke Apps Script Spreadsheet Anda, dan simpan.
                  </li>
                  <li>
                    Klik <b>Terapkan &gt; Deployment baru &gt; Jenis: Aplikasi Web</b>, pilih <b>Jalankan sebagai: Saya</b> dan <b>Yang memiliki akses: Siapa saja (Anyone)</b>.
                  </li>
                  <li>
                    Tempel <b>URL Aplikasi Web</b> yang dihasilkan ke tab <b>Koneksi Spreadsheet</b>, klik <b>Simpan &amp; Aktifkan Koneksi</b>, lalu klik <b>Unggah Data Lokal ke Spreadsheet</b>.
                  </li>
                </ol>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <h4 className="font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-sky-600" />
                  <span>2. Supabase Sebagai Backup Cadangan (Opsional):</span>
                </h4>
                <ol className="list-decimal pl-5 space-y-2">
                  <li>
                    Buat proyek di{' '}
                    <a
                      href="https://supabase.com"
                      target="_blank"
                      rel="noreferrer"
                      className="text-sky-600 font-bold hover:underline inline-flex items-center gap-0.5"
                    >
                      supabase.com <ExternalLink className="w-3 h-3" />
                    </a>{' '}
                    dan jalankan skrip dari tab <b>Skrip SQL Backup</b> di SQL Editor.
                  </li>
                  <li>
                    Masukkan <b>Project URL</b> &amp; <b>anon key</b> di tab <b>Backup Supabase</b>, lalu klik <b>Backup Spreadsheet ke Supabase</b>.
                  </li>
                </ol>
              </div>
            </div>
          )}
        </div>

        {/* Footer Modal */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
          <div className="text-[11px] text-slate-500">
            {sheetsConnected
              ? 'Utama: Google Spreadsheet Aktif (Tanpa Login)'
              : 'Utama: Penyimpanan Lokal'}
            {isConfigured ? ' · Backup Supabase Siap' : ''}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
