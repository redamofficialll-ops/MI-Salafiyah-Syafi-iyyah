import { SUPABASE_TABLES } from './supabase';

export interface SheetsConfig {
  webAppUrl: string;
  spreadsheetId: string;
  spreadsheetUrl?: string;
  title?: string;
  autoSync?: boolean;
  lastSyncAt?: string;
  lastSyncRows?: number;
  lastSyncSource?: string;
}

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  sheetTitles: string[];
}

export interface SupabaseBackupMeta {
  lastBackupAt: string;
  sourceLabel: string;
  totalRows: number;
  totalTables: number;
}

const SHEETS_CONFIG_STORAGE_KEY = 'simm_gsheets_config';
const LEGACY_TARGET_KEY = 'simm_gsheets_target';
const SUPABASE_BACKUP_META_KEY = 'simm_supabase_backup_meta';

/**
 * Mengekstrak ID Spreadsheet dari URL Google Sheets penuh maupun ID langsung
 */
export function extractSpreadsheetId(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) {
    return match[1];
  }
  return trimmed;
}

/**
 * Mengambil konfigurasi Google Spreadsheet (Apps Script Web App + ID Spreadsheet) tanpa perlu login Google
 */
export function getSheetsConfig(): SheetsConfig {
  try {
    const raw = localStorage.getItem(SHEETS_CONFIG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SheetsConfig>;
      if (parsed.webAppUrl) {
        return {
          webAppUrl: parsed.webAppUrl.trim(),
          spreadsheetId: extractSpreadsheetId(parsed.spreadsheetId || ''),
          spreadsheetUrl: parsed.spreadsheetUrl,
          title: parsed.title,
          autoSync: parsed.autoSync ?? true,
          lastSyncAt: parsed.lastSyncAt,
          lastSyncRows: parsed.lastSyncRows,
          lastSyncSource: parsed.lastSyncSource,
        };
      }
    }
  } catch {
    // Abaikan jika localStorage tidak dapat diakses
  }

  const envWebApp = (import.meta.env.VITE_GSHEETS_WEBAPP_URL as string | undefined) || '';
  const envSheetId = (import.meta.env.VITE_GSHEETS_SPREADSHEET_ID as string | undefined) || '';

  return {
    webAppUrl: envWebApp.trim(),
    spreadsheetId: extractSpreadsheetId(envSheetId),
    autoSync: true,
  };
}

export function saveSheetsConfig(cfg: SheetsConfig): void {
  try {
    const cleanedId = extractSpreadsheetId(cfg.spreadsheetId || '');
    localStorage.setItem(
      SHEETS_CONFIG_STORAGE_KEY,
      JSON.stringify({
        ...cfg,
        webAppUrl: cfg.webAppUrl.trim(),
        spreadsheetId: cleanedId,
        spreadsheetUrl:
          cfg.spreadsheetUrl ||
          (cleanedId ? `https://docs.google.com/spreadsheets/d/${cleanedId}/edit` : ''),
        autoSync: cfg.autoSync ?? true,
      })
    );
  } catch {
    // Abaikan jika gagal
  }
}

export function clearSheetsConfig(): void {
  try {
    localStorage.removeItem(SHEETS_CONFIG_STORAGE_KEY);
    localStorage.removeItem(LEGACY_TARGET_KEY);
  } catch {
    // Abaikan
  }
}

export function isSheetsPrimaryActive(): boolean {
  const cfg = getSheetsConfig();
  return Boolean(
    cfg.webAppUrl &&
      cfg.webAppUrl.startsWith('https://script.google.com/') &&
      cfg.webAppUrl.length > 30
  );
}

