import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  CheckCircle2,
  Code2,
  Copy,
  Database,
  ExternalLink,
  FileSpreadsheet,
  Link2,
  LogOut,
  Plus,
  RefreshCw,
  X,
} from 'lucide-react';
import { useSimm } from '../context/SimmContext';
import {
  buildPpdbAppsScriptCode,
  isValidAppsScriptWebAppUrl,
} from '../lib/ppdbAppsScriptTemplate';
import {
  createPpdbSpreadsheet,
  extractSpreadsheetId,
  fetchSpreadsheetMetadata,
  getInMemoryGoogleSheetsToken,
  readPpdbFromSheet,
} from '../lib/ppdbGoogleSheets';
import type { PpdbGelombang, PpdbPendaftar } from '../types/simm';

type ConfirmAction =
  | { kind: 'create_sheet' }
  | {
      kind: 'push_sheet';
      spreadsheetId: string;
      spreadsheetTitle: string;
      sheetName: string;
      gelombangSheetName: string;
      pendaftarCount: number;
      gelombangCount: number;
    }
  | {
      kind: 'enable_autosync';
      spreadsheetId: string;
      spreadsheetTitle: string;
      sheetName: string;
      gelombangSheetName: string;
    }
  | {
      kind: 'import_sheet';
      spreadsheetTitle: string;
      sheetName: string;
      gelombangSheetName?: string;
      rows: Array<Partial<PpdbPendaftar>>;
      gelombangRows: Array<Partial<PpdbGelombang>>;
      skippedRows: number;
    };

const PPDB_SCHEMA_SQL = `create table if not exists public.ppdb_pendaftar (
  id text primary key,
  no_registrasi text unique not null,
  gelombang_id text not null,
  nama_lengkap text not null,
  nik text not null default '-',
  jenis_kelamin text not null check (jenis_kelamin in ('L', 'P')),
  tempat_lahir text not null default '',
  tanggal_lahir text not null default '',
  usia text not null default '',
  asal_tk_ra text not null,
  nama_ayah text not null,
  nama_ibu text not null default '',
  no_hp_ortu text not null,
  alamat text not null default '',
  berkas_akta text default '',
  berkas_kk text default '',
  berkas_ktp_ortu text default '',
  berkas_ijazah text default '',
  berkas_foto text default '',
  berkas_bukti_bayar text default '',
  jalur_pilihan text not null default 'Reguler',
  nilai_observasi integer,
  status_seleksi text not null default 'Menunggu Verifikasi'
    check (status_seleksi in ('Menunggu Verifikasi', 'Berkas Lengkap', 'Diterima', 'Sudah Masuk Kelas', 'Ditolak')),
  catatan_verifikator text default '',
  tanggal_daftar text not null,
  updated_at timestamptz not null default now()
);

alter table public.ppdb_pendaftar add column if not exists usia text not null default '';
alter table public.ppdb_pendaftar add column if not exists berkas_ktp_ortu text default '';
alter table public.ppdb_pendaftar add column if not exists berkas_ijazah text default '';
alter table public.ppdb_pendaftar add column if not exists berkas_bukti_bayar text default '';
alter table public.ppdb_pendaftar add column if not exists nilai_observasi integer;

create index if not exists idx_ppdb_pendaftar_no_reg on public.ppdb_pendaftar (no_registrasi);
create index if not exists idx_ppdb_pendaftar_nik on public.ppdb_pendaftar (nik);
alter table public.ppdb_pendaftar enable row level security;

drop policy if exists "ppdb_public_insert_only" on public.ppdb_pendaftar;
create policy "ppdb_public_insert_only"
  on public.ppdb_pendaftar for insert to anon, authenticated
  with check (status_seleksi = 'Menunggu Verifikasi');

create table if not exists public.ppdb_gelombang (
  id text primary key,
  kode text not null,
  nama text not null,
  jalur text not null default 'Reguler',
  tanggal_buka text not null,
  tanggal_tutup text not null,
  kuota_total integer not null default 28,
  status text not null default 'Akan Datang'
    check (status in ('Dibuka', 'Akan Datang', 'Ditutup')),
  keterangan text not null default '',
  gambar text default '',
  updated_at timestamptz not null default now()
);

alter table public.ppdb_gelombang enable row level security;

drop policy if exists "ppdb_gelombang_public_read" on public.ppdb_gelombang;
create policy "ppdb_gelombang_public_read"
  on public.ppdb_gelombang for select to anon, authenticated
  using (true);`;

