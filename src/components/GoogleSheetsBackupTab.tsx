import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  UploadCloud,
  DownloadCloud,
  ShieldAlert,
  RefreshCw,
  Zap,
  ArrowRight,
  Power,
  Code2,
} from 'lucide-react';
import {
  getSheetsConfig,
  saveSheetsConfig,
  clearSheetsConfig,
  isSheetsPrimaryActive,
  testSheetsConnection,
  ensureSheetTabsExist,
  backupDatabaseToSheets,
  fetchAllFromSheets,
  extractSpreadsheetId,
  SpreadsheetMetadata,
} from '../lib/googleSheets';
import { SUPABASE_TABLES } from '../lib/supabase';
import { useSimm } from '../context/SimmContext';
import { SekolahInfo } from '../types/simm';

interface Props {
  onOpenScriptTab?: () => void;
}

interface PendingUploadData {
  tablesData: Record<string, Record<string, unknown>[]>;
  totalRows: number;
  totalTables: number;
}

interface PendingFetchData {
  metadata: SpreadsheetMetadata;
  tablesData: Record<string, Record<string, unknown>[]>;
  totalRows: number;
}

export const GoogleSheetsBackupTab: React.FC<Props> = ({ onOpenScriptTab }) => {
  const { state, setState, showToast, refreshSheetsStatus } = useSimm();

  const [webAppUrl, setWebAppUrl] = useState('');
  const [spreadsheetInput, setSpreadsheetInput] = useState('');
  const [autoSync, setAutoSync] = useState(true);
  const [isConfigured, setIsConfigured] = useState(false);
  const [savedMeta, setSavedMeta] = useState<{
    title?: string;
    spreadsheetId?: string;
    spreadsheetUrl?: string;
    lastSyncAt?: string;
    lastSyncRows?: number;
  }>({});

  const [testResult, setTestResult] = useState<{
    ok: boolean;
    tablesReady: boolean;
    missingTabs: string[];
    message: string;
  } | null>(null);

  const [busyAction, setBusyAction] = useState<
    | null
    | 'testing'
    | 'saving'
    | 'creating_tabs'
    | 'preparing_upload'
    | 'uploading'
    | 'reading_fetch'
    | 'applying_fetch'
  >(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);

  const [pendingUpload, setPendingUpload] = useState<PendingUploadData | null>(null);
  const [pendingFetch, setPendingFetch] = useState<PendingFetchData | null>(null);
  const [pendingInitTabs, setPendingInitTabs] = useState<string[] | null>(null);

  useEffect(() => {
    const cfg = getSheetsConfig();
    setWebAppUrl(cfg.webAppUrl || '');
    setSpreadsheetInput(cfg.spreadsheetId || '');
    setAutoSync(cfg.autoSync ?? true);
    setIsConfigured(isSheetsPrimaryActive());
    setSavedMeta({
      title: cfg.title,
      spreadsheetId: cfg.spreadsheetId,
      spreadsheetUrl:
        cfg.spreadsheetUrl ||
        (cfg.spreadsheetId
          ? `https://docs.google.com/spreadsheets/d/${cfg.spreadsheetId}/edit`
          : undefined),
      lastSyncAt: cfg.lastSyncAt,
      lastSyncRows: cfg.lastSyncRows,
    });
  }, []);

  const handleTestConnection = async () => {
    if (!webAppUrl.trim()) {
      setTestResult({
        ok: false,
        tablesReady: false,
        missingTabs: [],
        message: 'Harap masukkan URL Web App Google Apps Script terlebih dahulu.',
      });
      return;
    }

    setBusyAction('testing');
    setTestResult(null);
    setFeedback(null);
    try {
      const res = await testSheetsConnection({
        webAppUrl: webAppUrl.trim(),
        spreadsheetId: spreadsheetInput.trim(),
      });
      setTestResult(res);
      if (res.ok && res.metadata) {
        setSavedMeta((prev) => ({
          ...prev,
          title: res.metadata?.title,
          spreadsheetId: res.metadata?.spreadsheetId,
          spreadsheetUrl: res.metadata?.spreadsheetUrl,
        }));
      }
      if (res.ok && res.tablesReady) {
        showToast('Koneksi & tab Google Spreadsheet siap digunakan tanpa login!');
      } else if (res.ok) {
        showToast('Terhubung ke Spreadsheet! Silakan klik "Siapkan Tab Tabel".');
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleSaveAndConnect = async () => {
    if (!webAppUrl.trim()) {
      setTestResult({
        ok: false,
        tablesReady: false,
        missingTabs: [],
        message: 'URL Web App Google Apps Script wajib diisi.',
      });
      return;
    }

    setBusyAction('saving');
    setFeedback(null);
    setTestResult(null);
    try {
      const check = await testSheetsConnection({
        webAppUrl: webAppUrl.trim(),
        spreadsheetId: spreadsheetInput.trim(),
      });
      setTestResult(check);

      if (!check.ok || !check.metadata) {
        showToast('Koneksi gagal. Periksa kembali URL Web App Apps Script Anda.');
        return;
      }

      const resolvedId = check.metadata.spreadsheetId || extractSpreadsheetId(spreadsheetInput);
      saveSheetsConfig({
        webAppUrl: webAppUrl.trim(),
        spreadsheetId: resolvedId,
        spreadsheetUrl: check.metadata.spreadsheetUrl,
        title: check.metadata.title,
        autoSync,
      });
      setSpreadsheetInput(resolvedId);
      setIsConfigured(true);
      setSavedMeta((prev) => ({
        ...prev,
        title: check.metadata?.title,
        spreadsheetId: resolvedId,
        spreadsheetUrl: check.metadata?.spreadsheetUrl,
      }));
      refreshSheetsStatus();

      showToast(
        check.tablesReady
          ? `Spreadsheet "${check.metadata.title}" berhasil terhubung & aktif penuh tanpa login Google!`
          : `Terhubung ke "${check.metadata.title}". Klik "Siapkan Tab Tabel" untuk melengkapi 22 tab tabel.`
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleDisconnect = () => {
    clearSheetsConfig();
    setWebAppUrl('');
    setSpreadsheetInput('');
    setIsConfigured(false);
    setSavedMeta({});
    setTestResult(null);
    setFeedback(null);
    setConfirmDisconnect(false);
    setPendingUpload(null);
    setPendingFetch(null);
    setPendingInitTabs(null);
    refreshSheetsStatus();
    showToast('Koneksi Google Spreadsheet diputuskan.');
  };

  const handleToggleAutoSync = () => {
    const nextAuto = !autoSync;
    setAutoSync(nextAuto);
    if (isConfigured) {
      const current = getSheetsConfig();
      saveSheetsConfig({
        ...current,
        autoSync: nextAuto,
      });
      showToast(
        nextAuto
          ? 'Sinkronisasi otomatis ke Spreadsheet diaktifkan.'
          : 'Sinkronisasi otomatis dijeda (sinkron manual tetap tersedia).'
      );
    }
  };

  const handleConfirmCreateMissingTabs = async () => {
    if (!pendingInitTabs) return;
    setBusyAction('creating_tabs');
    setFeedback(null);
    try {
      const meta = await ensureSheetTabsExist(
        ['Ringkasan_Database', ...pendingInitTabs],
        {
          webAppUrl: webAppUrl.trim(),
          spreadsheetId: spreadsheetInput.trim(),
        }
      );
      setPendingInitTabs(null);
      setTestResult({
        ok: true,
        tablesReady: true,
        missingTabs: [],
        message: `Seluruh ${SUPABASE_TABLES.length} tab tabel database kini lengkap di "${meta.title}".`,
      });
      setSavedMeta((prev) => ({
        ...prev,
        title: meta.title,
        spreadsheetId: meta.spreadsheetId,
        spreadsheetUrl: meta.spreadsheetUrl,
      }));
      showToast('Tab tabel yang kurang berhasil dibuat di Google Spreadsheet!');
    } catch (err) {
      setFeedback({
        ok: false,
        message: err instanceof Error ? err.message : 'Gagal membuat tab tabel.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const buildLocalDatasetMap = (): Record<string, Record<string, unknown>[]> => ({
    sekolah_info: [state.sekolahInfo as unknown as Record<string, unknown>],
    siswa: state.siswa as unknown as Record<string, unknown>[],
    profiles: state.profiles as unknown as Record<string, unknown>[],
    ppdb_gelombang: state.ppdbGelombang as unknown as Record<string, unknown>[],
    ppdb_pendaftar: state.ppdbPendaftar as unknown as Record<string, unknown>[],
    berita_sekolah: state.berita as unknown as Record<string, unknown>[],
    jadwal_pelajaran: state.jadwal as unknown as Record<string, unknown>[],
    piket_log_siswa: state.piketLogs as unknown as Record<string, unknown>[],
    nilai_siswa: state.nilai as unknown as Record<string, unknown>[],
    catatan_rapor: state.catatanRapor as unknown as Record<string, unknown>[],
    kas_administrasi: state.kas as unknown as Record<string, unknown>[],
    buku_tamu: state.bukuTamu as unknown as Record<string, unknown>[],
    galeri_kegiatan: state.galeriList as unknown as Record<string, unknown>[],
    agenda_akademik: state.agenda as unknown as Record<string, unknown>[],
    prestasi_sekolah: state.prestasiList as unknown as Record<string, unknown>[],
    fasilitas_sekolah: state.fasilitasList as unknown as Record<string, unknown>[],
    karya_siswa: state.karyaList as unknown as Record<string, unknown>[],
    dokumen_unduhan: state.dokumenList as unknown as Record<string, unknown>[],
    program_pilar: state.pilarProgramList as unknown as Record<string, unknown>[],
    absensi_harian: state.absensi as unknown as Record<string, unknown>[],
    guru_pengganti: state.guruPengganti as unknown as Record<string, unknown>[],
    jurnal_mengajar: state.jurnal as unknown as Record<string, unknown>[],
  });

  const handlePrepareUploadToSheets = () => {
    setBusyAction('preparing_upload');
    setFeedback(null);
    setPendingUpload(null);
    setPendingFetch(null);

    try {
      const localMap = buildLocalDatasetMap();
      const totalRows = Object.values(localMap).reduce((sum, arr) => sum + arr.length, 0);
      setPendingUpload({
        tablesData: localMap,
        totalRows,
        totalTables: Object.keys(localMap).length,
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleConfirmExecuteUpload = async () => {
    if (!pendingUpload) return;

    setBusyAction('uploading');
    setFeedback(null);
    try {
      const cfg = getSheetsConfig();
      const result = await backupDatabaseToSheets({
        tablesData: pendingUpload.tablesData,
        sourceLabel: 'Sinkronisasi Penuh Aplikasi SIMM',
        config: {
          ...cfg,
          webAppUrl: webAppUrl.trim() || cfg.webAppUrl,
          spreadsheetId: extractSpreadsheetId(spreadsheetInput) || cfg.spreadsheetId,
        },
      });

      const nowStr = new Date().toLocaleString('id-ID');
      saveSheetsConfig({
        webAppUrl: webAppUrl.trim() || cfg.webAppUrl,
        spreadsheetId: result.metadata.spreadsheetId,
        spreadsheetUrl: result.metadata.spreadsheetUrl,
        title: result.metadata.title,
        autoSync,
        lastSyncAt: nowStr,
        lastSyncRows: result.totalRows,
        lastSyncSource: 'Sinkronisasi Penuh Aplikasi',
      });

      setSavedMeta({
        title: result.metadata.title,
        spreadsheetId: result.metadata.spreadsheetId,
        spreadsheetUrl: result.metadata.spreadsheetUrl,
        lastSyncAt: nowStr,
        lastSyncRows: result.totalRows,
      });
      setPendingUpload(null);
      setTestResult({
        ok: true,
        tablesReady: true,
        missingTabs: [],
        message: `Seluruh ${result.totalTables} tabel (${result.totalRows} baris) tersinkron di "${result.metadata.title}".`,
      });

      const msg = `Berhasil menyinkronkan ${result.totalRows} baris data (${result.totalTables} tabel) ke Google Spreadsheet Anda!`;
      setFeedback({ ok: true, message: msg });
      showToast(msg);
    } catch (err) {
      setFeedback({
        ok: false,
        message: err instanceof Error ? err.message : 'Gagal mengunggah data ke Google Sheets.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handlePrepareFetchFromSheets = async () => {
    setBusyAction('reading_fetch');
    setFeedback(null);
    setPendingFetch(null);
    setPendingUpload(null);

    try {
      const res = await fetchAllFromSheets({
        webAppUrl: webAppUrl.trim(),
        spreadsheetId: spreadsheetInput.trim(),
      });
      setPendingFetch(res);
    } catch (err) {
      setFeedback({
        ok: false,
        message:
          err instanceof Error
            ? err.message
            : 'Gagal membaca data dari Google Spreadsheet.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleConfirmExecuteFetch = () => {
    if (!pendingFetch) return;

    setBusyAction('applying_fetch');
    setFeedback(null);
    try {
      const td = pendingFetch.tablesData;
      setState((prev) => ({
        ...prev,
        sekolahInfo:
          td.sekolah_info && td.sekolah_info.length > 0
            ? ({ ...prev.sekolahInfo, ...(td.sekolah_info[0] as Partial<SekolahInfo>) } as SekolahInfo)
            : prev.sekolahInfo,
        siswa: (td.siswa as unknown as typeof prev.siswa | undefined) ?? prev.siswa,
        profiles: (td.profiles as unknown as typeof prev.profiles | undefined) ?? prev.profiles,
        ppdbGelombang:
          (td.ppdb_gelombang as unknown as typeof prev.ppdbGelombang | undefined) ??
          prev.ppdbGelombang,
        ppdbPendaftar:
          (td.ppdb_pendaftar as unknown as typeof prev.ppdbPendaftar | undefined) ??
          prev.ppdbPendaftar,
        berita: (td.berita_sekolah as unknown as typeof prev.berita | undefined) ?? prev.berita,
        jadwal: (td.jadwal_pelajaran as unknown as typeof prev.jadwal | undefined) ?? prev.jadwal,
        piketLogs:
          (td.piket_log_siswa as unknown as typeof prev.piketLogs | undefined) ?? prev.piketLogs,
        nilai: (td.nilai_siswa as unknown as typeof prev.nilai | undefined) ?? prev.nilai,
        catatanRapor:
          (td.catatan_rapor as unknown as typeof prev.catatanRapor | undefined) ??
          prev.catatanRapor,
        kas: (td.kas_administrasi as unknown as typeof prev.kas | undefined) ?? prev.kas,
        bukuTamu: (td.buku_tamu as unknown as typeof prev.bukuTamu | undefined) ?? prev.bukuTamu,
        galeriList:
          (td.galeri_kegiatan as unknown as typeof prev.galeriList | undefined) ?? prev.galeriList,
        agenda: (td.agenda_akademik as unknown as typeof prev.agenda | undefined) ?? prev.agenda,
        prestasiList:
          (td.prestasi_sekolah as unknown as typeof prev.prestasiList | undefined) ??
          prev.prestasiList,
        fasilitasList:
          (td.fasilitas_sekolah as unknown as typeof prev.fasilitasList | undefined) ??
          prev.fasilitasList,
        karyaList: (td.karya_siswa as unknown as typeof prev.karyaList | undefined) ?? prev.karyaList,
        dokumenList:
          (td.dokumen_unduhan as unknown as typeof prev.dokumenList | undefined) ??
          prev.dokumenList,
        pilarProgramList:
          (td.program_pilar as unknown as typeof prev.pilarProgramList | undefined) ??
          prev.pilarProgramList,
        absensi: (td.absensi_harian as unknown as typeof prev.absensi | undefined) ?? prev.absensi,
        guruPengganti:
          (td.guru_pengganti as unknown as typeof prev.guruPengganti | undefined) ??
          prev.guruPengganti,
        jurnal: (td.jurnal_mengajar as unknown as typeof prev.jurnal | undefined) ?? prev.jurnal,
      }));

      const msg = `Berhasil mengunduh & memperbarui ${pendingFetch.totalRows} baris data (${
        Object.keys(td).length
      } tabel) dari Google Spreadsheet "${pendingFetch.metadata.title}".`;
      setPendingFetch(null);
      setFeedback({ ok: true, message: msg });
      showToast('Data terbaru berhasil ditarik dari Google Spreadsheet!');
    } catch (err) {
      setFeedback({
        ok: false,
        message: err instanceof Error ? err.message : 'Gagal memperbarui data aplikasi.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Status Banner */}
      <div
        className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 ${
          isConfigured
            ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
            : 'bg-amber-50 border-amber-200 text-amber-950'
        }`}
      >
        <div className="flex items-start gap-3 text-xs">
          <FileSpreadsheet
            className={`w-5 h-5 shrink-0 mt-0.5 ${
              isConfigured ? 'text-emerald-600' : 'text-amber-600'
            }`}
          />
          <div>
            <p className="font-bold text-sm">
              {isConfigured
                ? `Terhubung ke Spreadsheet "${savedMeta.title || 'Google Sheets Utama'}" (Tanpa Login Google)`
                : 'Hubungkan ke Google Spreadsheet yang Sudah Anda Buat'}
            </p>
            <p className="mt-0.5 opacity-90 leading-relaxed">
              {isConfigured
                ? 'Aplikasi otomatis memuat & menyimpan seluruh perubahan di 22 tabel langsung ke Spreadsheet Anda tanpa perlu login akun Google.'
                : 'Cukup pasang skrip konektor 1x di Spreadsheet Anda (Ekstensi > Apps Script), lalu tempel URL Web App di bawah ini—siap dipakai semua pengguna tanpa login Google.'}
            </p>
            {savedMeta.lastSyncAt && (
              <p className="mt-1 font-semibold text-emerald-800">
                Sinkron penuh terakhir: {savedMeta.lastSyncAt} ({savedMeta.lastSyncRows} baris)
              </p>
            )}
          </div>
        </div>

        {savedMeta.spreadsheetUrl && (
          <a
            href={savedMeta.spreadsheetUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0 shadow-2xs"
          >
            <span>Buka Sheets</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {/* Form Input Kredensial Langsung (Mirip Konfigurasi Supabase) */}
      <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-800">
            Konfigurasi Koneksi Langsung (Tanpa Login Google)
          </span>
          {onOpenScriptTab && (
            <button
              type="button"
              onClick={onOpenScriptTab}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[11px] font-bold cursor-pointer transition-colors"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Ambil Skrip Apps Script</span>
            </button>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            URL Web App Google Apps Script <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={webAppUrl}
            onChange={(e) => setWebAppUrl(e.target.value)}
            placeholder="https://script.google.com/macros/s/AKfycb.../exec"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
          <p className="text-[11px] text-slate-500 mt-1">
            Didapat dari Google Spreadsheet Anda &gt; <b>Ekstensi &gt; Apps Script &gt; Terapkan &gt; Aplikasi Web</b> (Akses: Siapa saja).
          </p>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Link atau ID Spreadsheet Anda <span className="font-normal text-slate-500">(Opsional jika skrip dibuat di dalam spreadsheet tersebut)</span>
          </label>
          <input
            type="text"
            value={spreadsheetInput}
            onChange={(e) => setSpreadsheetInput(e.target.value)}
            placeholder="https://docs.google.com/spreadsheets/d/.../edit atau ID langsung"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        <label className="inline-flex items-start gap-2 text-xs font-semibold text-slate-800 cursor-pointer select-none pt-1">
          <input
            type="checkbox"
            checked={autoSync}
            onChange={handleToggleAutoSync}
            className="w-4 h-4 mt-0.5 accent-emerald-600 rounded cursor-pointer"
          />
          <span>
            Auto-Sync 2 Arah Real-time (Aplikasi ↔ Google Spreadsheet)
            <span className="block text-[11px] font-normal text-slate-500">
              Setiap edit di aplikasi langsung tersimpan ke Sheets, dan perubahan di Sheets otomatis ditarik tiap 12 detik &amp; saat tab aktif.
            </span>
          </span>
        </label>

        {/* Tombol Aksi Koneksi */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
          <button
            type="button"
            onClick={handleTestConnection}
            disabled={busyAction !== null}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer transition-colors shadow-2xs"
          >
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span>{busyAction === 'testing' ? 'Menguji...' : 'Uji Koneksi'}</span>
          </button>

          <button
            type="button"
            onClick={handleSaveAndConnect}
            disabled={busyAction !== null}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer transition-colors shadow-xs"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>
              {busyAction === 'saving' ? 'Menyimpan...' : 'Simpan & Aktifkan Koneksi'}
            </span>
          </button>

          {isConfigured && !confirmDisconnect && (
            <button
              type="button"
              onClick={() => setConfirmDisconnect(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold cursor-pointer transition-colors"
            >
              <Power className="w-3.5 h-3.5" />
              <span>Putuskan Koneksi</span>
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
                ? testResult.tablesReady
                  ? 'bg-emerald-100/70 text-emerald-900 border border-emerald-300'
                  : 'bg-amber-50 text-amber-900 border border-amber-300'
                : 'bg-red-100/70 text-red-800 border border-red-300'
            }`}
          >
            <div className="flex items-start gap-2 flex-1 min-w-0">
              {testResult.ok && testResult.tablesReady ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              )}
              <span>{testResult.message}</span>
            </div>
            {testResult.ok && !testResult.tablesReady && testResult.missingTabs.length > 0 && (
              <button
                type="button"
                onClick={() => setPendingInitTabs(testResult.missingTabs)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold shrink-0 cursor-pointer"
              >
                <span>Siapkan Tab Tabel ({testResult.missingTabs.length})</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Operasi Sinkronisasi Dua Arah */}
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <RefreshCw className="w-3.5 h-3.5 text-emerald-600" />
            <span>Sinkronisasi Data Dua Arah</span>
          </h4>
          <span className="text-[11px] text-slate-500">
            {SUPABASE_TABLES.length} Tabel Madrasah &amp; Website
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handlePrepareUploadToSheets}
            disabled={busyAction !== null || !isConfigured}
            className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer transition-colors shadow-xs"
          >
            {busyAction === 'preparing_upload' || busyAction === 'uploading' ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <UploadCloud className="w-4 h-4" />
            )}
            <span>
              {busyAction === 'uploading'
                ? 'Mengunggah...'
                : 'Unggah Data Lokal ke Spreadsheet'}
            </span>
          </button>

          <button
            type="button"
            onClick={handlePrepareFetchFromSheets}
            disabled={busyAction !== null || !isConfigured}
            className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-50 text-slate-700 text-xs font-bold cursor-pointer transition-colors shadow-2xs"
          >
            {busyAction === 'reading_fetch' || busyAction === 'applying_fetch' ? (
              <RefreshCw className="w-4 h-4 animate-spin text-sky-600" />
            ) : (
              <DownloadCloud className="w-4 h-4 text-sky-600" />
            )}
            <span>
              {busyAction === 'reading_fetch'
                ? 'Membaca Spreadsheet...'
                : 'Tarik Data Terbaru dari Spreadsheet'}
            </span>
          </button>
        </div>

        {!isConfigured && (
          <p className="text-[11px] text-amber-700 italic">
            * Simpan &amp; aktifkan koneksi Web App Apps Script terlebih dahulu untuk melakukan sinkronisasi data.
          </p>
        )}
      </div>

      {/* Konfirmasi Pembuatan Tab Tabel yang Kurang */}
      {pendingInitTabs && (
        <div className="p-4 rounded-xl border-2 border-amber-400 bg-amber-50 space-y-3">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-950 space-y-1">
              <p className="font-bold text-sm">Konfirmasi Penambahan Tab Tabel Spreadsheet</p>
              <p>
                Sistem akan menambahkan <b>{pendingInitTabs.length} tab tabel</b> (plus tab{' '}
                <code>Ringkasan_Database</code>) ke spreadsheet Anda. Tab yang sudah ada tidak akan dihapus.
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPendingInitTabs(null)}
              disabled={busyAction === 'creating_tabs'}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmCreateMissingTabs}
              disabled={busyAction === 'creating_tabs'}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {busyAction === 'creating_tabs' ? 'Membuat Tab...' : 'Konfirmasi & Buat Tab'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Konfirmasi Wajib Sebelum Mengunggah Penuh */}
      {pendingUpload && (
        <div className="p-4 rounded-xl border-2 border-amber-400 bg-amber-50 space-y-3">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-950 space-y-1">
              <p className="font-bold text-sm">
                Konfirmasi Unggah Data Penuh ke Google Spreadsheet
              </p>
              <p>
                Operasi ini akan memperbarui seluruh isi <b>{pendingUpload.totalTables} tab tabel</b> ({pendingUpload.totalRows} baris data) + tab <code>Ringkasan_Database</code> di Spreadsheet Anda.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setPendingUpload(null)}
              disabled={busyAction === 'uploading'}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmExecuteUpload}
              disabled={busyAction === 'uploading'}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer shadow-xs"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {busyAction === 'uploading'
                  ? 'Menyimpan ke Sheets...'
                  : 'Konfirmasi & Unggah ke Sheets'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Konfirmasi Wajib Sebelum Menarik Data */}
      {pendingFetch && (
        <div className="p-4 rounded-xl border-2 border-sky-400 bg-sky-50 space-y-3">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
            <div className="text-xs text-sky-950 space-y-1">
              <p className="font-bold text-sm">
                Konfirmasi Tarik Data dari Google Spreadsheet
              </p>
              <p>
                Ditemukan <b>{pendingFetch.totalRows} baris data</b> pada{' '}
                <b>{Object.keys(pendingFetch.tablesData).length} tabel</b> di spreadsheet{' '}
                <b>&ldquo;{pendingFetch.metadata.title}&rdquo;</b>. Data di aplikasi akan diperbarui sesuai isi spreadsheet tersebut.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setPendingFetch(null)}
              disabled={busyAction === 'applying_fetch'}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmExecuteFetch}
              disabled={busyAction === 'applying_fetch'}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer shadow-xs"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {busyAction === 'applying_fetch'
                  ? 'Memperbarui Aplikasi...'
                  : 'Konfirmasi & Terapkan Data'}
              </span>
            </button>
          </div>
        </div>
      )}

      {feedback && (
        <div
          className={`p-3 rounded-xl text-xs flex items-start gap-2 border ${
            feedback.ok
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-red-50 border-red-300 text-red-900'
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}
    </div>
  );
};