export function getSupabaseBackupMeta(): SupabaseBackupMeta | null {
  try {
    const raw = localStorage.getItem(SUPABASE_BACKUP_META_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SupabaseBackupMeta;
  } catch {
    return null;
  }
}

export function saveSupabaseBackupMeta(meta: SupabaseBackupMeta): void {
  try {
    localStorage.setItem(SUPABASE_BACKUP_META_KEY, JSON.stringify(meta));
  } catch {
    // Abaikan
  }
}

/**
 * Mengirim permintaan POST ke Google Apps Script Web App menggunakan text/plain
 * agar browser tidak mengirim preflight OPTIONS CORS.
 */
async function postToAppsScript<T extends { ok?: boolean; error?: string }>(
  webAppUrl: string,
  payload: Record<string, unknown>
): Promise<T> {
  const trimmedUrl = webAppUrl.trim();
  if (!trimmedUrl.startsWith('https://script.google.com/')) {
    throw new Error(
      'URL Web App Apps Script harus diawali dengan https://script.google.com/...'
    );
  }

  const res = await fetch(trimmedUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(payload),
  });

  const text = await res.text();
  if (text.trim().startsWith('<')) {
    throw new Error(
      'Apps Script meminta login / mengembalikan halaman HTML. Pastikan saat Deploy Web App di Google Sheets Anda memilih: "Jalankan sebagai: Saya" dan "Yang memiliki akses: Siapa saja (Anyone)".'
    );
  }

  let parsed: T;
  try {
    parsed = JSON.parse(text) as T;
  } catch {
    throw new Error(`Respons Apps Script tidak valid (${res.status}).`);
  }

  if (!res.ok || parsed.ok === false) {
    throw new Error(parsed.error || `Gagal menghubungi Apps Script (${res.status}).`);
  }

  return parsed;
}

interface AppsScriptMetaResponse {
  ok: boolean;
  error?: string;
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  sheetTitles: string[];
}

/**
 * Menguji koneksi ke Google Spreadsheet melalui Web App Apps Script tanpa login Google
 */
export async function testSheetsConnection(customConfig?: {
  webAppUrl: string;
  spreadsheetId?: string;
}): Promise<{
  ok: boolean;
  tablesReady: boolean;
  missingTabs: string[];
  message: string;
  latencyMs?: number;
  metadata?: SpreadsheetMetadata;
}> {
  const cfg = customConfig
    ? {
        webAppUrl: customConfig.webAppUrl.trim(),
        spreadsheetId: extractSpreadsheetId(customConfig.spreadsheetId || ''),
      }
    : getSheetsConfig();

  if (!cfg.webAppUrl) {
    return {
      ok: false,
      tablesReady: false,
      missingTabs: [...SUPABASE_TABLES],
      message: 'URL Web App Google Apps Script wajib diisi.',
    };
  }

  if (!cfg.webAppUrl.startsWith('https://script.google.com/')) {
    return {
      ok: false,
      tablesReady: false,
      missingTabs: [...SUPABASE_TABLES],
      message: 'Format URL Web App tidak valid (harus diawali https://script.google.com/).',
    };
  }

  const startTime = performance.now();
  try {
    const data = await postToAppsScript<AppsScriptMetaResponse>(cfg.webAppUrl, {
      action: 'ping',
      spreadsheetId: cfg.spreadsheetId || undefined,
    });
    const latencyMs = Math.round(performance.now() - startTime);

    const meta: SpreadsheetMetadata = {
      spreadsheetId: data.spreadsheetId,
      title: data.title || 'Google Spreadsheet SIMM',
      spreadsheetUrl: data.spreadsheetUrl,
      sheetTitles: data.sheetTitles || [],
    };

    const missingTabs = SUPABASE_TABLES.filter((t) => !meta.sheetTitles.includes(t));

    if (missingTabs.length > 0) {
      return {
        ok: true,
        tablesReady: false,
        missingTabs,
        metadata: meta,
        latencyMs,
        message: `Terhubung ke "${meta.title}" tanpa login (${latencyMs} ms), namun ${missingTabs.length} tab tabel belum ada. Klik "Siapkan Tab Tabel" untuk membuatnya otomatis.`,
      };
    }

    return {
      ok: true,
      tablesReady: true,
      missingTabs: [],
      metadata: meta,
      latencyMs,
      message: `Terhubung penuh ke Google Spreadsheet "${meta.title}" & seluruh ${SUPABASE_TABLES.length} tab tabel siap! Latensi: ${latencyMs} ms.`,
    };
  } catch (err) {
    return {
      ok: false,
      tablesReady: false,
      missingTabs: [...SUPABASE_TABLES],
      message:
        err instanceof Error
          ? err.message
          : 'Tidak dapat menghubungi Web App Apps Script Spreadsheet.',
    };
  }
}