export const PpdbIntegrationsPanel: React.FC = () => {
  const {
    sekolahInfo,
    ppdbPendaftar,
    ppdbGelombang,
    ppdbIntegrationStatus,
    googleSheetsConnected,
    googleSheetsEmail,
    sheetsAutoSyncConfirmedSession,
    sheetsAutoSyncBusy,
    sheetsAutoSyncError,
    getPpdbIntegrationStatus,
    savePpdbSheetsConfig,
    connectGoogleSheetsAccount,
    disconnectGoogleSheetsAccount,
    enableSheetsAutoSyncSession,
    disableSheetsAutoSync,
    syncAllPpdbToSheetsNow,
    syncPpdbWithSupabase,
    importPpdbFromSheets,
    syncPpdbWithAppsScript,
    showToast,
  } = useSimm();

  const [loadingStatus, setLoadingStatus] = useState(true);
  const [supaBusy, setSupaBusy] = useState<'push' | 'pull' | 'two_way' | null>(null);
  const [supaNotice, setSupaNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);

  const [sheetsTabMode, setSheetsTabMode] = useState<'appscript' | 'oauth'>('appscript');
  const [appsScriptInput, setAppsScriptInput] = useState<string>('');
  const [appsScriptBusy, setAppsScriptBusy] = useState<
    'connect_and_push' | 'push' | 'pull' | 'two_way' | null
  >(null);
  const [appsScriptNotice, setAppsScriptNotice] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [showAppsScriptCode, setShowAppsScriptCode] = useState(false);
  const [copiedAppsScript, setCopiedAppsScript] = useState(false);

  const [spreadsheetInput, setSpreadsheetInput] = useState<string>('');
  const [sheetTabs, setSheetTabs] = useState<string[]>([]);
  const [sheetsBusy, setSheetsBusy] = useState(false);
  const [sheetsNotice, setSheetsNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);

  const supabaseReady = Boolean(ppdbIntegrationStatus?.supabaseReady);
  const supabaseStatus =
    ppdbIntegrationStatus?.supabaseStatus ||
    (ppdbIntegrationStatus?.supabaseConfigured ? 'ready' : 'not_configured');
  const supabaseMessage = ppdbIntegrationStatus?.supabaseMessage || '';
  const supabaseTable = ppdbIntegrationStatus?.supabaseTable || 'ppdb_pendaftar';
  const supabaseGelombangTable =
    ppdbIntegrationStatus?.supabaseGelombangTable || 'ppdb_gelombang';
  const lastSupabaseSyncAt = ppdbIntegrationStatus?.lastSupabaseSyncAt;

  const sheetsConfig = ppdbIntegrationStatus?.sheetsConfig;
  const spreadsheetId = sheetsConfig?.spreadsheetId || '';
  const spreadsheetTitle = sheetsConfig?.spreadsheetTitle || '';
  const selectedSheetName = sheetsConfig?.sheetName || 'Pendaftar PPDB';
  const selectedGelombangSheetName = sheetsConfig?.gelombangSheetName || 'Gelombang PPDB';
  const autoSyncSavedEnabled = Boolean(sheetsConfig?.autoSyncEnabled);
  const lastSyncedAt = sheetsConfig?.lastSyncedAt || '';

  const appsScriptUrl = sheetsConfig?.appsScriptUrl || '';
  const appsScriptAutoSync = Boolean(sheetsConfig?.appsScriptAutoSync);
  const lastAppsScriptSyncAt = sheetsConfig?.lastAppsScriptSyncAt || '';
  const lastAppsScriptError = sheetsConfig?.lastAppsScriptError || '';

  const loadIntegrationStatus = useCallback(async () => {
    setLoadingStatus(true);
    const status = await getPpdbIntegrationStatus();
    if (status?.sheetsConfig.spreadsheetId) {
      setSpreadsheetInput(status.sheetsConfig.spreadsheetId);
    }
    if (status?.sheetsConfig.appsScriptUrl) {
      setAppsScriptInput(status.sheetsConfig.appsScriptUrl);
    }
    setLoadingStatus(false);
  }, [getPpdbIntegrationStatus]);

  useEffect(() => {
    void loadIntegrationStatus();
  }, [loadIntegrationStatus]);

  useEffect(() => {
    if (spreadsheetId && !spreadsheetInput) {
      setSpreadsheetInput(spreadsheetId);
    }
  }, [spreadsheetId, spreadsheetInput]);

  useEffect(() => {
    if (appsScriptUrl && !appsScriptInput) {
      setAppsScriptInput(appsScriptUrl);
    }
  }, [appsScriptUrl, appsScriptInput]);

  const handleSupabaseSync = async (direction: 'push' | 'pull' | 'two_way') => {
    setSupaBusy(direction);
    setSupaNotice(null);
    const res = await syncPpdbWithSupabase(direction);
    setSupaBusy(null);
    if (!res.ok) {
      const msg = res.error || 'Sinkronisasi Supabase PPDB gagal.';
      setSupaNotice({ ok: false, text: msg });
      showToast(msg);
      return;
    }
    const label =
      direction === 'push'
        ? `${res.pushedCount ?? 0} pendaftar & ${res.gelombangPushedCount ?? 0} gelombang PPDB dikirim ke Supabase.`
        : direction === 'pull'
        ? `${res.pulledCount ?? 0} pendaftar & ${res.gelombangPulledCount ?? 0} gelombang PPDB ditarik dari Supabase.`
        : `Sinkron 2 arah PPDB selesai (${res.pulledCount ?? 0} pendaftar & ${res.gelombangPulledCount ?? 0} gelombang ditarik, ${res.pushedCount ?? 0} dikirim).`;
    setSupaNotice({ ok: true, text: label });
    showToast(label);
  };

  const handleConnectGoogle = async () => {
    setSheetsBusy(true);
    setSheetsNotice(null);
    try {
      const session = await connectGoogleSheetsAccount();
      setSheetsNotice({
        ok: true,
        text: `Akun Google terhubung (${session.email || session.displayName}).`,
      });
      if (spreadsheetId) {
        try {
          const meta = await fetchSpreadsheetMetadata(session.accessToken, spreadsheetId);
          setSheetTabs(meta.sheets);
          const nextTab = meta.sheets.includes(selectedSheetName)
            ? selectedSheetName
            : meta.sheets[0];
          await savePpdbSheetsConfig({
            spreadsheetId: meta.spreadsheetId,
            spreadsheetTitle: meta.title,
            sheetName: nextTab,
            gelombangSheetName: selectedGelombangSheetName,
          });
        } catch {
          // Biarkan pengguna memilih atau membuat spreadsheet baru
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menghubungkan akun Google.';
      setSheetsNotice({ ok: false, text: msg });
    } finally {
      setSheetsBusy(false);
    }
  };

  const handleDisconnectGoogle = async () => {
    await disconnectGoogleSheetsAccount();
    setSheetsNotice(null);
    showToast('Sesi Google Sheets diputuskan.');
  };

  const handleLoadSpreadsheetMetadata = async () => {
    const token = getInMemoryGoogleSheetsToken();
    if (!token) {
      setSheetsNotice({ ok: false, text: 'Hubungkan akun Google terlebih dahulu.' });
      return;
    }
    const cleanId = extractSpreadsheetId(spreadsheetInput);
    if (!cleanId) {
      setSheetsNotice({ ok: false, text: 'Masukkan URL atau ID Google Spreadsheet yang valid.' });
      return;
    }
    setSheetsBusy(true);
    setSheetsNotice(null);
    try {
      const meta = await fetchSpreadsheetMetadata(token, cleanId);
      setSpreadsheetInput(meta.spreadsheetId);
      setSheetTabs(meta.sheets);
      const chosenTab = meta.sheets.includes(selectedSheetName)
        ? selectedSheetName
        : meta.sheets[0];
      await savePpdbSheetsConfig({
        spreadsheetId: meta.spreadsheetId,
        spreadsheetTitle: meta.title,
        sheetName: chosenTab,
        gelombangSheetName: selectedGelombangSheetName || 'Gelombang PPDB',
      });
      setSheetsNotice({
        ok: true,
        text: `Terhubung ke "${meta.title}" (${meta.sheets.length} tab ditemukan).`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal membaca metadata Spreadsheet.';
      setSheetsNotice({ ok: false, text: msg });
    } finally {
      setSheetsBusy(false);
    }
  };

  const handlePrepareImportFromSheet = async () => {
    const token = getInMemoryGoogleSheetsToken();
    if (!token || !spreadsheetId) {
      setSheetsNotice({ ok: false, text: 'Hubungkan Google dan pilih Spreadsheet terlebih dahulu.' });
      return;
    }
    setSheetsBusy(true);
    setSheetsNotice(null);
    try {
      const result = await readPpdbFromSheet(
        token,
        spreadsheetId,
        selectedSheetName,
        selectedGelombangSheetName
      );
      if (result.resolvedSheetName && result.resolvedSheetName !== selectedSheetName) {
        await savePpdbSheetsConfig({ sheetName: result.resolvedSheetName });
      }
      if (result.rows.length === 0 && result.gelombangRows.length === 0) {
        setSheetsNotice({
          ok: false,
          text: `Tidak ada baris PPDB yang valid di tab "${result.resolvedSheetName}".`,
        });
        return;
      }
      setConfirmAction({
        kind: 'import_sheet',
        spreadsheetTitle: spreadsheetTitle || spreadsheetId,
        sheetName: result.resolvedSheetName,
        gelombangSheetName: result.resolvedGelombangSheetName,
        rows: result.rows,
        gelombangRows: result.gelombangRows,
        skippedRows: result.skippedRows,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal membaca data Google Sheets.';
      setSheetsNotice({ ok: false, text: msg });
    } finally {
      setSheetsBusy(false);
    }
  };

  const handleConfirmSheetMutation = async () => {
    if (!confirmAction) return;
    const token = getInMemoryGoogleSheetsToken();
    if (!token) {
      setConfirmAction(null);
      setSheetsNotice({ ok: false, text: 'Sesi Google berakhir. Silakan hubungkan kembali.' });
      return;
    }

    const action = confirmAction;
    setConfirmAction(null);
    setSheetsBusy(true);
    setSheetsNotice(null);

    try {
      if (action.kind === 'create_sheet') {
        const meta = await createPpdbSpreadsheet(token, sekolahInfo.nama_madrasah);
        setSpreadsheetInput(meta.spreadsheetId);
        setSheetTabs(meta.sheets);
        await savePpdbSheetsConfig({
          spreadsheetId: meta.spreadsheetId,
          spreadsheetTitle: meta.title,
          sheetName: 'Pendaftar PPDB',
          gelombangSheetName: 'Gelombang PPDB',
          autoSyncEnabled: true,
        });
        const okAuto = await enableSheetsAutoSyncSession(meta.spreadsheetId);
        const msg = okAuto
          ? `Spreadsheet baru "${meta.title}" berhasil dibuat (tab Pendaftar PPDB & Gelombang PPDB) dan Auto-Sync otomatis diaktifkan.`
          : `Spreadsheet baru "${meta.title}" berhasil dibuat.`;
        setSheetsNotice({ ok: true, text: msg });
        showToast('Spreadsheet PPDB baru berhasil dibuat & tersinkron.');
      } else if (action.kind === 'push_sheet') {
        const writeRes = await syncAllPpdbToSheetsNow({
          spreadsheetId: action.spreadsheetId,
          spreadsheetTitle: action.spreadsheetTitle,
          sheetName: action.sheetName,
          gelombangSheetName: action.gelombangSheetName,
        });
        const msg = `${writeRes.updatedPendaftarRows} pendaftar & ${writeRes.updatedGelombangRows} gelombang PPDB berhasil disinkronkan ke Google Sheets (${writeRes.resolvedSheetName} & ${writeRes.resolvedGelombangSheetName}).`;
        setSheetsNotice({ ok: true, text: msg });
        showToast(msg);
      } else if (action.kind === 'enable_autosync') {
        const ok = await enableSheetsAutoSyncSession(action.spreadsheetId);
        if (ok) {
          const msg = `Sinkronisasi otomatis Google Spreadsheet aktif untuk "${action.spreadsheetTitle}" (tab ${action.sheetName} & ${action.gelombangSheetName}).`;
          setSheetsNotice({ ok: true, text: msg });
          showToast('Sinkronisasi otomatis Google Spreadsheet PPDB diaktifkan.');
        } else {
          setSheetsNotice({
            ok: false,
            text: 'Gagal mengaktifkan sinkronisasi otomatis Google Spreadsheet.',
          });
        }
      } else if (action.kind === 'import_sheet') {
        const importRes = await importPpdbFromSheets(action.rows, action.gelombangRows);
        if (!importRes.ok) {
          setSheetsNotice({ ok: false, text: importRes.error || 'Gagal mengimpor data PPDB.' });
        } else {
          const msg = `${importRes.importedCount ?? 0} pendaftar & ${importRes.gelombangImportedCount ?? 0} gelombang PPDB berhasil diimpor dari Google Sheets${
            importRes.supabaseSynced ? ' & otomatis tersinkron ke Supabase' : ''
          }.`;
          setSheetsNotice({ ok: true, text: msg });
          showToast(msg);
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Operasi Google Sheets gagal.';
      setSheetsNotice({ ok: false, text: msg });
    } finally {
      setSheetsBusy(false);
    }
  };

  const generatedAppsScriptCode = buildPpdbAppsScriptCode({
    appOrigin: typeof window !== 'undefined' ? window.location.origin : '',
    pendaftarSheetName: selectedSheetName,
    gelombangSheetName: selectedGelombangSheetName,
    madrasahName: sekolahInfo.nama_madrasah,
  });

  const handleAppsScriptAction = async (
    action: 'connect_and_push' | 'push' | 'pull' | 'two_way'
  ) => {
    const targetUrl = (appsScriptInput || appsScriptUrl).trim();
    if (!isValidAppsScriptWebAppUrl(targetUrl)) {
      setAppsScriptNotice({
        ok: false,
        text: 'Masukkan URL Web App Apps Script yang valid (berawalan https://script.google.com/macros/s/ dan berakhiran /exec).',
      });
      return;
    }

    setAppsScriptBusy(action);
    setAppsScriptNotice(null);
    const res = await syncPpdbWithAppsScript({
      action,
      appsScriptUrl: targetUrl,
    });
    setAppsScriptBusy(null);

    if (!res.ok) {
      const msg = res.error || 'Gagal menyinkronkan data PPDB ke Google Apps Script.';
      setAppsScriptNotice({ ok: false, text: msg });
      showToast(msg);
      return;
    }

    const msg =
      action === 'connect_and_push'
        ? `Terhubung! ${res.updatedPendaftar ?? 0} pendaftar & ${res.updatedGelombang ?? 0} gelombang PPDB terkirim ke Spreadsheet dan Auto-Sync aktif.`
        : action === 'push'
        ? `${res.updatedPendaftar ?? 0} pendaftar & ${res.updatedGelombang ?? 0} gelombang PPDB berhasil dikirim ke Spreadsheet via Apps Script.`
        : action === 'pull'
        ? `${res.pulledPendaftar ?? 0} pendaftar & ${res.pulledGelombang ?? 0} gelombang PPDB berhasil ditarik dari Spreadsheet.`
        : `Sinkron 2 arah Apps Script selesai (${res.pulledPendaftar ?? 0} ditarik, ${res.updatedPendaftar ?? 0} pendaftar & ${res.updatedGelombang ?? 0} gelombang dikirim).`;
    setAppsScriptNotice({ ok: true, text: msg });
    showToast(msg);
  };

  const handleToggleAppsScriptAutoSync = async (nextEnabled: boolean) => {
    const ok = await savePpdbSheetsConfig({ appsScriptAutoSync: nextEnabled });
    if (ok) {
      showToast(
        nextEnabled
          ? 'Auto-Sync Google Apps Script PPDB diaktifkan.'
          : 'Auto-Sync Google Apps Script PPDB dinonaktifkan.'
      );
    }
  };

  const handleDisconnectAppsScript = async () => {
    const ok = await savePpdbSheetsConfig({ appsScriptUrl: '', appsScriptAutoSync: false });
    if (ok) {
      setAppsScriptInput('');
      setAppsScriptNotice(null);
      showToast('Koneksi URL Google Apps Script dihapus.');
    }
  };

  const isAutoSyncLiveNow =
    googleSheetsConnected && sheetsAutoSyncConfirmedSession && autoSyncSavedEnabled && Boolean(spreadsheetId);

  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-5 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-bold text-[#0F172A]">
            Sinkronisasi Otomatis Seluruh Bagian PPDB (Supabase &amp; Google Spreadsheet)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Seluruh modul PPDB — pendaftaran online, berkas, status seleksi, nilai observasi, dan
            pengaturan Gelombang/Kuota PPDB — terhubung dan tersinkron otomatis antara server,
            Supabase (<span className="font-mono">{supabaseTable}</span> &amp;{' '}
            <span className="font-mono">{supabaseGelombangTable}</span>), dan Google Spreadsheet.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 text-xs font-semibold">
            {ppdbPendaftar.length} Pendaftar · {ppdbGelombang.length} Gelombang
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* KARTU 1: SUPABASE KHUSUS SELURUH PPDB */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <Database className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0F172A]">Supabase PPDB (Auto-Sync)</h3>
                  <p className="text-xs text-slate-500">
                    Tabel: <span className="font-mono text-slate-700">{supabaseTable}</span> &amp;{' '}
                    <span className="font-mono text-slate-700">{supabaseGelombangTable}</span>
                  </p>
                </div>
              </div>
              {loadingStatus ? (
                <span className="text-xs text-slate-400">Memeriksa...</span>
              ) : supabaseStatus === 'ready' ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Auto-Sync Aktif</span>
                </span>
              ) : supabaseStatus === 'missing_table' ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Tabel Belum Lengkap</span>
                </span>
              ) : supabaseStatus === 'invalid_key' || supabaseStatus === 'error' ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{supabaseStatus === 'invalid_key' ? 'Kunci API Tidak Valid' : 'Gangguan Koneksi'}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Belum Diatur</span>
                </span>
              )}
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {supabaseMessage ||
                'Atur SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY pada environment server (.env) serta jalankan file supabase/schema.sql untuk mengaktifkan sinkronisasi otomatis seluruh data PPDB.'}
            </p>

            {lastSupabaseSyncAt && supabaseReady && (
              <p className="text-[11px] text-emerald-700 font-medium">
                Sinkronisasi latar belakang Supabase terakhir:{' '}
                {new Date(lastSupabaseSyncAt).toLocaleString('id-ID')}
              </p>
            )}

            {supabaseStatus === 'missing_table' && (
              <div className="rounded-lg border border-amber-200 bg-amber-50/90 p-3 space-y-2 text-xs text-amber-900">
                <p className="font-semibold">
                  Langkah Terakhir: Jalankan SQL agar tabel{' '}
                  <span className="font-mono">{supabaseTable}</span> &amp;{' '}
                  <span className="font-mono">{supabaseGelombangTable}</span> aktif di Supabase
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(PPDB_SCHEMA_SQL);
                        setCopiedSql(true);
                        showToast('Script SQL PPDB lengkap berhasil disalin. Tempel dan jalankan di SQL Editor Supabase.');
                        setTimeout(() => setCopiedSql(false), 3000);
                      } catch {
                        showToast('Salin isi file supabase/schema.sql secara manual ke SQL Editor Supabase.');
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedSql ? 'SQL Tersalin' : 'Salin SQL Schema PPDB'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={loadingStatus}
                    onClick={() => void loadIntegrationStatus()}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-amber-300 bg-white hover:bg-amber-100 text-amber-900 text-xs font-semibold cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Periksa Ulang</span>
                  </button>
                </div>
              </div>
            )}

            {supaNotice && (
              <div
                className={`p-2.5 rounded-lg border text-xs ${
                  supaNotice.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                {supaNotice.text}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!supabaseReady || supaBusy !== null}
              onClick={() => void handleSupabaseSync('push')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              <ArrowUpFromLine className="w-3.5 h-3.5" />
              <span>{supaBusy === 'push' ? 'Mengirim...' : 'Kirim ke Supabase'}</span>
            </button>
            <button
              type="button"
              disabled={!supabaseReady || supaBusy !== null}
              onClick={() => void handleSupabaseSync('pull')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:bg-slate-100 disabled:text-slate-400 text-slate-700 text-xs font-semibold cursor-pointer transition-colors"
            >
              <ArrowDownToLine className="w-3.5 h-3.5" />
              <span>{supaBusy === 'pull' ? 'Menarik...' : 'Tarik dari Supabase'}</span>
            </button>
            <button
              type="button"
              disabled={!supabaseReady || supaBusy !== null}
              onClick={() => void handleSupabaseSync('two_way')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 disabled:bg-slate-100 disabled:border-slate-200 disabled:text-slate-400 text-emerald-800 text-xs font-semibold cursor-pointer transition-colors"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>{supaBusy === 'two_way' ? 'Menyinkron...' : 'Sinkron 2 Arah'}</span>
            </button>
            {supabaseStatus !== 'missing_table' && (
              <button
                type="button"
                disabled={loadingStatus}
                onClick={() => void loadIntegrationStatus()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold cursor-pointer transition-colors"
                title="Periksa ulang status koneksi Supabase PPDB"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Cek Ulang</span>
              </button>
            )}
          </div>
        </div>

        {/* KARTU 2: GOOGLE SPREADSHEET KHUSUS SELURUH PPDB (APPS SCRIPT & OAUTH) */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                  <FileSpreadsheet className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0F172A]">Google Spreadsheet PPDB</h3>
                  <p className="text-xs text-slate-500">
                    {sheetsTabMode === 'appscript'
                      ? appsScriptUrl
                        ? spreadsheetTitle
                          ? `Apps Script: ${spreadsheetTitle}`
                          : 'Terhubung ke Web App Google Apps Script'
                        : 'Hubungkan via Google Apps Script (otomatis dari server)'
                      : googleSheetsConnected
                      ? `Terhubung: ${googleSheetsEmail || 'Akun Google Aktif'}`
                      : 'Masuk dengan Google untuk sinkron Pendaftar & Gelombang PPDB'}
                  </p>
                </div>
              </div>

              {sheetsTabMode === 'appscript' ? (
                appsScriptUrl && appsScriptAutoSync ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Auto-Sync Aktif</span>
                  </span>
                ) : appsScriptUrl ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 text-xs font-semibold">
                    <Link2 className="w-3.5 h-3.5" />
                    <span>Terhubung (Manual)</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Belum Terpasang</span>
                  </span>
                )
              ) : !googleSheetsConnected ? (
                <button
                  type="button"
                  disabled={sheetsBusy}
                  onClick={() => void handleConnectGoogle()}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs cursor-pointer transition-colors"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  <span>{sheetsBusy ? 'Menghubungkan...' : 'Sign in with Google'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleDisconnectGoogle()}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Putuskan</span>
                </button>
              )}
            </div>

            {/* Pemilih Metode Integrasi Spreadsheet */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-slate-200/70">
              <button
                type="button"
                onClick={() => setSheetsTabMode('appscript')}
                className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  sheetsTabMode === 'appscript'
                    ? 'bg-white text-[#0F172A] shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Apps Script (Otomatis 24 Jam)
              </button>
              <button
                type="button"
                onClick={() => setSheetsTabMode('oauth')}
                className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  sheetsTabMode === 'oauth'
                    ? 'bg-white text-[#0F172A] shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Login Google (OAuth API)
              </button>
            </div>

            {sheetsTabMode === 'appscript' ? (
              <div className="space-y-3">
                <div className="rounded-lg border border-sky-200 bg-sky-50/70 p-3 space-y-2 text-xs text-sky-950">
                  <p className="font-semibold">
                    Cara Menghubungkan Seluruh PPDB dengan Google Apps Script:
                  </p>
                  <ol className="list-decimal list-inside space-y-1 text-[11px] text-sky-900">
                    <li>
                      Buka Google Spreadsheet Anda → menu <strong>Ekstensi → Apps Script</strong>.
                    </li>
                    <li>
                      Klik tombol <strong>Salin Kode Apps Script</strong> di bawah lalu tempel ke
                      editor Apps Script dan simpan.
                    </li>
                    <li>
                      Klik <strong>Terapkan (Deploy) → Deployment baru → Aplikasi Web</strong>{' '}
                      (Jalankan sebagai: <em>Saya</em>, Yang memiliki akses: <em>Siapa saja</em>).
                    </li>
                    <li>
                      Salin <strong>URL Aplikasi Web (/exec)</strong> lalu tempel di bawah ini.
                    </li>
                  </ol>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(generatedAppsScriptCode);
                          setCopiedAppsScript(true);
                          showToast(
                            'Kode Google Apps Script (Code.gs) berhasil disalin. Tempel di Ekstensi -> Apps Script Spreadsheet Anda.'
                          );
                          setTimeout(() => setCopiedAppsScript(false), 3000);
                        } catch {
                          setShowAppsScriptCode(true);
                          showToast('Salin kode Apps Script dari kotak pratinjau di bawah.');
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>
                        {copiedAppsScript ? 'Kode Apps Script Tersalin' : 'Salin Kode Apps Script'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAppsScriptCode((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-sky-300 bg-white hover:bg-sky-100 text-sky-900 text-xs font-semibold cursor-pointer"
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      <span>{showAppsScriptCode ? 'Tutup Kode' : 'Lihat Kode Code.gs'}</span>
                    </button>
                  </div>
                </div>

                {showAppsScriptCode && (
                  <div className="rounded-lg border border-slate-300 bg-slate-900 text-slate-100 p-3 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-300">
                      <span className="font-mono">Code.gs (Google Apps Script PPDB)</span>
                      <button
                        type="button"
                        onClick={() => setShowAppsScriptCode(false)}
                        className="text-slate-300 hover:text-white cursor-pointer"
                      >
                        Tutup
                      </button>
                    </div>
                    <pre className="max-h-56 overflow-auto text-[11px] leading-relaxed font-mono whitespace-pre select-all">
                      {generatedAppsScriptCode}
                    </pre>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="url"
                    value={appsScriptInput}
                    onChange={(e) => setAppsScriptInput(e.target.value)}
                    placeholder="Tempel URL Web App: https://script.google.com/macros/s/.../exec"
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-800 font-mono"
                  />
                  <button
                    type="button"
                    disabled={appsScriptBusy !== null || !appsScriptInput.trim()}
                    onClick={() => void handleAppsScriptAction('connect_and_push')}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>
                      {appsScriptBusy === 'connect_and_push'
                        ? 'Menghubungkan...'
                        : 'Hubungkan & Sinkronkan'}
                    </span>
                  </button>
                </div>

                {appsScriptUrl && (
                  <div className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-800">
                        {appsScriptAutoSync
                          ? 'Auto-Sync Apps Script Aktif di Server'
                          : 'Auto-Sync Apps Script Nonaktif'}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        Otomatis mengirim Pendaftar, Berkas, Status/Nilai &amp; Gelombang PPDB dari
                        HP maupun PC tanpa perlu login Google ulang.
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleToggleAppsScriptAutoSync(!appsScriptAutoSync)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                          appsScriptAutoSync
                            ? 'border border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-900'
                            : 'bg-sky-600 hover:bg-sky-700 text-white'
                        }`}
                      >
                        {appsScriptAutoSync ? 'Nonaktifkan Auto-Sync' : 'Aktifkan Auto-Sync'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDisconnectAppsScript()}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-600 text-xs font-semibold cursor-pointer"
                        title="Hapus URL Apps Script tersimpan"
                      >
                        Putuskan
                      </button>
                    </div>
                  </div>
                )}

                {lastAppsScriptSyncAt && (
                  <p className="text-[11px] text-emerald-700 font-medium">
                    Sinkronisasi Apps Script terakhir:{' '}
                    {new Date(lastAppsScriptSyncAt).toLocaleString('id-ID')}
                  </p>
                )}

                {(appsScriptNotice || lastAppsScriptError) && (
                  <div
                    className={`p-2.5 rounded-lg border text-xs ${
                      appsScriptNotice?.ok
                        ? 'bg-sky-50 border-sky-200 text-sky-900'
                        : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                  >
                    {appsScriptNotice?.text || lastAppsScriptError}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={spreadsheetInput}
                    onChange={(e) => setSpreadsheetInput(e.target.value)}
                    placeholder="Tempel URL atau ID Google Spreadsheet PPDB..."
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-800"
                  />
                  <button
                    type="button"
                    disabled={!googleSheetsConnected || sheetsBusy}
                    onClick={() => void handleLoadSpreadsheetMetadata()}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:bg-slate-100 disabled:text-slate-400 text-slate-700 text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Muat Tab</span>
                  </button>
                </div>

                {(spreadsheetId || sheetTabs.length > 0) && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-white border border-slate-200 rounded-lg px-3 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-800 truncate">
                        {spreadsheetTitle || 'Spreadsheet PPDB Terpilih'}
                      </p>
                      <p className="text-[11px] text-slate-500 font-mono truncate">
                        Tab: {selectedSheetName} &amp; {selectedGelombangSheetName}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {sheetTabs.length > 0 && (
                        <select
                          value={selectedSheetName}
                          onChange={(e) => {
                            void savePpdbSheetsConfig({
                              spreadsheetId,
                              spreadsheetTitle,
                              sheetName: e.target.value,
                              gelombangSheetName: selectedGelombangSheetName,
                            });
                          }}
                          className="px-2 py-1 rounded border border-slate-300 bg-white text-xs font-medium"
                        >
                          {sheetTabs.map((t) => (
                            <option key={t} value={t}>
                              Tab: {t}
                            </option>
                          ))}
                        </select>
                      )}
                      {spreadsheetId && (
                        <a
                          href={`https://docs.google.com/spreadsheets/d/${spreadsheetId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sky-700 hover:text-sky-900 font-semibold"
                        >
                          <span>Buka</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {spreadsheetId && (
                  <div
                    className={`rounded-lg border px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 ${
                      isAutoSyncLiveNow
                        ? 'bg-sky-50 border-sky-200'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-800">
                        {isAutoSyncLiveNow
                          ? 'Auto-Sync Spreadsheet Aktif'
                          : autoSyncSavedEnabled && !googleSheetsConnected
                          ? 'Auto-Sync Terjadwal (Masuk Google untuk mengaktifkan sesi ini)'
                          : 'Sinkronisasi Otomatis Spreadsheet Nonaktif'}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Otomatis menulis Pendaftar &amp; Gelombang PPDB selama sesi Google aktif.
                      </p>
                    </div>

                    {googleSheetsConnected && (
                      isAutoSyncLiveNow ? (
                        <button
                          type="button"
                          disabled={sheetsBusy || sheetsAutoSyncBusy}
                          onClick={() => {
                            void disableSheetsAutoSync();
                            showToast('Sinkronisasi otomatis Spreadsheet dinonaktifkan.');
                          }}
                          className="px-2.5 py-1.5 rounded-lg border border-sky-300 bg-white hover:bg-sky-100 text-sky-900 text-xs font-semibold cursor-pointer"
                        >
                          Nonaktifkan Auto-Sync
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={sheetsBusy || sheetsAutoSyncBusy}
                          onClick={() =>
                            setConfirmAction({
                              kind: 'enable_autosync',
                              spreadsheetId,
                              spreadsheetTitle: spreadsheetTitle || spreadsheetId,
                              sheetName: selectedSheetName,
                              gelombangSheetName: selectedGelombangSheetName,
                            })
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          Aktifkan Auto-Sync
                        </button>
                      )
                    )}
                  </div>
                )}

                {lastSyncedAt && (
                  <p className="text-[11px] text-slate-500">
                    {sheetsAutoSyncBusy
                      ? 'Menyinkronkan perubahan PPDB ke Google Sheets...'
                      : `Sinkronisasi Google Sheets terakhir: ${new Date(lastSyncedAt).toLocaleString('id-ID')}`}
                  </p>
                )}

                {(sheetsNotice || sheetsAutoSyncError) && (
                  <div
                    className={`p-2.5 rounded-lg border text-xs ${
                      sheetsNotice?.ok
                        ? 'bg-sky-50 border-sky-200 text-sky-900'
                        : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                  >
                    {sheetsNotice?.text || sheetsAutoSyncError}
                  </div>
                )}
              </div>
            )}
          </div>

          {sheetsTabMode === 'appscript' ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!appsScriptUrl || appsScriptBusy !== null}
                onClick={() => void handleAppsScriptAction('push')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                <ArrowUpFromLine className="w-3.5 h-3.5" />
                <span>{appsScriptBusy === 'push' ? 'Mengirim...' : 'Kirim ke Spreadsheet'}</span>
              </button>
              <button
                type="button"
                disabled={!appsScriptUrl || appsScriptBusy !== null}
                onClick={() => void handleAppsScriptAction('pull')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:bg-slate-100 disabled:text-slate-400 text-slate-700 text-xs font-semibold cursor-pointer transition-colors"
              >
                <ArrowDownToLine className="w-3.5 h-3.5" />
                <span>{appsScriptBusy === 'pull' ? 'Menarik...' : 'Tarik dari Spreadsheet'}</span>
              </button>
              <button
                type="button"
                disabled={!appsScriptUrl || appsScriptBusy !== null}
                onClick={() => void handleAppsScriptAction('two_way')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-sky-300 bg-sky-50 hover:bg-sky-100 disabled:bg-slate-100 disabled:border-slate-200 disabled:text-slate-400 text-sky-800 text-xs font-semibold cursor-pointer transition-colors"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>
                  {appsScriptBusy === 'two_way' ? 'Menyinkron...' : 'Sinkron 2 Arah'}
                </span>
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!googleSheetsConnected || sheetsBusy || sheetsAutoSyncBusy}
                onClick={() => setConfirmAction({ kind: 'create_sheet' })}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:bg-slate-100 disabled:text-slate-400 text-slate-700 text-xs font-semibold cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Buat Sheet PPDB Baru</span>
              </button>
              <button
                type="button"
                disabled={!googleSheetsConnected || !spreadsheetId || sheetsBusy || sheetsAutoSyncBusy}
                onClick={() =>
                  setConfirmAction({
                    kind: 'push_sheet',
                    spreadsheetId,
                    spreadsheetTitle: spreadsheetTitle || spreadsheetId,
                    sheetName: selectedSheetName,
                    gelombangSheetName: selectedGelombangSheetName,
                    pendaftarCount: ppdbPendaftar.length,
                    gelombangCount: ppdbGelombang.length,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                <ArrowUpFromLine className="w-3.5 h-3.5" />
                <span>Kirim ke Spreadsheet</span>
              </button>
              <button
                type="button"
                disabled={!googleSheetsConnected || !spreadsheetId || sheetsBusy || sheetsAutoSyncBusy}
                onClick={() => void handlePrepareImportFromSheet()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-sky-300 bg-sky-50 hover:bg-sky-100 disabled:bg-slate-100 disabled:border-slate-200 disabled:text-slate-400 text-sky-800 text-xs font-semibold cursor-pointer transition-colors"
              >
                <ArrowDownToLine className="w-3.5 h-3.5" />
                <span>Impor dari Spreadsheet</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modal Konfirmasi Eksplisit Sebelum Mengubah / Auto-Sync Google Spreadsheet */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-base font-bold text-[#0F172A]">
                {confirmAction.kind === 'create_sheet'
                  ? 'Konfirmasi Buat Google Spreadsheet PPDB'
                  : confirmAction.kind === 'push_sheet'
                  ? 'Konfirmasi Perbarui Google Spreadsheet'
                  : confirmAction.kind === 'enable_autosync'
                  ? 'Konfirmasi Aktifkan Auto-Sync Spreadsheet'
                  : 'Konfirmasi Impor Data PPDB dari Spreadsheet'}
              </h3>
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {confirmAction.kind === 'create_sheet' && (
              <p className="text-sm text-slate-600 leading-relaxed">
                Aplikasi akan membuat Google Spreadsheet baru bernama{' '}
                <strong>PPDB {sekolahInfo.nama_madrasah} (2027/2028)</strong> di Google Drive Anda
                dengan dua tab: <strong>Pendaftar PPDB</strong> &amp; <strong>Gelombang PPDB</strong>,
                lalu mengaktifkan sinkronisasi otomatis PPDB. Lanjutkan?
              </p>
            )}

            {confirmAction.kind === 'push_sheet' && (
              <div className="space-y-2 text-sm text-slate-600 leading-relaxed">
                <p>
                  Aplikasi akan memperbarui tab <strong>{confirmAction.sheetName}</strong> (kolom{' '}
                  <span className="font-mono">A:X</span>, {confirmAction.pendaftarCount} pendaftar)
                  dan tab <strong>{confirmAction.gelombangSheetName}</strong> (kolom{' '}
                  <span className="font-mono">A:K</span>, {confirmAction.gelombangCount} gelombang)
                  pada Spreadsheet <strong>{confirmAction.spreadsheetTitle}</strong>.
                </p>
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
                  Hanya data PPDB yang ditulis. Pastikan tab tersebut khusus untuk administrasi PPDB.
                </p>
              </div>
            )}

            {confirmAction.kind === 'enable_autosync' && (
              <div className="space-y-2 text-sm text-slate-600 leading-relaxed">
                <p>
                  Aktifkan sinkronisasi otomatis ke Spreadsheet{' '}
                  <strong>{confirmAction.spreadsheetTitle}</strong>? Setiap ada pendaftar PPDB baru,
                  verifikasi berkas/nilai, penempatan kelas 1, atau perubahan Gelombang PPDB,
                  aplikasi akan otomatis memperbarui tab{' '}
                  <strong>{confirmAction.sheetName}</strong> dan{' '}
                  <strong>{confirmAction.gelombangSheetName}</strong>.
                </p>
              </div>
            )}

            {confirmAction.kind === 'import_sheet' && (
              <div className="space-y-2 text-sm text-slate-600 leading-relaxed">
                <p>
                  Ditemukan <strong>{confirmAction.rows.length} calon siswa PPDB</strong> dari tab{' '}
                  <strong>{confirmAction.sheetName}</strong>
                  {confirmAction.gelombangRows.length > 0 && (
                    <>
                      {' '}
                      dan <strong>{confirmAction.gelombangRows.length} data gelombang PPDB</strong>{' '}
                      dari tab <strong>{confirmAction.gelombangSheetName}</strong>
                    </>
                  )}{' '}
                  ({confirmAction.spreadsheetTitle}).
                </p>
                {confirmAction.skippedRows > 0 && (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
                    {confirmAction.skippedRows} baris dilewati karena kolom wajib (Nama Lengkap, Asal
                    Sekolah, Nama Ayah, No. WhatsApp) belum lengkap.
                  </p>
                )}
                <p className="text-xs text-slate-500">
                  Seluruh data yang diimpor akan digabungkan ke sistem PPDB dan otomatis tersinkron
                  ke Supabase bila aktif.
                </p>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmSheetMutation()}
                className="px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-sky-600 text-white text-xs font-semibold cursor-pointer"
              >
                Ya, Lanjutkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