/**
 * Menambahkan tab tabel yang belum ada di Google Spreadsheet target
 */
export async function ensureSheetTabsExist(
  requiredTabs: string[] = ['Ringkasan_Database', ...SUPABASE_TABLES],
  customConfig?: { webAppUrl: string; spreadsheetId?: string }
): Promise<SpreadsheetMetadata> {
  const cfg = customConfig || getSheetsConfig();
  if (!cfg.webAppUrl) {
    throw new Error('URL Web App Apps Script belum diatur.');
  }

  const data = await postToAppsScript<AppsScriptMetaResponse>(cfg.webAppUrl, {
    action: 'initTabs',
    spreadsheetId: extractSpreadsheetId(cfg.spreadsheetId || '') || undefined,
    tabs: requiredTabs,
  });

  return {
    spreadsheetId: data.spreadsheetId,
    title: data.title,
    spreadsheetUrl: data.spreadsheetUrl,
    sheetTitles: data.sheetTitles || [],
  };
}

function serializeCellValue(val: unknown): string | number | boolean {
  if (val === null || val === undefined) return '';
  if (typeof val === 'number' || typeof val === 'boolean') return val;
  if (typeof val === 'object') {
    const str = JSON.stringify(val);
    return str.length > 49000 ? str.slice(0, 49000) : str;
  }
  const str = String(val);
  return str.length > 49000 ? `${str.slice(0, 48950)}...[TRUNCATED]` : str;
}

function recordsToSheetMatrix(records: Record<string, unknown>[]): unknown[][] {
  if (!records || records.length === 0) {
    return [['(Tidak ada data pada tabel ini)']];
  }

  const columnSet = new Set<string>();
  records.forEach((rec) => {
    Object.keys(rec).forEach((k) => columnSet.add(k));
  });
  const headers = Array.from(columnSet);

  const rows = records.map((rec) =>
    headers.map((col) => serializeCellValue(rec[col]))
  );

  return [headers, ...rows];
}

/**
 * Menyinkronkan satu tabel yang berubah ke Google Spreadsheet secara langsung (tanpa login Google)
 */
export async function syncSingleTableToSheets(params: {
  tableName: string;
  records: Record<string, unknown>[];
  config?: SheetsConfig;
}): Promise<{ ok: boolean; signature?: string }> {
  const cfg = params.config || getSheetsConfig();
  if (!cfg.webAppUrl) return { ok: false };

  const matrix = recordsToSheetMatrix(params.records);
  const res = await postToAppsScript<{ ok: boolean; error?: string; signature?: string }>(
    cfg.webAppUrl,
    {
      action: 'syncTable',
      spreadsheetId: cfg.spreadsheetId || undefined,
      tableName: params.tableName,
      tables: [...SUPABASE_TABLES],
      values: matrix,
    }
  );
  return { ok: true, signature: res.signature };
}

/**
 * Mengunggah seluruh 22 tabel database ke Google Spreadsheet utama (tanpa login Google)
 */
export async function backupDatabaseToSheets(params: {
  tablesData: Record<string, Record<string, unknown>[]>;
  sourceLabel: string;
  config?: SheetsConfig;
}): Promise<{
  metadata: SpreadsheetMetadata;
  totalRows: number;
  totalTables: number;
  signature?: string;
}> {
  const cfg = params.config || getSheetsConfig();
  if (!cfg.webAppUrl) {
    throw new Error('URL Web App Google Apps Script belum diatur.');
  }

  const timestamp = new Date().toLocaleString('id-ID', {
    dateStyle: 'full',
    timeStyle: 'medium',
  });

  let totalRows = 0;
  const summaryValues: unknown[][] = [
    ['DATABASE UTAMA SIMM MI AL-FALAH (SINKRON 2 ARAH)'],
    ['Terakhir Disinkronkan', timestamp],
    ['Sumber Data', params.sourceLabel],
    ['Mode Koneksi', 'Apps Script 2 Arah (Tanpa Login Google)'],
    [],
    ['Nama Tabel', 'Jumlah Baris Data', 'Status'],
  ];

  const tablesValues: Record<string, unknown[][]> = {};
  for (const [tableName, records] of Object.entries(params.tablesData)) {
    tablesValues[tableName] = recordsToSheetMatrix(records);
    totalRows += records.length;
    summaryValues.push([tableName, records.length, 'Aktif & Sinkron']);
  }

  summaryValues.push([]);
  summaryValues.push(['TOTAL SELURUH BARIS', totalRows, 'Sinkron']);

  const data = await postToAppsScript<AppsScriptMetaResponse & { signature?: string }>(
    cfg.webAppUrl,
    {
      action: 'syncAll',
      spreadsheetId: cfg.spreadsheetId || undefined,
      tables: [...SUPABASE_TABLES],
      summaryTitle: 'Ringkasan_Database',
      summaryValues,
      tablesValues,
    }
  );

  return {
    metadata: {
      spreadsheetId: data.spreadsheetId,
      title: data.title,
      spreadsheetUrl: data.spreadsheetUrl,
      sheetTitles: data.sheetTitles || [],
    },
    totalRows,
    totalTables: Object.keys(params.tablesData).length,
    signature: data.signature,
  };
}

const NUMERIC_COLUMNS = new Set([
  'kuota_total',
  'nilai_observasi',
  'jam_ke',
  'nilai_harian',
  'nilai_pts',
  'nilai_pas',
  'nilai_akhir',
  'peringkat_kelas',
  'nominal',
  'downloads',
  'siswa_hadir',
]);

const BOOLEAN_COLUMNS = new Set(['dipublikasikan']);
const JSON_COLUMNS = new Set(['misi', 'ekstrakurikuler']);

function parseCellBack(col: string, rawVal: unknown): unknown {
  if (rawVal === undefined || rawVal === null || rawVal === '') {
    if (JSON_COLUMNS.has(col)) return [];
    return '';
  }
  const str = String(rawVal);

  if (JSON_COLUMNS.has(col)) {
    try {
      return JSON.parse(str);
    } catch {
      return [];
    }
  }
  if (BOOLEAN_COLUMNS.has(col)) {
    return str.toLowerCase() === 'true' || str === '1';
  }
  if (NUMERIC_COLUMNS.has(col)) {
    const num = Number(str);
    return Number.isNaN(num) ? 0 : num;
  }
  return str;
}

interface AppsScriptFetchAllResponse extends AppsScriptMetaResponse {
  valuesByTable?: Record<string, unknown[][]>;
  signature?: string;
}

interface AppsScriptPollSyncResponse {
  ok: boolean;
  error?: string;
  changed: boolean;
  signature?: string;
  spreadsheetId?: string;
  title?: string;
  spreadsheetUrl?: string;
  sheetTitles?: string[];
  valuesByTable?: Record<string, unknown[][]>;
}

function parseValuesByTable(
  valuesByTable: Record<string, unknown[][]> | undefined
): {
  tablesData: Record<string, Record<string, unknown>[]>;
  totalRows: number;
} {
  const tablesData: Record<string, Record<string, unknown>[]> = {};
  let totalRows = 0;

  if (!valuesByTable) {
    return { tablesData, totalRows };
  }

  for (const tableName of SUPABASE_TABLES) {
    const rows = valuesByTable[tableName];
    if (!rows || rows.length < 2) continue;

    const headers = rows[0].map((h) => String(h).trim());
    if (headers.length === 0 || headers[0].startsWith('(Tidak ada data')) {
      continue;
    }

    const parsedRecords: Record<string, unknown>[] = [];
    for (let r = 1; r < rows.length; r++) {
      const row = rows[r];
      if (!row || row.every((cell) => cell === '' || cell === undefined || cell === null)) {
        continue;
      }
      const obj: Record<string, unknown> = {};
      let hasAnyValue = false;
      headers.forEach((col, cIdx) => {
        if (!col) return;
        const parsed = parseCellBack(col, row[cIdx]);
        obj[col] = parsed;
        if (parsed !== '' && !(Array.isArray(parsed) && parsed.length === 0)) {
          hasAnyValue = true;
        }
      });
      if (!hasAnyValue) continue;
      if (!obj.id || String(obj.id).trim() === '') {
        obj.id = `gs-${tableName}-${r}`;
      }
      parsedRecords.push(obj);
    }

    if (parsedRecords.length > 0) {
      tablesData[tableName] = parsedRecords;
      totalRows += parsedRecords.length;
    }
  }

  return { tablesData, totalRows };
}

/**
 * Mengambil seluruh data 22 tabel dari Google Spreadsheet melalui Apps Script tanpa login Google
 */
export async function fetchAllFromSheets(customConfig?: {
  webAppUrl?: string;
  spreadsheetId?: string;
}): Promise<{
  metadata: SpreadsheetMetadata;
  tablesData: Record<string, Record<string, unknown>[]>;
  totalRows: number;
  signature?: string;
}> {
  const active = getSheetsConfig();
  const webAppUrl = customConfig?.webAppUrl?.trim() || active.webAppUrl;
  const spreadsheetId =
    extractSpreadsheetId(customConfig?.spreadsheetId || '') || active.spreadsheetId;

  if (!webAppUrl) {
    throw new Error('URL Web App Google Apps Script belum diatur.');
  }

  const data = await postToAppsScript<AppsScriptFetchAllResponse>(webAppUrl, {
    action: 'fetchAll',
    spreadsheetId: spreadsheetId || undefined,
    tables: [...SUPABASE_TABLES],
  });

  const { tablesData, totalRows } = parseValuesByTable(data.valuesByTable);

  return {
    metadata: {
      spreadsheetId: data.spreadsheetId,
      title: data.title,
      spreadsheetUrl: data.spreadsheetUrl,
      sheetTitles: data.sheetTitles || [],
    },
    tablesData,
    totalRows,
    signature: data.signature,
  };
}

/**
 * Memeriksa perubahan data langsung di Google Spreadsheet (2-way live sync polling)
 */
export async function pollSheetsForUpdates(params?: {
  knownSignature?: string;
  config?: SheetsConfig;
}): Promise<
  | { changed: false; signature?: string }
  | {
      changed: true;
      signature?: string;
      metadata: SpreadsheetMetadata;
      tablesData: Record<string, Record<string, unknown>[]>;
      totalRows: number;
    }
> {
  const cfg = params?.config || getSheetsConfig();
  if (!cfg.webAppUrl) {
    return { changed: false };
  }

  const data = await postToAppsScript<AppsScriptPollSyncResponse>(cfg.webAppUrl, {
    action: 'pollSync',
    spreadsheetId: cfg.spreadsheetId || undefined,
    tables: [...SUPABASE_TABLES],
    knownSignature: params?.knownSignature || undefined,
  });

  if (!data.changed) {
    return { changed: false, signature: data.signature };
  }

  const { tablesData, totalRows } = parseValuesByTable(data.valuesByTable);

  return {
    changed: true,
    signature: data.signature,
    metadata: {
      spreadsheetId: data.spreadsheetId || cfg.spreadsheetId,
      title: data.title || cfg.title || 'Google Spreadsheet SIMM',
      spreadsheetUrl: data.spreadsheetUrl || cfg.spreadsheetUrl || '',
      sheetTitles: data.sheetTitles || [],
    },
    tablesData,
    totalRows,
  };
}
