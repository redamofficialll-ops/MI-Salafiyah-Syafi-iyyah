import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express from 'express';
import type { Request, Response } from 'express';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  INITIAL_ABSENSI,
  INITIAL_ACCOUNTS,
  INITIAL_AGENDA,
  INITIAL_BERITA,
  INITIAL_BUKU_TAMU,
  INITIAL_CATATAN_RAPOR,
  INITIAL_DOKUMEN,
  INITIAL_FAQ,
  INITIAL_FASILITAS,
  INITIAL_GALERI,
  INITIAL_GURU_PENGGANTI,
  INITIAL_JADWAL,
  INITIAL_JURNAL,
  INITIAL_KARYA,
  INITIAL_KAS,
  INITIAL_KELAS,
  INITIAL_MAPEL,
  INITIAL_NILAI,
  INITIAL_PIKET_LOGS,
  INITIAL_PILAR_PROGRAM,
  INITIAL_PPDB_GELOMBANG,
  INITIAL_PPDB_PENDAFTAR,
  INITIAL_PRESTASI,
  INITIAL_PROFILES,
  INITIAL_SEKOLAH_INFO,
  INITIAL_SISWA,
  INITIAL_TAHUN_AJARAN,
  TODAY_ISO,
} from './src/data/seedData.ts';
import type {
  AppUserAccount,
  AuthSession,
  DokumenUnduhanItem,
  FaqItem,
  PpdbGelombang,
  PpdbPendaftar,
  PpdbStatus,
  ProfileGtk,
  RoleId,
} from './src/types/simm.ts';

interface StoredAuthAccount {
  id: string;
  username: string;
  passwordHash: string;
  nama: string;
  jabatan: string;
  role: RoleId;
  aktif: boolean;
}

interface PersistedEnvelope {
  version: number;
  updatedAt: string;
  data: {
    accounts: AppUserAccount[];
    profiles: ProfileGtk[];
    ppdbGelombang: PpdbGelombang[];
    ppdbPendaftar: PpdbPendaftar[];
    dokumenList: DokumenUnduhanItem[];
    faqList: FaqItem[];
    [key: string]: unknown;
  };
}

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), '.simm-data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const STATE_FILE = path.join(DATA_DIR, 'simm-state.json');
const AUTH_FILE = path.join(DATA_DIR, 'simm-auth.json');
const SESSION_SECRET_FILE = path.join(DATA_DIR, '.session-secret');
const PPDB_SHEETS_CONFIG_FILE = path.join(DATA_DIR, 'ppdb-sheets-config.json');
const SUPABASE_PPDB_TABLE =
  (process.env.SUPABASE_PPDB_TABLE || 'ppdb_pendaftar').replace(/[^a-zA-Z0-9_]/g, '') ||
  'ppdb_pendaftar';
const SUPABASE_PPDB_GELOMBANG_TABLE =
  (process.env.SUPABASE_PPDB_GELOMBANG_TABLE || 'ppdb_gelombang').replace(/[^a-zA-Z0-9_]/g, '') ||
  'ppdb_gelombang';

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function ensureUploadsDir() {
  ensureDataDir();
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function loadOrInitSessionSecret(): string {
  const fromEnv = process.env.SESSION_SECRET?.trim();
  if (fromEnv && fromEnv.length >= 16) return fromEnv;
  ensureDataDir();
  if (fs.existsSync(SESSION_SECRET_FILE)) {
    try {
      const existing = fs.readFileSync(SESSION_SECRET_FILE, 'utf8').trim();
      if (existing.length >= 32) return existing;
    } catch {
      // ignore read failure and regenerate
    }
  }
  const generated = crypto.randomBytes(32).toString('hex');
  try {
    fs.writeFileSync(SESSION_SECRET_FILE, generated, { encoding: 'utf8', mode: 0o600 });
  } catch {
    // ignore write failure
  }
  return generated;
}

const SESSION_SECRET = loadOrInitSessionSecret();

const STAFF_ROLES: RoleId[] = [
  'kepala_sekolah',
  'tata_usaha',
  'guru_piket',
  'wali_kelas',
  'guru_mapel',
];

function atomicWriteJson(targetPath: string, payload: unknown) {
  ensureDataDir();
  const tmpPath = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), 'utf8');
  fs.renameSync(tmpPath, targetPath);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  const candidate = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (candidate.length !== original.length) return false;
  return crypto.timingSafeEqual(candidate, original);
}

function signSessionToken(session: AuthSession): string {
  const exp = Date.now() + 24 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ session, exp }), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): AuthSession | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payload, sig] = parts;
    if (!payload || !sig) return null;
    const expectedSig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(payload)
      .digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      session?: AuthSession;
      exp?: number;
    };
    if (!decoded.session || !decoded.exp || decoded.exp < Date.now()) {
      return null;
    }
    return decoded.session;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  if (!header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

function sanitizeAccounts(accounts: StoredAuthAccount[]): AppUserAccount[] {
  return accounts.map((acc) => ({
    id: acc.id,
    username: acc.username,
    password: '',
    nama: acc.nama,
    jabatan: acc.jabatan,
    role: acc.role,
    aktif: acc.aktif,
  }));
}

function buildDefaultStateData(authAccounts: StoredAuthAccount[]) {
  return {
    sekolahInfo: INITIAL_SEKOLAH_INFO,
    tahunAjaran: INITIAL_TAHUN_AJARAN,
    profiles: INITIAL_PROFILES,
    kelas: INITIAL_KELAS,
    mapel: INITIAL_MAPEL,
    siswa: INITIAL_SISWA,
    jadwal: INITIAL_JADWAL,
    ppdbGelombang: INITIAL_PPDB_GELOMBANG,
    ppdbPendaftar: INITIAL_PPDB_PENDAFTAR,
    berita: INITIAL_BERITA,
    agenda: INITIAL_AGENDA,
    piketLogs: INITIAL_PIKET_LOGS,
    bukuTamu: INITIAL_BUKU_TAMU,
    guruPengganti: INITIAL_GURU_PENGGANTI,
    absensi: INITIAL_ABSENSI,
    nilai: INITIAL_NILAI,
    catatanRapor: INITIAL_CATATAN_RAPOR,
    kas: INITIAL_KAS,
    jurnal: INITIAL_JURNAL,
    accounts: sanitizeAccounts(authAccounts),
    karyaList: INITIAL_KARYA,
    prestasiList: INITIAL_PRESTASI,
    galeriList: INITIAL_GALERI,
    fasilitasList: INITIAL_FASILITAS,
    dokumenList: INITIAL_DOKUMEN,
    pilarProgramList: INITIAL_PILAR_PROGRAM,
    faqList: INITIAL_FAQ,
  };
}

function loadOrInitAuthStore(): StoredAuthAccount[] {
  ensureDataDir();
  if (fs.existsSync(AUTH_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8')) as {
        accounts?: StoredAuthAccount[];
      };
      if (Array.isArray(parsed.accounts) && parsed.accounts.length > 0) {
        return parsed.accounts;
      }
    } catch {
      // Fall back to fresh initialization
    }
  }
  const hashed: StoredAuthAccount[] = INITIAL_ACCOUNTS.map((acc) => ({
    id: acc.id,
    username: acc.username,
    passwordHash: hashPassword(acc.password),
    nama: acc.nama,
    jabatan: acc.jabatan,
    role: acc.role,
    aktif: acc.aktif,
  }));
  atomicWriteJson(AUTH_FILE, { accounts: hashed });
  return hashed;
}

function loadOrInitStateStore(authAccounts: StoredAuthAccount[]): PersistedEnvelope {
  ensureDataDir();
  if (fs.existsSync(STATE_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')) as PersistedEnvelope;
      if (parsed && typeof parsed.version === 'number' && parsed.data) {
        parsed.data.accounts = sanitizeAccounts(authAccounts);
        return parsed;
      }
    } catch {
      // Fall back to default state
    }
  }
  const envelope: PersistedEnvelope = {
    version: 1,
    updatedAt: new Date().toISOString(),
    data: buildDefaultStateData(authAccounts),
  };
  atomicWriteJson(STATE_FILE, envelope);
  return envelope;
}

let authAccounts = loadOrInitAuthStore();
let stateStore = loadOrInitStateStore(authAccounts);

interface PpdbSheetsConfig {
  spreadsheetId: string;
  spreadsheetTitle: string;
  sheetName: string;
  gelombangSheetName: string;
  autoSyncEnabled: boolean;
  lastSyncedAt?: string;
  appsScriptUrl: string;
  appsScriptAutoSync: boolean;
  lastAppsScriptSyncAt?: string;
  lastAppsScriptError?: string;
}

const VALID_PPDB_STATUSES: PpdbStatus[] = [
  'Menunggu Verifikasi',
  'Berkas Lengkap',
  'Diterima',
  'Ditolak',
  'Sudah Masuk Kelas',
];

function sanitizePpdbStatus(val: unknown): PpdbStatus {
  if (typeof val === 'string' && VALID_PPDB_STATUSES.includes(val as PpdbStatus)) {
    return val as PpdbStatus;
  }
  return 'Menunggu Verifikasi';
}

function sanitizePpdbRecord(raw: Record<string, unknown>, fallbackIdx = 0): PpdbPendaftar | null {
  const str = (v: unknown, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const nama_lengkap = str(raw.nama_lengkap, 120);
  const nik = str(raw.nik, 32) || '-';
  const asal_tk_ra = str(raw.asal_tk_ra, 120);
  const nama_ayah = str(raw.nama_ayah, 120);
  const no_hp_ortu = str(raw.no_hp_ortu, 32);
  if (!nama_lengkap || !asal_tk_ra || !nama_ayah || !no_hp_ortu) {
    return null;
  }
  const existingNumbers = stateStore.data.ppdbPendaftar
    .map((p) => {
      const match = String(p.no_registrasi || '').match(/(\d+)$/);
      return match ? Number(match[1]) : 0;
    })
    .filter((n) => Number.isFinite(n));
  const seq = Math.max(45, ...existingNumbers) + 1 + fallbackIdx;
  const no_registrasi =
    str(raw.no_registrasi, 64) || `PPDB-2027-${String(seq).padStart(4, '0')}`;
  const id = str(raw.id, 80) || `p-${no_registrasi.toLowerCase().replace(/[^a-z0-9-]/g, '')}`;
  return {
    id,
    no_registrasi,
    gelombang_id: str(raw.gelombang_id, 64) || 'gel-1',
    nama_lengkap,
    nik,
    jenis_kelamin: raw.jenis_kelamin === 'P' ? 'P' : 'L',
    tempat_lahir: str(raw.tempat_lahir, 80) || 'Sleman',
    tanggal_lahir: str(raw.tanggal_lahir, 30) || '2020-01-01',
    usia: str(raw.usia, 40) || undefined,
    asal_tk_ra,
    nama_ayah,
    nama_ibu: str(raw.nama_ibu, 120) || '-',
    no_hp_ortu,
    alamat: str(raw.alamat, 300) || '-',
    berkas_akta: str(raw.berkas_akta, 160) || 'fotokopi_akta_kelahiran.pdf',
    berkas_kk: str(raw.berkas_kk, 160) || 'fotokopi_kartu_keluarga.pdf',
    berkas_ktp_ortu: str(raw.berkas_ktp_ortu, 160) || undefined,
    berkas_ijazah: str(raw.berkas_ijazah, 160) || undefined,
    berkas_foto: str(raw.berkas_foto, 160) || 'pas_foto_3x4.jpg',
    berkas_bukti_bayar: str(raw.berkas_bukti_bayar, 160) || undefined,
    jalur_pilihan: str(raw.jalur_pilihan, 80) || 'Reguler',
    nilai_observasi:
      typeof raw.nilai_observasi === 'number' && Number.isFinite(raw.nilai_observasi)
        ? raw.nilai_observasi
        : undefined,
    status_seleksi: sanitizePpdbStatus(raw.status_seleksi),
    catatan_verifikator: str(raw.catatan_verifikator, 300) || undefined,
    tanggal_daftar: str(raw.tanggal_daftar, 30) || TODAY_ISO,
  };
}

const VALID_GELOMBANG_KODE: Array<PpdbGelombang['kode']> = ['G1', 'G2', 'G3'];
const VALID_GELOMBANG_STATUS: Array<PpdbGelombang['status']> = [
  'Dibuka',
  'Akan Datang',
  'Ditutup',
];

function sanitizePpdbGelombangRecord(
  raw: Record<string, unknown>,
  fallbackIdx = 0
): PpdbGelombang | null {
  const str = (v: unknown, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const nama = str(raw.nama, 160);
  if (!nama) return null;
  const rawKode = str(raw.kode, 8).toUpperCase();
  const kode: PpdbGelombang['kode'] = VALID_GELOMBANG_KODE.includes(rawKode as PpdbGelombang['kode'])
    ? (rawKode as PpdbGelombang['kode'])
    : fallbackIdx === 0
    ? 'G1'
    : fallbackIdx === 1
    ? 'G2'
    : 'G3';
  const rawStatus = str(raw.status, 32);
  const status: PpdbGelombang['status'] = VALID_GELOMBANG_STATUS.includes(
    rawStatus as PpdbGelombang['status']
  )
    ? (rawStatus as PpdbGelombang['status'])
    : 'Akan Datang';
  const id = str(raw.id, 64) || `gel-${kode.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
  const rawKuota = Number(raw.kuota_total);
  const kuota_total = Number.isFinite(rawKuota) && rawKuota >= 0 ? Math.round(rawKuota) : 28;
  const gambar = typeof raw.gambar === 'string' ? raw.gambar.trim().slice(0, 600000) : '';
  return {
    id,
    kode,
    nama,
    jalur: str(raw.jalur, 100) || 'Reguler',
    tanggal_buka: str(raw.tanggal_buka, 30) || TODAY_ISO,
    tanggal_tutup: str(raw.tanggal_tutup, 30) || TODAY_ISO,
    kuota_total,
    status,
    keterangan: str(raw.keterangan, 500) || '',
    gambar: gambar || undefined,
  };
}

function sanitizeAppsScriptUrl(rawUrl: unknown): string {
  if (typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 500) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) {
      return '';
    }
    if (parsed.hostname !== 'script.google.com') {
      return '';
    }
    if (!parsed.pathname.startsWith('/macros/s/') || !parsed.pathname.endsWith('/exec')) {
      return '';
    }
    parsed.hash = '';
    return parsed.toString();
  } catch {
    return '';
  }
}

function validateAppsScriptRedirectUrl(rawUrl: string, baseUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl, baseUrl);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) {
      return null;
    }
    if (
      parsed.hostname !== 'script.google.com' &&
      parsed.hostname !== 'script.googleusercontent.com'
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function getAppsScriptSecret(): string {
  return (process.env.PPDB_APPSCRIPT_SECRET || '').trim();
}

function verifyAppsScriptWebhookSecret(candidate: string): boolean {
  const expected = getAppsScriptSecret();
  if (!expected || !candidate) return false;
  const a = Buffer.from(candidate, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function loadPpdbSheetsConfig(): PpdbSheetsConfig {
  ensureDataDir();
  if (fs.existsSync(PPDB_SHEETS_CONFIG_FILE)) {
    try {
      const parsed = JSON.parse(
        fs.readFileSync(PPDB_SHEETS_CONFIG_FILE, 'utf8')
      ) as Partial<PpdbSheetsConfig>;
      return {
        spreadsheetId: typeof parsed.spreadsheetId === 'string' ? parsed.spreadsheetId : '',
        spreadsheetTitle:
          typeof parsed.spreadsheetTitle === 'string' ? parsed.spreadsheetTitle : '',
        sheetName: typeof parsed.sheetName === 'string' ? parsed.sheetName : 'Pendaftar PPDB',
        gelombangSheetName:
          typeof parsed.gelombangSheetName === 'string' && parsed.gelombangSheetName.trim()
            ? parsed.gelombangSheetName
            : 'Gelombang PPDB',
        autoSyncEnabled: Boolean(parsed.autoSyncEnabled),
        lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : undefined,
        appsScriptUrl: sanitizeAppsScriptUrl(parsed.appsScriptUrl),
        appsScriptAutoSync: Boolean(parsed.appsScriptAutoSync),
        lastAppsScriptSyncAt:
          typeof parsed.lastAppsScriptSyncAt === 'string'
            ? parsed.lastAppsScriptSyncAt
            : undefined,
        lastAppsScriptError:
          typeof parsed.lastAppsScriptError === 'string'
            ? parsed.lastAppsScriptError
            : undefined,
      };
    } catch {
      // ignore invalid config file
    }
  }
  return {
    spreadsheetId: '',
    spreadsheetTitle: '',
    sheetName: 'Pendaftar PPDB',
    gelombangSheetName: 'Gelombang PPDB',
    autoSyncEnabled: false,
    appsScriptUrl: '',
    appsScriptAutoSync: false,
  };
}

let ppdbSheetsConfig = loadPpdbSheetsConfig();

interface AppsScriptCallResult {
  ok: boolean;
  spreadsheetTitle?: string;
  pendaftarSheetName?: string;
  gelombangSheetName?: string;
  updatedPendaftar?: number;
  updatedGelombang?: number;
  pendaftar?: unknown[];
  gelombang?: unknown[];
  syncedAt?: string;
  error?: string;
}

async function callAppsScriptWebApp(
  rawUrl: string,
  payload: Record<string, unknown>
): Promise<AppsScriptCallResult> {
  const safeUrl = sanitizeAppsScriptUrl(rawUrl);
  if (!safeUrl) {
    return {
      ok: false,
      error:
        'URL Web App Google Apps Script tidak valid. Harus berupa https://script.google.com/macros/s/.../exec.',
    };
  }

  const secret = getAppsScriptSecret();
  const bodyObj = secret ? { ...payload, token: secret } : payload;

  try {
    let res = await fetch(safeUrl, {
      method: 'POST',
      redirect: 'manual',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(bodyObj),
      signal: AbortSignal.timeout(15000),
    });

    let hopCount = 0;
    let currentUrl = safeUrl;
    while (res.status >= 300 && res.status < 400 && hopCount < 3) {
      const location = res.headers.get('location');
      if (!location) break;
      const nextUrl = validateAppsScriptRedirectUrl(location, currentUrl);
      if (!nextUrl) {
        return {
          ok: false,
          error: 'Tujuan redirect Google Apps Script berada di luar domain Google resmi.',
        };
      }
      currentUrl = nextUrl;
      hopCount += 1;
      res = await fetch(nextUrl, {
        method: 'GET',
        redirect: 'manual',
        signal: AbortSignal.timeout(15000),
      });
    }

    const rawText = await res.text();
    const trimmed = rawText.trim();
    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        return {
          ok: false,
          error:
            'Akses ke Apps Script ditolak (HTTP ' +
            res.status +
            '). Pastikan deployment Web App diatur "Yang memiliki akses: Siapa saja (Anyone)".',
        };
      }
      return { ok: false, error: `Google Apps Script merespons HTTP ${res.status}.` };
    }

    if (trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<html') || trimmed.startsWith('<HTML')) {
      return {
        ok: false,
        error:
          'Google Apps Script mengembalikan halaman login HTML. Pastikan saat Deploy Web App dipilih "Jalankan sebagai: Saya" dan "Yang memiliki akses: Siapa saja (Anyone)".',
      };
    }

    const parsed = JSON.parse(trimmed) as AppsScriptCallResult;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Respons Google Apps Script tidak valid.' };
    }
    if (!parsed.ok) {
      return {
        ok: false,
        error: parsed.error || 'Apps Script melaporkan kegagalan saat memproses data PPDB.',
      };
    }
    return parsed;
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? `Gagal menghubungi Apps Script: ${err.message}`
          : 'Gagal menghubungi URL Web App Google Apps Script.',
    };
  }
}

let appsScriptSyncInFlight = false;
let appsScriptSyncQueued = false;

async function syncAllPpdbToAppsScript(urlOverride?: string): Promise<AppsScriptCallResult> {
  const targetUrl = sanitizeAppsScriptUrl(urlOverride || ppdbSheetsConfig.appsScriptUrl);
  if (!targetUrl) {
    return { ok: false, error: 'URL Web App Google Apps Script belum diatur.' };
  }
  const pendaftar = Array.isArray(stateStore.data.ppdbPendaftar)
    ? (stateStore.data.ppdbPendaftar as PpdbPendaftar[])
    : [];
  const gelombang = Array.isArray(stateStore.data.ppdbGelombang)
    ? (stateStore.data.ppdbGelombang as PpdbGelombang[])
    : [];

  const result = await callAppsScriptWebApp(targetUrl, {
    action: 'sync_all',
    pendaftar,
    gelombang,
  });

  const nowIso = new Date().toISOString();
  if (result.ok) {
    ppdbSheetsConfig = {
      ...ppdbSheetsConfig,
      appsScriptUrl: targetUrl,
      spreadsheetTitle: result.spreadsheetTitle || ppdbSheetsConfig.spreadsheetTitle,
      sheetName: result.pendaftarSheetName || ppdbSheetsConfig.sheetName || 'Pendaftar PPDB',
      gelombangSheetName:
        result.gelombangSheetName || ppdbSheetsConfig.gelombangSheetName || 'Gelombang PPDB',
      lastAppsScriptSyncAt: nowIso,
      lastSyncedAt: nowIso,
      lastAppsScriptError: undefined,
    };
  } else {
    ppdbSheetsConfig = {
      ...ppdbSheetsConfig,
      lastAppsScriptError: result.error || 'Gagal menyinkronkan ke Apps Script.',
    };
  }
  atomicWriteJson(PPDB_SHEETS_CONFIG_FILE, ppdbSheetsConfig);
  return result;
}

function triggerAutomaticAppsScriptSync() {
  if (!ppdbSheetsConfig.appsScriptUrl || !ppdbSheetsConfig.appsScriptAutoSync) {
    return;
  }
  if (appsScriptSyncInFlight) {
    appsScriptSyncQueued = true;
    return;
  }
  appsScriptSyncInFlight = true;
  void syncAllPpdbToAppsScript()
    .catch(() => {
      // Error tercatat pada ppdbSheetsConfig.lastAppsScriptError
    })
    .finally(() => {
      appsScriptSyncInFlight = false;
      if (appsScriptSyncQueued) {
        appsScriptSyncQueued = false;
        triggerAutomaticAppsScriptSync();
      }
    });
}

type SupabaseHealthStatus = 'ready' | 'missing_table' | 'invalid_key' | 'not_configured' | 'error';

function normalizeSupabaseUrl(raw?: string): string {
  const cleaned = (raw || '').replace(/\s+/g, '').replace(/\/+$/, '');
  if (!cleaned) return '';
  if (/your[_-]|example\.supabase|<|>/i.test(cleaned)) return '';
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    return cleaned;
  } catch {
    return '';
  }
}

function normalizeSupabaseKey(raw?: string): string {
  // Hapus spasi/newline tak disengaja saat menyalin kunci dari panel Secrets
  const cleaned = (raw || '').replace(/\s+/g, '');
  if (!cleaned || cleaned.length < 16) return '';
  if (/your[_-]|<|>|placeholder/i.test(cleaned)) return '';
  return cleaned;
}

function getSupabaseCredentials(): { url: string; key: string } {
  const url = normalizeSupabaseUrl(process.env.SUPABASE_URL);
  const key = normalizeSupabaseKey(
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY
  );
  return { url, key };
}

function getSupabasePpdbClient(): SupabaseClient | null {
  const { url, key } = getSupabaseCredentials();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function isSupabasePpdbConfigured(): boolean {
  const { url, key } = getSupabaseCredentials();
  return Boolean(url && key);
}

function translateSupabaseError(rawMessage: string, code?: string): {
  status: Exclude<SupabaseHealthStatus, 'ready' | 'not_configured'>;
  message: string;
} {
  const lower = (rawMessage || '').toLowerCase();
  if (lower.includes('invalid api key') || lower.includes('jwt') || lower.includes('apikey')) {
    return {
      status: 'invalid_key',
      message:
        'Kunci API Supabase di server tidak valid. Periksa SUPABASE_SERVICE_ROLE_KEY pada Settings -> Secrets.',
    };
  }
  if (
    code === 'PGRST205' ||
    code === '42P01' ||
    lower.includes('could not find the table') ||
    lower.includes('does not exist')
  ) {
    return {
      status: 'missing_table',
      message: `Koneksi ke Supabase berhasil, namun tabel '${SUPABASE_PPDB_TABLE}' belum dibuat. Jalankan isi file supabase/schema.sql di SQL Editor Supabase Anda.`,
    };
  }
  if (lower.includes('row-level security')) {
    return {
      status: 'error',
      message:
        'Akses tulis ke Supabase ditolak aturan RLS. Pastikan SUPABASE_SERVICE_ROLE_KEY (bukan anon key) terpasang di server.',
    };
  }
  if (lower.includes('fetch failed') || lower.includes('enotfound') || lower.includes('timeout')) {
    return {
      status: 'error',
      message: 'Gagal terhubung ke host Supabase. Periksa SUPABASE_URL dan koneksi jaringan server.',
    };
  }
  return {
    status: 'error',
    message: rawMessage || 'Terjadi gangguan saat berkomunikasi dengan Supabase.',
  };
}

async function checkSupabasePpdbHealth(): Promise<{
  configured: boolean;
  ready: boolean;
  status: SupabaseHealthStatus;
  message: string;
}> {
  if (!isSupabasePpdbConfigured()) {
    return {
      configured: false,
      ready: false,
      status: 'not_configured',
      message:
        'Variabel SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum diatur pada environment server.',
    };
  }
  const client = getSupabasePpdbClient();
  if (!client) {
    return {
      configured: false,
      ready: false,
      status: 'not_configured',
      message: 'Konfigurasi SUPABASE_URL atau kunci Supabase tidak valid.',
    };
  }
  try {
    const [pendaftarCheck, gelombangCheck] = await Promise.all([
      client.from(SUPABASE_PPDB_TABLE).select('id').limit(1),
      client.from(SUPABASE_PPDB_GELOMBANG_TABLE).select('id').limit(1),
    ]);
    if (pendaftarCheck.error || pendaftarCheck.status >= 400) {
      const translated = translateSupabaseError(
        pendaftarCheck.error?.message ||
          (pendaftarCheck.status === 404 ? 'Could not find the table' : `HTTP ${pendaftarCheck.status}`),
        pendaftarCheck.error?.code
      );
      return {
        configured: true,
        ready: false,
        status: translated.status,
        message: translated.message,
      };
    }
    if (gelombangCheck.error || gelombangCheck.status >= 400) {
      const translated = translateSupabaseError(
        gelombangCheck.error?.message ||
          (gelombangCheck.status === 404 ? 'Could not find the table' : `HTTP ${gelombangCheck.status}`),
        gelombangCheck.error?.code
      );
      const customMessage =
        translated.status === 'missing_table'
          ? `Tabel '${SUPABASE_PPDB_TABLE}' sudah ada, namun tabel '${SUPABASE_PPDB_GELOMBANG_TABLE}' belum dibuat. Jalankan pembaruan isi file supabase/schema.sql di SQL Editor Supabase Anda.`
          : translated.message;
      return {
        configured: true,
        ready: false,
        status: translated.status,
        message: customMessage,
      };
    }
    return {
      configured: true,
      ready: true,
      status: 'ready',
      message: `Terhubung ke '${SUPABASE_PPDB_TABLE}' & '${SUPABASE_PPDB_GELOMBANG_TABLE}' di Supabase. Seluruh bagian PPDB tersinkron otomatis.`,
    };
  } catch (err) {
    const translated = translateSupabaseError(err instanceof Error ? err.message : String(err));
    return {
      configured: true,
      ready: false,
      status: translated.status,
      message: translated.message,
    };
  }
}

function toSupabasePpdbRow(p: PpdbPendaftar) {
  return {
    id: p.id,
    no_registrasi: p.no_registrasi,
    gelombang_id: p.gelombang_id,
    nama_lengkap: p.nama_lengkap,
    nik: p.nik || '-',
    jenis_kelamin: p.jenis_kelamin,
    tempat_lahir: p.tempat_lahir,
    tanggal_lahir: p.tanggal_lahir,
    usia: p.usia ?? '',
    asal_tk_ra: p.asal_tk_ra,
    nama_ayah: p.nama_ayah,
    nama_ibu: p.nama_ibu,
    no_hp_ortu: p.no_hp_ortu,
    alamat: p.alamat,
    berkas_akta: p.berkas_akta ?? '',
    berkas_kk: p.berkas_kk ?? '',
    berkas_ktp_ortu: p.berkas_ktp_ortu ?? '',
    berkas_ijazah: p.berkas_ijazah ?? '',
    berkas_foto: p.berkas_foto ?? '',
    berkas_bukti_bayar: p.berkas_bukti_bayar ?? '',
    jalur_pilihan: p.jalur_pilihan,
    nilai_observasi: typeof p.nilai_observasi === 'number' ? p.nilai_observasi : null,
    status_seleksi: p.status_seleksi,
    catatan_verifikator: p.catatan_verifikator ?? '',
    tanggal_daftar: p.tanggal_daftar,
    updated_at: new Date().toISOString(),
  };
}

function fromSupabasePpdbRow(row: Record<string, unknown>): PpdbPendaftar | null {
  return sanitizePpdbRecord(row);
}

function toSupabaseGelombangRow(g: PpdbGelombang) {
  return {
    id: g.id,
    kode: g.kode,
    nama: g.nama,
    jalur: g.jalur,
    tanggal_buka: g.tanggal_buka,
    tanggal_tutup: g.tanggal_tutup,
    kuota_total: Number.isFinite(g.kuota_total) ? Math.round(g.kuota_total) : 28,
    status: g.status,
    keterangan: g.keterangan,
    gambar: g.gambar ?? '',
    updated_at: new Date().toISOString(),
  };
}

function fromSupabaseGelombangRow(row: Record<string, unknown>): PpdbGelombang | null {
  return sanitizePpdbGelombangRecord(row);
}

const supabaseSeenUpdatedAt = new Map<string, string>();
let lastLocalPpdbMutationAt = 0;
let lastSupabaseSyncAt: string | undefined;
let lastSupabaseSyncError: string | undefined;
let supabaseBgSyncInFlight = false;

async function upsertPpdbToSupabase(
  items: PpdbPendaftar[]
): Promise<{ ok: boolean; count: number; error?: string }> {
  const client = getSupabasePpdbClient();
  if (!client) {
    return {
      ok: false,
      count: 0,
      error: 'Variabel SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum diatur di server.',
    };
  }
  if (items.length === 0) {
    return { ok: true, count: 0 };
  }
  try {
    const rows = items.map(toSupabasePpdbRow);
    const { error } = await client.from(SUPABASE_PPDB_TABLE).upsert(rows, { onConflict: 'id' });
    if (error) {
      const msg = translateSupabaseError(error.message, error.code).message;
      lastSupabaseSyncError = msg;
      return { ok: false, count: 0, error: msg };
    }
    rows.forEach((r) => supabaseSeenUpdatedAt.set(`pendaftar:${r.id}`, r.updated_at));
    lastSupabaseSyncAt = new Date().toISOString();
    lastSupabaseSyncError = undefined;
    return { ok: true, count: rows.length };
  } catch (err) {
    const msg = translateSupabaseError(err instanceof Error ? err.message : String(err)).message;
    lastSupabaseSyncError = msg;
    return { ok: false, count: 0, error: msg };
  }
}

async function upsertGelombangToSupabase(
  items: PpdbGelombang[]
): Promise<{ ok: boolean; count: number; error?: string }> {
  const client = getSupabasePpdbClient();
  if (!client) {
    return {
      ok: false,
      count: 0,
      error: 'Variabel SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum diatur di server.',
    };
  }
  if (items.length === 0) {
    return { ok: true, count: 0 };
  }
  try {
    const rows = items.map(toSupabaseGelombangRow);
    const { error } = await client
      .from(SUPABASE_PPDB_GELOMBANG_TABLE)
      .upsert(rows, { onConflict: 'id' });
    if (error) {
      const msg = translateSupabaseError(error.message, error.code).message;
      lastSupabaseSyncError = msg;
      return { ok: false, count: 0, error: msg };
    }
    rows.forEach((r) => supabaseSeenUpdatedAt.set(`gelombang:${r.id}`, r.updated_at));
    lastSupabaseSyncAt = new Date().toISOString();
    lastSupabaseSyncError = undefined;
    return { ok: true, count: rows.length };
  } catch (err) {
    const msg = translateSupabaseError(err instanceof Error ? err.message : String(err)).message;
    lastSupabaseSyncError = msg;
    return { ok: false, count: 0, error: msg };
  }
}

async function fetchPpdbFromSupabase(): Promise<{
  ok: boolean;
  items: PpdbPendaftar[];
  updatedMap: Map<string, string>;
  error?: string;
}> {
  const client = getSupabasePpdbClient();
  const updatedMap = new Map<string, string>();
  if (!client) {
    return {
      ok: false,
      items: [],
      updatedMap,
      error: 'Variabel SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum diatur di server.',
    };
  }
  try {
    const { data, error } = await client
      .from(SUPABASE_PPDB_TABLE)
      .select('*')
      .order('tanggal_daftar', { ascending: false });
    if (error) {
      return {
        ok: false,
        items: [],
        updatedMap,
        error: translateSupabaseError(error.message, error.code).message,
      };
    }
    const items: PpdbPendaftar[] = [];
    for (const row of data ?? []) {
      const rec = row as Record<string, unknown>;
      const parsed = fromSupabasePpdbRow(rec);
      if (parsed) {
        items.push(parsed);
        if (typeof rec.updated_at === 'string') {
          updatedMap.set(parsed.id, rec.updated_at);
        }
      }
    }
    return { ok: true, items, updatedMap };
  } catch (err) {
    return {
      ok: false,
      items: [],
      updatedMap,
      error: translateSupabaseError(err instanceof Error ? err.message : String(err)).message,
    };
  }
}

async function fetchGelombangFromSupabase(): Promise<{
  ok: boolean;
  items: PpdbGelombang[];
  updatedMap: Map<string, string>;
  error?: string;
}> {
  const client = getSupabasePpdbClient();
  const updatedMap = new Map<string, string>();
  if (!client) {
    return {
      ok: false,
      items: [],
      updatedMap,
      error: 'Variabel SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum diatur di server.',
    };
  }
  try {
    const { data, error } = await client
      .from(SUPABASE_PPDB_GELOMBANG_TABLE)
      .select('*')
      .order('kode', { ascending: true });
    if (error) {
      return {
        ok: false,
        items: [],
        updatedMap,
        error: translateSupabaseError(error.message, error.code).message,
      };
    }
    const items: PpdbGelombang[] = [];
    for (const row of data ?? []) {
      const rec = row as Record<string, unknown>;
      const parsed = fromSupabaseGelombangRow(rec);
      if (parsed) {
        items.push(parsed);
        if (typeof rec.updated_at === 'string') {
          updatedMap.set(parsed.id, rec.updated_at);
        }
      }
    }
    return { ok: true, items, updatedMap };
  } catch (err) {
    return {
      ok: false,
      items: [],
      updatedMap,
      error: translateSupabaseError(err instanceof Error ? err.message : String(err)).message,
    };
  }
}

async function lookupPpdbInSupabase(query: string): Promise<PpdbPendaftar | null> {
  const client = getSupabasePpdbClient();
  if (!client) return null;
  const trimmed = query.trim();
  if (!trimmed) return null;

  try {
    const { data: byReg } = await client
      .from(SUPABASE_PPDB_TABLE)
      .select('*')
      .ilike('no_registrasi', trimmed)
      .limit(1);
    if (byReg && byReg.length > 0) {
      return fromSupabasePpdbRow(byReg[0] as Record<string, unknown>);
    }

    const { data: byNik } = await client
      .from(SUPABASE_PPDB_TABLE)
      .select('*')
      .eq('nik', trimmed)
      .limit(1);
    if (byNik && byNik.length > 0 && trimmed !== '-') {
      return fromSupabasePpdbRow(byNik[0] as Record<string, unknown>);
    }

    const { data: byWa } = await client
      .from(SUPABASE_PPDB_TABLE)
      .select('*')
      .eq('no_hp_ortu', trimmed)
      .limit(1);
    if (byWa && byWa.length > 0) {
      return fromSupabasePpdbRow(byWa[0] as Record<string, unknown>);
    }
  } catch {
    return null;
  }
  return null;
}

function mergePpdbLists(existing: PpdbPendaftar[], incoming: PpdbPendaftar[]): PpdbPendaftar[] {
  const mapByKey = new Map<string, PpdbPendaftar>();
  for (const item of existing) {
    mapByKey.set(item.no_registrasi.toLowerCase(), item);
  }
  for (const item of incoming) {
    const key = item.no_registrasi.toLowerCase();
    const prev = mapByKey.get(key);
    mapByKey.set(key, prev ? { ...prev, ...item, id: prev.id || item.id } : item);
  }
  return Array.from(mapByKey.values()).sort((a, b) =>
    b.tanggal_daftar.localeCompare(a.tanggal_daftar)
  );
}

function mergeGelombangLists(
  existing: PpdbGelombang[],
  incoming: PpdbGelombang[]
): PpdbGelombang[] {
  const mapById = new Map<string, PpdbGelombang>();
  for (const item of existing) {
    mapById.set(item.id, item);
  }
  for (const item of incoming) {
    const prev = mapById.get(item.id);
    mapById.set(item.id, prev ? { ...prev, ...item } : item);
  }
  return Array.from(mapById.values()).sort((a, b) => a.kode.localeCompare(b.kode));
}

async function runAutomaticSupabasePpdbSync(mode: 'startup' | 'poll') {
  if (!isSupabasePpdbConfigured() || supabaseBgSyncInFlight) return;
  if (mode === 'poll' && Date.now() - lastLocalPpdbMutationAt < 5000) return;

  supabaseBgSyncInFlight = true;
  try {
    const [pendaftarRes, gelombangRes] = await Promise.all([
      fetchPpdbFromSupabase(),
      fetchGelombangFromSupabase(),
    ]);

    let stateChanged = false;
    let nextPendaftar = stateStore.data.ppdbPendaftar ?? [];
    let nextGelombang = stateStore.data.ppdbGelombang ?? [];

    if (pendaftarRes.ok) {
      if (pendaftarRes.items.length === 0 && nextPendaftar.length > 0) {
        await upsertPpdbToSupabase(nextPendaftar);
      } else if (pendaftarRes.items.length > 0) {
        const currentByNoReg = new Map(
          nextPendaftar.map((item) => [item.no_registrasi.toLowerCase(), item])
        );
        const remoteFreshItems: PpdbPendaftar[] = [];
        for (const remoteItem of pendaftarRes.items) {
          const seenAt = supabaseSeenUpdatedAt.get(`pendaftar:${remoteItem.id}`);
          const remoteAt = pendaftarRes.updatedMap.get(remoteItem.id) || '';
          const localMatch = currentByNoReg.get(remoteItem.no_registrasi.toLowerCase());
          if (
            mode === 'startup' ||
            !localMatch ||
            (remoteAt && remoteAt !== seenAt)
          ) {
            remoteFreshItems.push(remoteItem);
          }
          if (remoteAt) {
            supabaseSeenUpdatedAt.set(`pendaftar:${remoteItem.id}`, remoteAt);
          }
        }
        if (remoteFreshItems.length > 0) {
          const merged = mergePpdbLists(nextPendaftar, remoteFreshItems);
          if (JSON.stringify(merged) !== JSON.stringify(nextPendaftar)) {
            nextPendaftar = merged;
            stateChanged = true;
          }
        }
        if (mode === 'startup') {
          const remoteKeys = new Set(
            pendaftarRes.items.map((p) => p.no_registrasi.toLowerCase())
          );
          const localOnly = nextPendaftar.filter(
            (p) => !remoteKeys.has(p.no_registrasi.toLowerCase())
          );
          if (localOnly.length > 0) {
            await upsertPpdbToSupabase(localOnly);
          }
        }
      }
      lastSupabaseSyncAt = new Date().toISOString();
      lastSupabaseSyncError = undefined;
    } else if (pendaftarRes.error) {
      lastSupabaseSyncError = pendaftarRes.error;
    }

    if (gelombangRes.ok) {
      if (gelombangRes.items.length === 0 && nextGelombang.length > 0) {
        await upsertGelombangToSupabase(nextGelombang);
      } else if (gelombangRes.items.length > 0) {
        const currentById = new Map(nextGelombang.map((item) => [item.id, item]));
        const remoteFreshGel: PpdbGelombang[] = [];
        for (const remoteGel of gelombangRes.items) {
          const seenAt = supabaseSeenUpdatedAt.get(`gelombang:${remoteGel.id}`);
          const remoteAt = gelombangRes.updatedMap.get(remoteGel.id) || '';
          const localMatch = currentById.get(remoteGel.id);
          if (mode === 'startup' || !localMatch || (remoteAt && remoteAt !== seenAt)) {
            remoteFreshGel.push(remoteGel);
          }
          if (remoteAt) {
            supabaseSeenUpdatedAt.set(`gelombang:${remoteGel.id}`, remoteAt);
          }
        }
        if (remoteFreshGel.length > 0) {
          const mergedGel = mergeGelombangLists(nextGelombang, remoteFreshGel);
          if (JSON.stringify(mergedGel) !== JSON.stringify(nextGelombang)) {
            nextGelombang = mergedGel;
            stateChanged = true;
          }
        }
        if (mode === 'startup') {
          const remoteIds = new Set(gelombangRes.items.map((g) => g.id));
          const localOnlyGel = nextGelombang.filter((g) => !remoteIds.has(g.id));
          if (localOnlyGel.length > 0) {
            await upsertGelombangToSupabase(localOnlyGel);
          }
        }
      }
    }

    if (stateChanged) {
      stateStore = {
        version: stateStore.version + 1,
        updatedAt: new Date().toISOString(),
        data: {
          ...stateStore.data,
          ppdbPendaftar: nextPendaftar,
          ppdbGelombang: nextGelombang,
        },
      };
      atomicWriteJson(STATE_FILE, stateStore);
      broadcastStateUpdated('supabase-auto-sync');
      triggerAutomaticAppsScriptSync();
    }
  } catch {
    // Sinkronisasi latar belakang Supabase tidak memblokir server
  } finally {
    supabaseBgSyncInFlight = false;
  }
}

const sseClients = new Set<Response>();

function broadcastStateUpdated(sourceClientId?: string) {
  const payload = JSON.stringify({
    version: stateStore.version,
    updatedAt: stateStore.updatedAt,
    sourceClientId: sourceClientId || null,
  });
  for (const res of sseClients) {
    try {
      res.write(`event: state_updated\ndata: ${payload}\n\n`);
    } catch {
      sseClients.delete(res);
    }
  }
}

function buildPublicSafeState(envelope: PersistedEnvelope) {
  const d = envelope.data;
  const profiles = Array.isArray(d.profiles)
    ? d.profiles.map((g: ProfileGtk) => ({
        id: g.id,
        nama: g.nama,
        nip_nuptk: g.nip_nuptk,
        peran: g.peran,
        jabatan: g.jabatan,
        no_hp: '',
        email: '',
        status_kehadiran_hari_ini: g.status_kehadiran_hari_ini,
      }))
    : [];

  const ppdbPendaftar = Array.isArray(d.ppdbPendaftar)
    ? d.ppdbPendaftar.map((p) => ({
        id: p.id,
        no_registrasi: p.no_registrasi,
        gelombang_id: p.gelombang_id,
        nama_lengkap: p.nama_lengkap,
        nik: '',
        jenis_kelamin: p.jenis_kelamin,
        tempat_lahir: '',
        tanggal_lahir: '',
        usia: p.usia ?? '',
        asal_tk_ra: p.asal_tk_ra,
        nama_ayah: '',
        nama_ibu: '',
        no_hp_ortu: '',
        alamat: '',
        berkas_akta: '',
        berkas_kk: '',
        berkas_ktp_ortu: '',
        berkas_ijazah: '',
        berkas_foto: '',
        berkas_bukti_bayar: '',
        jalur_pilihan: p.jalur_pilihan,
        status_seleksi: p.status_seleksi,
        catatan_verifikator: p.catatan_verifikator,
        tanggal_daftar: p.tanggal_daftar,
      }))
    : [];

  return {
    ...d,
    profiles,
    ppdbPendaftar,
    siswa: [],
    jadwal: [],
    absensi: [],
    nilai: [],
    catatanRapor: [],
    kas: [],
    jurnal: [],
    piketLogs: [],
    bukuTamu: [],
    guruPengganti: [],
    accounts: sanitizeAccounts(authAccounts),
  };
}

const URL_FIELD_KEYS = new Set([
  'logo_url',
  'hero_image',
  'kepala_image',
  'gambar_url',
  'gambar',
  'fileUrl',
  'website',
  'youtube_url',
  'instagram_url',
  'facebook_url',
  'whatsapp_url',
]);

function sanitizeSafeUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('https://') ||
    lower.startsWith('http://') ||
    lower.startsWith('data:image/')
  ) {
    if (lower.startsWith('data:image/svg+xml')) {
      return '';
    }
    return trimmed;
  }
  return '';
}

function sanitizePatchUrls(value: unknown, keyHint?: string): unknown {
  if (typeof value === 'string') {
    if (keyHint && URL_FIELD_KEYS.has(keyHint)) {
      return sanitizeSafeUrl(value);
    }
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizePatchUrls(item));
  }
  if (value && typeof value === 'object') {
    const src = value as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(src)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      out[k] = sanitizePatchUrls(src[k], k);
    }
    return out;
  }
  return value;
}

function sanitizeIncomingStatePatch(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const allowedKeys = new Set([
    'sekolahInfo',
    'tahunAjaran',
    'profiles',
    'kelas',
    'mapel',
    'siswa',
    'jadwal',
    'ppdbGelombang',
    'ppdbPendaftar',
    'berita',
    'agenda',
    'piketLogs',
    'bukuTamu',
    'guruPengganti',
    'absensi',
    'nilai',
    'catatanRapor',
    'kas',
    'jurnal',
    'karyaList',
    'prestasiList',
    'galeriList',
    'fasilitasList',
    'dokumenList',
    'infoLainnyaConfig',
    'pilarProgramList',
    'faqList',
  ]);

  const input = raw as Record<string, unknown>;
  const cleaned: Record<string, unknown> = {};
  for (const key of Object.keys(input)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    if (allowedKeys.has(key)) {
      cleaned[key] = sanitizePatchUrls(input[key]);
    }
  }
  return cleaned;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '50mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      version: stateStore.version,
      updatedAt: stateStore.updatedAt,
    });
  });

  app.get('/api/simm-events', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    sseClients.add(res);
    res.write(
      `event: connected\ndata: ${JSON.stringify({
        version: stateStore.version,
        updatedAt: stateStore.updatedAt,
      })}\n\n`
    );

    const heartbeat = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch {
        clearInterval(heartbeat);
        sseClients.delete(res);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(heartbeat);
      sseClients.delete(res);
    });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const body = req.body as { username?: unknown; password?: unknown };
    const username = typeof body?.username === 'string' ? body.username.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!username || username.length > 128 || !password || password.length > 256) {
      res.status(400).json({ ok: false, error: 'Username dan kata sandi wajib diisi.' });
      return;
    }

    const account = authAccounts.find((a) => a.username.trim().toLowerCase() === username);
    if (!account) {
      res.status(401).json({
        ok: false,
        error: 'Username / NISN / NIP tidak ditemukan dalam sistem.',
      });
      return;
    }
    if (!account.aktif) {
      res.status(403).json({
        ok: false,
        error: 'Akun ini sedang dinonaktifkan oleh Administrator. Hubungi Tata Usaha.',
      });
      return;
    }

    const configuredAdminPass = process.env.ADMIN_PASSCODE?.trim();
    const envPassMatches =
      account.username === 'admin' &&
      Boolean(configuredAdminPass) &&
      configuredAdminPass!.length === password.length &&
      crypto.timingSafeEqual(Buffer.from(configuredAdminPass!), Buffer.from(password));

    const hashMatches = verifyPassword(password, account.passwordHash);
    if (!envPassMatches && !hashMatches) {
      res.status(401).json({
        ok: false,
        error: 'Kata sandi salah. Periksa kembali password Anda.',
      });
      return;
    }

    const session: AuthSession = {
      userId: account.id,
      username: account.username,
      nama: account.nama,
      jabatan: account.jabatan,
      role: account.role,
      loginAt: new Date().toISOString(),
    };
    const token = signSessionToken(session);
    res.json({ ok: true, token, user: session });
  });

  app.get('/api/auth/me', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const session = token ? verifySessionToken(token) : null;
    if (!session) {
      res.status(401).json({ ok: false, error: 'Sesi login tidak valid atau telah berakhir.' });
      return;
    }
    res.json({ ok: true, user: session });
  });

  app.post('/api/auth/change-password', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const session = token ? verifySessionToken(token) : null;
    if (!session) {
      res.status(401).json({ ok: false, message: 'Silakan login terlebih dahulu.' });
      return;
    }

    const body = req.body as { oldPassword?: unknown; newPassword?: unknown };
    const oldPassword = typeof body?.oldPassword === 'string' ? body.oldPassword : '';
    const newPassword = typeof body?.newPassword === 'string' ? body.newPassword.trim() : '';

    const idx = authAccounts.findIndex((a) => a.id === session.userId);
    if (idx < 0) {
      res.status(404).json({ ok: false, message: 'Akun tidak ditemukan.' });
      return;
    }
    if (!verifyPassword(oldPassword, authAccounts[idx].passwordHash)) {
      res.status(400).json({ ok: false, message: 'Password lama tidak sesuai.' });
      return;
    }
    if (newPassword.length < 5 || newPassword.length > 128) {
      res.status(400).json({ ok: false, message: 'Password baru minimal 5 karakter.' });
      return;
    }

    authAccounts[idx] = {
      ...authAccounts[idx],
      passwordHash: hashPassword(newPassword),
    };
    atomicWriteJson(AUTH_FILE, { accounts: authAccounts });
    res.json({ ok: true, message: 'Kata sandi akun berhasil diperbarui di server.' });
  });

  app.post('/api/auth/toggle-account', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const session = token ? verifySessionToken(token) : null;
    if (!session || (session.role !== 'tata_usaha' && session.role !== 'kepala_sekolah')) {
      res.status(403).json({ ok: false, error: 'Hanya Admin atau Kepala Madrasah yang dapat mengubah status akun.' });
      return;
    }

    const body = req.body as { userId?: unknown; sourceClientId?: unknown };
    const userId = typeof body?.userId === 'string' ? body.userId : '';
    const sourceClientId = typeof body?.sourceClientId === 'string' ? body.sourceClientId : undefined;
    if (!userId || userId === session.userId) {
      res.status(400).json({ ok: false, error: 'Akun target tidak valid.' });
      return;
    }

    const idx = authAccounts.findIndex((a) => a.id === userId);
    if (idx < 0) {
      res.status(404).json({ ok: false, error: 'Akun tidak ditemukan.' });
      return;
    }

    authAccounts[idx] = { ...authAccounts[idx], aktif: !authAccounts[idx].aktif };
    atomicWriteJson(AUTH_FILE, { accounts: authAccounts });

    stateStore = {
      version: stateStore.version + 1,
      updatedAt: new Date().toISOString(),
      data: {
        ...stateStore.data,
        accounts: sanitizeAccounts(authAccounts),
      },
    };
    atomicWriteJson(STATE_FILE, stateStore);
    broadcastStateUpdated(sourceClientId);

    res.json({
      ok: true,
      version: stateStore.version,
      accounts: sanitizeAccounts(authAccounts),
    });
  });

  app.post('/api/auth/delete-account', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const session = token ? verifySessionToken(token) : null;
    if (!session || (session.role !== 'tata_usaha' && session.role !== 'kepala_sekolah')) {
      res.status(403).json({ ok: false, error: 'Hanya Administrator yang memiliki wewenang menghapus akun.' });
      return;
    }

    const body = req.body as { userId?: unknown; sourceClientId?: unknown };
    const userId = typeof body?.userId === 'string' ? body.userId : '';
    const sourceClientId = typeof body?.sourceClientId === 'string' ? body.sourceClientId : undefined;

    if (!userId) {
      res.status(400).json({ ok: false, error: 'ID akun target tidak valid.' });
      return;
    }

    if (userId === session.userId) {
      res.status(400).json({ ok: false, error: 'Anda tidak dapat menghapus akun yang sedang Anda gunakan saat ini.' });
      return;
    }

    const idx = authAccounts.findIndex((a) => a.id === userId);
    if (idx < 0) {
      res.status(404).json({ ok: false, error: 'Akun tidak ditemukan dalam database.' });
      return;
    }

    const targetAccount = authAccounts[idx];
    const remainingAdmins = authAccounts.filter((a, i) => i !== idx && a.role === 'tata_usaha');
    if (targetAccount.role === 'tata_usaha' && remainingAdmins.length === 0) {
      res.status(400).json({ ok: false, error: 'Tidak dapat menghapus akun Administrator terakhir. Harus ada minimal satu Administrator.' });
      return;
    }

    authAccounts.splice(idx, 1);
    atomicWriteJson(AUTH_FILE, { accounts: authAccounts });

    stateStore = {
      version: stateStore.version + 1,
      updatedAt: new Date().toISOString(),
      data: {
        ...stateStore.data,
        accounts: sanitizeAccounts(authAccounts),
      },
    };
    atomicWriteJson(STATE_FILE, stateStore);
    broadcastStateUpdated(sourceClientId);

    res.json({
      ok: true,
      message: `Akun "${targetAccount.nama}" (@${targetAccount.username}) berhasil dihapus.`,
      version: stateStore.version,
      accounts: sanitizeAccounts(authAccounts),
    });
  });

  app.post('/api/auth/create-account', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const session = token ? verifySessionToken(token) : null;
    if (!session || (session.role !== 'tata_usaha' && session.role !== 'kepala_sekolah')) {
      res.status(403).json({ ok: false, error: 'Hanya Administrator yang memiliki hak membuat akun baru.' });
      return;
    }

    const body = req.body as {
      username?: unknown;
      password?: unknown;
      nama?: unknown;
      jabatan?: unknown;
      role?: unknown;
      sourceClientId?: unknown;
    };
    const username = typeof body?.username === 'string' ? body.username.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password.trim() : '';
    const nama = typeof body?.nama === 'string' ? body.nama.trim().slice(0, 120) : '';
    const jabatan = typeof body?.jabatan === 'string' ? body.jabatan.trim().slice(0, 120) : '';
    const requestedRole = typeof body?.role === 'string' && body.role ? body.role.trim() : 'tata_usaha';
    const sourceClientId = typeof body?.sourceClientId === 'string' ? body.sourceClientId : undefined;

    if (!/^[a-z0-9._-]{3,50}$/.test(username)) {
      res.status(400).json({
        ok: false,
        error: 'Username harus 3–50 karakter dan hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung.',
      });
      return;
    }
    if (!password || password.length < 5 || password.length > 128) {
      res.status(400).json({ ok: false, error: 'Password harus antara 5 hingga 128 karakter.' });
      return;
    }
    if (!nama) {
      res.status(400).json({ ok: false, error: 'Nama lengkap wajib diisi.' });
      return;
    }
    if (requestedRole !== 'tata_usaha') {
      res.status(400).json({
        ok: false,
        error: 'Peran akun tidak valid. Sistem hanya mendukung akun Administrator (tata_usaha).',
      });
      return;
    }
    const role: RoleId = 'tata_usaha';

    if (authAccounts.some((a) => a.username.trim().toLowerCase() === username)) {
      res.status(400).json({ ok: false, error: `Username "${username}" sudah digunakan akun lain.` });
      return;
    }

    const newAccount: StoredAuthAccount = {
      id: `acc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      username,
      nama,
      jabatan: jabatan || 'Administrator Website',
      role,
      passwordHash: hashPassword(password),
      aktif: true,
    };

    authAccounts.push(newAccount);
    atomicWriteJson(AUTH_FILE, { accounts: authAccounts });

    stateStore = {
      version: stateStore.version + 1,
      updatedAt: new Date().toISOString(),
      data: {
        ...stateStore.data,
        accounts: sanitizeAccounts(authAccounts),
      },
    };
    atomicWriteJson(STATE_FILE, stateStore);
    broadcastStateUpdated(sourceClientId);

    res.json({
      ok: true,
      message: `Akun "${nama}" (@${username}) berhasil ditambahkan.`,
      version: stateStore.version,
      accounts: sanitizeAccounts(authAccounts),
    });
  });

  app.get('/api/simm-state', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const session = token ? verifySessionToken(token) : null;
    const isStaff = Boolean(session && STAFF_ROLES.includes(session.role));

    res.json({
      version: stateStore.version,
      updatedAt: stateStore.updatedAt,
      data: isStaff
        ? { ...stateStore.data, accounts: sanitizeAccounts(authAccounts) }
        : buildPublicSafeState(stateStore),
    });
  });

  app.put('/api/simm-state', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const session = token ? verifySessionToken(token) : null;
    if (!session || !STAFF_ROLES.includes(session.role)) {
      res.status(401).json({
        ok: false,
        error: 'Akses ditolak. Silakan login sebagai admin/staf untuk menyimpan perubahan.',
      });
      return;
    }

    const body = req.body as { data?: unknown; sourceClientId?: unknown };
    const sanitizedPatch = sanitizeIncomingStatePatch(body?.data);
    if (!sanitizedPatch) {
      res.status(400).json({ ok: false, error: 'Format payload pembaruan tidak valid.' });
      return;
    }

    const sourceClientId =
      typeof body?.sourceClientId === 'string' ? body.sourceClientId : undefined;
    const prevPpdbJson = JSON.stringify(stateStore.data.ppdbPendaftar ?? []);
    const prevGelombangJson = JSON.stringify(stateStore.data.ppdbGelombang ?? []);

    stateStore = {
      version: stateStore.version + 1,
      updatedAt: new Date().toISOString(),
      data: {
        ...stateStore.data,
        ...sanitizedPatch,
        accounts: sanitizeAccounts(authAccounts),
      },
    };

    atomicWriteJson(STATE_FILE, stateStore);
    broadcastStateUpdated(sourceClientId);

    const nextPpdb = Array.isArray(stateStore.data.ppdbPendaftar)
      ? (stateStore.data.ppdbPendaftar as PpdbPendaftar[])
      : [];
    const nextGelombang = Array.isArray(stateStore.data.ppdbGelombang)
      ? (stateStore.data.ppdbGelombang as PpdbGelombang[])
      : [];
    const pendaftarChanged =
      Array.isArray(sanitizedPatch.ppdbPendaftar) &&
      JSON.stringify(nextPpdb) !== prevPpdbJson;
    const gelombangChanged =
      Array.isArray(sanitizedPatch.ppdbGelombang) &&
      JSON.stringify(nextGelombang) !== prevGelombangJson;

    if (pendaftarChanged || gelombangChanged) {
      triggerAutomaticAppsScriptSync();
    }

    if ((pendaftarChanged || gelombangChanged) && isSupabasePpdbConfigured()) {
      lastLocalPpdbMutationAt = Date.now();
      if (pendaftarChanged) {
        void upsertPpdbToSupabase(nextPpdb).catch(() => {
          // Sinkronisasi latar belakang Supabase PPDB tidak menghambat penyimpanan lokal
        });
      }
      if (gelombangChanged) {
        void upsertGelombangToSupabase(nextGelombang).catch(() => {
          // Sinkronisasi latar belakang Supabase Gelombang PPDB
        });
      }
    }

    res.json({
      ok: true,
      version: stateStore.version,
      updatedAt: stateStore.updatedAt,
    });
  });

  app.post('/api/simm-state/reset', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const session = token ? verifySessionToken(token) : null;
    if (!session || (session.role !== 'tata_usaha' && session.role !== 'kepala_sekolah')) {
      res.status(403).json({
        ok: false,
        error: 'Hanya Admin atau Kepala Madrasah yang dapat mengatur ulang data.',
      });
      return;
    }

    const body = req.body as { sourceClientId?: unknown };
    const sourceClientId =
      typeof body?.sourceClientId === 'string' ? body.sourceClientId : undefined;

    stateStore = {
      version: stateStore.version + 1,
      updatedAt: new Date().toISOString(),
      data: buildDefaultStateData(authAccounts),
    };
    atomicWriteJson(STATE_FILE, stateStore);
    broadcastStateUpdated(sourceClientId);

    triggerAutomaticAppsScriptSync();
    if (isSupabasePpdbConfigured()) {
      lastLocalPpdbMutationAt = Date.now();
      void Promise.all([
        upsertPpdbToSupabase(stateStore.data.ppdbPendaftar),
        upsertGelombangToSupabase(stateStore.data.ppdbGelombang),
      ]).catch(() => {
        // Abaikan kegagalan sinkron latar belakang saat reset
      });
    }

    res.json({
      ok: true,
      version: stateStore.version,
      updatedAt: stateStore.updatedAt,
      data: stateStore.data,
    });
  });

  app.post('/api/public/ppdb', async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const str = (v: unknown, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

    const nama_lengkap = str(body.nama_lengkap, 120);
    const nik = str(body.nik, 32) || '-';
    const asal_tk_ra = str(body.asal_tk_ra, 120);
    const nama_ayah = str(body.nama_ayah, 120);
    const nama_ibu = str(body.nama_ibu, 120);
    const no_hp_ortu = str(body.no_hp_ortu, 32);
    const gelombang_id = str(body.gelombang_id, 64) || 'gel-1';
    const tempat_lahir = str(body.tempat_lahir, 80);
    const tanggal_lahir = str(body.tanggal_lahir, 30);
    const usia = str(body.usia, 40);
    const alamat = str(body.alamat, 300);

    if (!nama_lengkap || !asal_tk_ra || !nama_ayah || !no_hp_ortu) {
      res.status(400).json({ ok: false, error: 'Data pendaftaran wajib belum lengkap.' });
      return;
    }

    const existingNumbers = stateStore.data.ppdbPendaftar
      .map((p) => {
        const match = String(p.no_registrasi || '').match(/(\d+)$/);
        return match ? Number(match[1]) : 0;
      })
      .filter((n) => Number.isFinite(n));
    const nextSeq = Math.max(45, ...existingNumbers) + 1;
    const no_registrasi = `PPDB-2027-${String(nextSeq).padStart(4, '0')}`;
    const newItem: PpdbPendaftar = {
      id: `p-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      no_registrasi,
      nama_lengkap,
      nik,
      jenis_kelamin: body.jenis_kelamin === 'P' ? 'P' : 'L',
      tempat_lahir: tempat_lahir || 'Sleman',
      tanggal_lahir: tanggal_lahir || '2020-01-01',
      usia: usia || undefined,
      asal_tk_ra,
      nama_ayah,
      nama_ibu: nama_ibu || '-',
      no_hp_ortu,
      alamat: alamat || '-',
      gelombang_id,
      jalur_pilihan: str(body.jalur_pilihan, 80) || 'Reguler',
      status_seleksi: 'Menunggu Verifikasi',
      tanggal_daftar: TODAY_ISO,
      berkas_akta: str(body.berkas_akta, 160) || 'fotokopi_akta_kelahiran.pdf',
      berkas_kk: str(body.berkas_kk, 160) || 'fotokopi_kartu_keluarga.pdf',
      berkas_ktp_ortu: str(body.berkas_ktp_ortu, 160) || undefined,
      berkas_ijazah: str(body.berkas_ijazah, 160) || undefined,
      berkas_foto: str(body.berkas_foto, 160) || 'pas_foto_3x4.jpg',
      berkas_bukti_bayar: str(body.berkas_bukti_bayar, 160) || undefined,
    };

    const sourceClientId =
      typeof body.sourceClientId === 'string' ? body.sourceClientId : undefined;

    stateStore = {
      version: stateStore.version + 1,
      updatedAt: new Date().toISOString(),
      data: {
        ...stateStore.data,
        ppdbPendaftar: [newItem, ...stateStore.data.ppdbPendaftar],
      },
    };
    atomicWriteJson(STATE_FILE, stateStore);
    broadcastStateUpdated(sourceClientId);

    triggerAutomaticAppsScriptSync();

    let supabaseSynced = false;
    let supabaseError: string | undefined;
    if (isSupabasePpdbConfigured()) {
      lastLocalPpdbMutationAt = Date.now();
      const supaRes = await upsertPpdbToSupabase([newItem]);
      supabaseSynced = supaRes.ok;
      supabaseError = supaRes.error;
    }

    res.json({
      ok: true,
      item: newItem,
      version: stateStore.version,
      supabaseSynced,
      supabaseError,
    });
  });

  app.post('/api/public/ppdb-lookup', async (req: Request, res: Response) => {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    if (!query || query.length > 64) {
      res.status(400).json({ ok: false, item: null });
      return;
    }
    const lower = query.toLowerCase();
    const digitsOnly = query.replace(/[^0-9]/g, '');
    let found: PpdbPendaftar | undefined;
    if (isSupabasePpdbConfigured()) {
      found = (await lookupPpdbInSupabase(query)) ?? undefined;
    }
    if (!found) {
      found = stateStore.data.ppdbPendaftar.find(
        (p) =>
          p.no_registrasi.toLowerCase() === lower ||
          (p.nik && p.nik !== '-' && p.nik.trim() === query) ||
          p.no_hp_ortu.trim() === query ||
          (digitsOnly.length >= 8 && p.no_hp_ortu.replace(/[^0-9]/g, '') === digitsOnly)
      );
    }
    if (!found) {
      res.json({ ok: true, item: null });
      return;
    }
    res.json({
      ok: true,
      item: {
        id: found.id,
        no_registrasi: found.no_registrasi,
        nama_lengkap: found.nama_lengkap,
        usia: found.usia,
        asal_tk_ra: found.asal_tk_ra,
        gelombang_id: found.gelombang_id,
        jalur_pilihan: found.jalur_pilihan,
        nilai_observasi: found.nilai_observasi,
        status_seleksi: found.status_seleksi,
        catatan_verifikator: found.catatan_verifikator,
        tanggal_daftar: found.tanggal_daftar,
      },
    });
  });

  app.get('/api/ppdb/integrations/status', async (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const session = token ? verifySessionToken(token) : null;
    if (!session || !STAFF_ROLES.includes(session.role)) {
      res.status(401).json({ ok: false, error: 'Akses ditolak.' });
      return;
    }
    const health = await checkSupabasePpdbHealth();
    res.json({
      ok: true,
      supabaseConfigured: health.configured,
      supabaseReady: health.ready,
      supabaseStatus: health.status,
      supabaseMessage: health.message,
      supabaseTable: SUPABASE_PPDB_TABLE,
      supabaseGelombangTable: SUPABASE_PPDB_GELOMBANG_TABLE,
      lastSupabaseSyncAt,
      lastSupabaseSyncError,
      sheetsConfig: ppdbSheetsConfig,
      totalPendaftar: stateStore.data.ppdbPendaftar.length,
      totalGelombang: stateStore.data.ppdbGelombang.length,
    });
  });

  app.put('/api/ppdb/sheets-config', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const session = token ? verifySessionToken(token) : null;
    if (!session || !STAFF_ROLES.includes(session.role)) {
      res.status(401).json({ ok: false, error: 'Akses ditolak.' });
      return;
    }
    const body = req.body as {
      spreadsheetId?: unknown;
      spreadsheetTitle?: unknown;
      sheetName?: unknown;
      gelombangSheetName?: unknown;
      autoSyncEnabled?: unknown;
      lastSyncedAt?: unknown;
      appsScriptUrl?: unknown;
      appsScriptAutoSync?: unknown;
    };
    let appsScriptUrl = ppdbSheetsConfig.appsScriptUrl;
    if (typeof body.appsScriptUrl === 'string') {
      const trimmedScript = body.appsScriptUrl.trim();
      if (trimmedScript === '') {
        appsScriptUrl = '';
      } else {
        const sanitized = sanitizeAppsScriptUrl(trimmedScript);
        if (!sanitized) {
          res.status(400).json({
            ok: false,
            error:
              'URL Web App Apps Script tidak valid. Gunakan URL resmi https://script.google.com/macros/s/.../exec',
          });
          return;
        }
        appsScriptUrl = sanitized;
      }
    }

    const spreadsheetId =
      typeof body.spreadsheetId === 'string'
        ? body.spreadsheetId.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128)
        : ppdbSheetsConfig.spreadsheetId;
    const spreadsheetTitle =
      typeof body.spreadsheetTitle === 'string'
        ? body.spreadsheetTitle.trim().slice(0, 160)
        : ppdbSheetsConfig.spreadsheetTitle;
    const sheetName =
      typeof body.sheetName === 'string' && body.sheetName.trim()
        ? body.sheetName.trim().slice(0, 100)
        : ppdbSheetsConfig.sheetName || 'Pendaftar PPDB';
    const gelombangSheetName =
      typeof body.gelombangSheetName === 'string' && body.gelombangSheetName.trim()
        ? body.gelombangSheetName.trim().slice(0, 100)
        : ppdbSheetsConfig.gelombangSheetName || 'Gelombang PPDB';
    const autoSyncEnabled =
      typeof body.autoSyncEnabled === 'boolean'
        ? body.autoSyncEnabled
        : ppdbSheetsConfig.autoSyncEnabled;
    const appsScriptAutoSync =
      typeof body.appsScriptAutoSync === 'boolean'
        ? body.appsScriptAutoSync
        : ppdbSheetsConfig.appsScriptAutoSync;
    const lastSyncedAt =
      typeof body.lastSyncedAt === 'string'
        ? body.lastSyncedAt.trim().slice(0, 64)
        : ppdbSheetsConfig.lastSyncedAt;

    ppdbSheetsConfig = {
      ...ppdbSheetsConfig,
      spreadsheetId,
      spreadsheetTitle,
      sheetName,
      gelombangSheetName,
      autoSyncEnabled,
      lastSyncedAt,
      appsScriptUrl,
      appsScriptAutoSync,
      lastAppsScriptError: appsScriptUrl ? ppdbSheetsConfig.lastAppsScriptError : undefined,
    };
    atomicWriteJson(PPDB_SHEETS_CONFIG_FILE, ppdbSheetsConfig);
    res.json({ ok: true, sheetsConfig: ppdbSheetsConfig });
  });

  app.post('/api/ppdb/supabase/sync', async (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const session = token ? verifySessionToken(token) : null;
    if (!session || !STAFF_ROLES.includes(session.role)) {
      res.status(401).json({ ok: false, error: 'Akses ditolak. Silakan login sebagai admin/staf.' });
      return;
    }
    if (!isSupabasePpdbConfigured()) {
      res.status(400).json({
        ok: false,
        error:
          'Konfigurasi server SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum diatur pada environment server.',
      });
      return;
    }

    const body = req.body as { direction?: unknown; sourceClientId?: unknown };
    const direction =
      body?.direction === 'pull' || body?.direction === 'two_way' ? body.direction : 'push';
    const sourceClientId =
      typeof body?.sourceClientId === 'string' ? body.sourceClientId : undefined;

    lastLocalPpdbMutationAt = Date.now();

    if (direction === 'push') {
      const [pushPendaftarRes, pushGelombangRes] = await Promise.all([
        upsertPpdbToSupabase(stateStore.data.ppdbPendaftar),
        upsertGelombangToSupabase(stateStore.data.ppdbGelombang),
      ]);
      if (!pushPendaftarRes.ok || !pushGelombangRes.ok) {
        res.status(502).json({
          ok: false,
          error:
            pushPendaftarRes.error ||
            pushGelombangRes.error ||
            'Gagal mengirim seluruh data PPDB ke Supabase.',
        });
        return;
      }
      res.json({
        ok: true,
        direction,
        pushedCount: pushPendaftarRes.count,
        pulledCount: 0,
        gelombangPushedCount: pushGelombangRes.count,
        gelombangPulledCount: 0,
        version: stateStore.version,
        ppdbPendaftar: stateStore.data.ppdbPendaftar,
        ppdbGelombang: stateStore.data.ppdbGelombang,
      });
      return;
    }

    const [pullPendaftarRes, pullGelombangRes] = await Promise.all([
      fetchPpdbFromSupabase(),
      fetchGelombangFromSupabase(),
    ]);
    if (!pullPendaftarRes.ok || !pullGelombangRes.ok) {
      res.status(502).json({
        ok: false,
        error:
          pullPendaftarRes.error ||
          pullGelombangRes.error ||
          'Gagal mengambil data PPDB dari Supabase.',
      });
      return;
    }

    const mergedPendaftar = mergePpdbLists(stateStore.data.ppdbPendaftar, pullPendaftarRes.items);
    const mergedGelombang = mergeGelombangLists(
      stateStore.data.ppdbGelombang,
      pullGelombangRes.items
    );

    let pushedCount = 0;
    let gelombangPushedCount = 0;
    if (direction === 'two_way') {
      const [pushPendaftarRes, pushGelombangRes] = await Promise.all([
        upsertPpdbToSupabase(mergedPendaftar),
        upsertGelombangToSupabase(mergedGelombang),
      ]);
      if (!pushPendaftarRes.ok || !pushGelombangRes.ok) {
        res.status(502).json({
          ok: false,
          error:
            pushPendaftarRes.error ||
            pushGelombangRes.error ||
            'Gagal sinkron dua arah seluruh data PPDB ke Supabase.',
        });
        return;
      }
      pushedCount = pushPendaftarRes.count;
      gelombangPushedCount = pushGelombangRes.count;
    }

    stateStore = {
      version: stateStore.version + 1,
      updatedAt: new Date().toISOString(),
      data: {
        ...stateStore.data,
        ppdbPendaftar: mergedPendaftar,
        ppdbGelombang: mergedGelombang,
      },
    };
    atomicWriteJson(STATE_FILE, stateStore);
    broadcastStateUpdated(sourceClientId);
    triggerAutomaticAppsScriptSync();

    res.json({
      ok: true,
      direction,
      pulledCount: pullPendaftarRes.items.length,
      pushedCount,
      gelombangPulledCount: pullGelombangRes.items.length,
      gelombangPushedCount,
      version: stateStore.version,
      ppdbPendaftar: mergedPendaftar,
      ppdbGelombang: mergedGelombang,
    });
  });

  app.post('/api/ppdb/import', async (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const session = token ? verifySessionToken(token) : null;
    if (!session || !STAFF_ROLES.includes(session.role)) {
      res.status(401).json({ ok: false, error: 'Akses ditolak.' });
      return;
    }

    const body = req.body as {
      items?: unknown;
      gelombangItems?: unknown;
      sourceClientId?: unknown;
    };
    if (!Array.isArray(body?.items)) {
      res.status(400).json({ ok: false, error: 'Daftar pendaftar PPDB tidak valid.' });
      return;
    }

    const validItems: PpdbPendaftar[] = [];
    body.items.slice(0, 1000).forEach((raw, idx) => {
      if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
        const parsed = sanitizePpdbRecord(raw as Record<string, unknown>, idx);
        if (parsed) validItems.push(parsed);
      }
    });

    const validGelombang: PpdbGelombang[] = [];
    if (Array.isArray(body?.gelombangItems)) {
      body.gelombangItems.slice(0, 20).forEach((raw, idx) => {
        if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
          const parsed = sanitizePpdbGelombangRecord(raw as Record<string, unknown>, idx);
          if (parsed) validGelombang.push(parsed);
        }
      });
    }

    const sourceClientId =
      typeof body?.sourceClientId === 'string' ? body.sourceClientId : undefined;
    const merged = mergePpdbLists(stateStore.data.ppdbPendaftar, validItems);
    const mergedGelombang =
      validGelombang.length > 0
        ? mergeGelombangLists(stateStore.data.ppdbGelombang, validGelombang)
        : stateStore.data.ppdbGelombang;

    lastLocalPpdbMutationAt = Date.now();
    stateStore = {
      version: stateStore.version + 1,
      updatedAt: new Date().toISOString(),
      data: {
        ...stateStore.data,
        ppdbPendaftar: merged,
        ppdbGelombang: mergedGelombang,
      },
    };
    atomicWriteJson(STATE_FILE, stateStore);
    broadcastStateUpdated(sourceClientId);
    triggerAutomaticAppsScriptSync();

    let supabaseSynced = false;
    if (isSupabasePpdbConfigured() && (validItems.length > 0 || validGelombang.length > 0)) {
      const [supaRes, supaGelRes] = await Promise.all([
        upsertPpdbToSupabase(merged),
        upsertGelombangToSupabase(mergedGelombang),
      ]);
      supabaseSynced = supaRes.ok && supaGelRes.ok;
    }

    res.json({
      ok: true,
      importedCount: validItems.length,
      gelombangImportedCount: validGelombang.length,
      version: stateStore.version,
      supabaseSynced,
      ppdbPendaftar: merged,
      ppdbGelombang: mergedGelombang,
    });
  });

  app.post('/api/ppdb/appscript/sync', async (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const session = token ? verifySessionToken(token) : null;
    if (!session || !STAFF_ROLES.includes(session.role)) {
      res.status(401).json({ ok: false, error: 'Akses ditolak. Silakan login sebagai admin/staf.' });
      return;
    }

    const body = req.body as {
      action?: unknown;
      appsScriptUrl?: unknown;
      sourceClientId?: unknown;
    };
    const action =
      body?.action === 'ping' ||
      body?.action === 'pull' ||
      body?.action === 'two_way' ||
      body?.action === 'connect_and_push'
        ? body.action
        : 'push';
    const sourceClientId =
      typeof body?.sourceClientId === 'string' ? body.sourceClientId : undefined;

    let targetUrl = ppdbSheetsConfig.appsScriptUrl;
    if (typeof body?.appsScriptUrl === 'string' && body.appsScriptUrl.trim()) {
      const sanitized = sanitizeAppsScriptUrl(body.appsScriptUrl);
      if (!sanitized) {
        res.status(400).json({
          ok: false,
          error:
            'URL Web App Google Apps Script tidak valid. Harus berupa https://script.google.com/macros/s/.../exec',
        });
        return;
      }
      targetUrl = sanitized;
    }

    if (!targetUrl) {
      res.status(400).json({
        ok: false,
        error: 'Tempel URL Web App Google Apps Script terlebih dahulu.',
      });
      return;
    }

    if (action === 'ping' || action === 'connect_and_push') {
      const pingRes = await callAppsScriptWebApp(targetUrl, { action: 'ping' });
      if (!pingRes.ok) {
        ppdbSheetsConfig = {
          ...ppdbSheetsConfig,
          appsScriptUrl: targetUrl,
          lastAppsScriptError: pingRes.error,
        };
        atomicWriteJson(PPDB_SHEETS_CONFIG_FILE, ppdbSheetsConfig);
        res.status(502).json({
          ok: false,
          error: pingRes.error || 'Gagal terhubung ke Google Apps Script.',
          sheetsConfig: ppdbSheetsConfig,
        });
        return;
      }

      ppdbSheetsConfig = {
        ...ppdbSheetsConfig,
        appsScriptUrl: targetUrl,
        appsScriptAutoSync: true,
        spreadsheetTitle: pingRes.spreadsheetTitle || ppdbSheetsConfig.spreadsheetTitle,
        sheetName: pingRes.pendaftarSheetName || ppdbSheetsConfig.sheetName || 'Pendaftar PPDB',
        gelombangSheetName:
          pingRes.gelombangSheetName || ppdbSheetsConfig.gelombangSheetName || 'Gelombang PPDB',
        lastAppsScriptError: undefined,
      };
      atomicWriteJson(PPDB_SHEETS_CONFIG_FILE, ppdbSheetsConfig);

      if (action === 'ping') {
        res.json({
          ok: true,
          action,
          sheetsConfig: ppdbSheetsConfig,
          spreadsheetTitle: ppdbSheetsConfig.spreadsheetTitle,
        });
        return;
      }

      const pushRes = await syncAllPpdbToAppsScript(targetUrl);
      if (!pushRes.ok) {
        res.status(502).json({
          ok: false,
          error: pushRes.error || 'Koneksi berhasil tetapi gagal mengirim data PPDB awal.',
          sheetsConfig: ppdbSheetsConfig,
        });
        return;
      }

      res.json({
        ok: true,
        action,
        updatedPendaftar: pushRes.updatedPendaftar ?? stateStore.data.ppdbPendaftar.length,
        updatedGelombang: pushRes.updatedGelombang ?? stateStore.data.ppdbGelombang.length,
        sheetsConfig: ppdbSheetsConfig,
      });
      return;
    }

    if (action === 'push') {
      const pushRes = await syncAllPpdbToAppsScript(targetUrl);
      if (!pushRes.ok) {
        res.status(502).json({
          ok: false,
          error: pushRes.error || 'Gagal mengirim seluruh data PPDB ke Google Apps Script.',
          sheetsConfig: ppdbSheetsConfig,
        });
        return;
      }
      res.json({
        ok: true,
        action,
        updatedPendaftar: pushRes.updatedPendaftar ?? stateStore.data.ppdbPendaftar.length,
        updatedGelombang: pushRes.updatedGelombang ?? stateStore.data.ppdbGelombang.length,
        sheetsConfig: ppdbSheetsConfig,
      });
      return;
    }

    // action === 'pull' | 'two_way'
    const pullRes = await callAppsScriptWebApp(targetUrl, { action: 'pull' });
    if (!pullRes.ok) {
      ppdbSheetsConfig = {
        ...ppdbSheetsConfig,
        lastAppsScriptError: pullRes.error,
      };
      atomicWriteJson(PPDB_SHEETS_CONFIG_FILE, ppdbSheetsConfig);
      res.status(502).json({
        ok: false,
        error: pullRes.error || 'Gagal menarik data PPDB dari Google Apps Script.',
        sheetsConfig: ppdbSheetsConfig,
      });
      return;
    }

    const parsedPendaftar: PpdbPendaftar[] = [];
    if (Array.isArray(pullRes.pendaftar)) {
      pullRes.pendaftar.slice(0, 1000).forEach((raw, idx) => {
        if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
          const item = sanitizePpdbRecord(raw as Record<string, unknown>, idx);
          if (item) parsedPendaftar.push(item);
        }
      });
    }

    const parsedGelombang: PpdbGelombang[] = [];
    if (Array.isArray(pullRes.gelombang)) {
      pullRes.gelombang.slice(0, 20).forEach((raw, idx) => {
        if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
          const item = sanitizePpdbGelombangRecord(raw as Record<string, unknown>, idx);
          if (item) parsedGelombang.push(item);
        }
      });
    }

    const mergedPendaftar =
      parsedPendaftar.length > 0
        ? mergePpdbLists(stateStore.data.ppdbPendaftar, parsedPendaftar)
        : stateStore.data.ppdbPendaftar;
    const mergedGelombang =
      parsedGelombang.length > 0
        ? mergeGelombangLists(stateStore.data.ppdbGelombang, parsedGelombang)
        : stateStore.data.ppdbGelombang;

    lastLocalPpdbMutationAt = Date.now();
    stateStore = {
      version: stateStore.version + 1,
      updatedAt: new Date().toISOString(),
      data: {
        ...stateStore.data,
        ppdbPendaftar: mergedPendaftar,
        ppdbGelombang: mergedGelombang,
      },
    };
    atomicWriteJson(STATE_FILE, stateStore);
    broadcastStateUpdated(sourceClientId);

    let supabaseSynced = false;
    if (isSupabasePpdbConfigured()) {
      const [supaRes, supaGelRes] = await Promise.all([
        upsertPpdbToSupabase(mergedPendaftar),
        upsertGelombangToSupabase(mergedGelombang),
      ]);
      supabaseSynced = supaRes.ok && supaGelRes.ok;
    }

    let pushedBackPendaftar = 0;
    let pushedBackGelombang = 0;
    const nowIso = new Date().toISOString();
    ppdbSheetsConfig = {
      ...ppdbSheetsConfig,
      appsScriptUrl: targetUrl,
      spreadsheetTitle: pullRes.spreadsheetTitle || ppdbSheetsConfig.spreadsheetTitle,
      lastAppsScriptSyncAt: nowIso,
      lastSyncedAt: nowIso,
      lastAppsScriptError: undefined,
    };
    atomicWriteJson(PPDB_SHEETS_CONFIG_FILE, ppdbSheetsConfig);

    if (action === 'two_way') {
      const pushBackRes = await syncAllPpdbToAppsScript(targetUrl);
      if (pushBackRes.ok) {
        pushedBackPendaftar = pushBackRes.updatedPendaftar ?? mergedPendaftar.length;
        pushedBackGelombang = pushBackRes.updatedGelombang ?? mergedGelombang.length;
      }
    }

    res.json({
      ok: true,
      action,
      pulledPendaftar: parsedPendaftar.length,
      pulledGelombang: parsedGelombang.length,
      updatedPendaftar: pushedBackPendaftar,
      updatedGelombang: pushedBackGelombang,
      supabaseSynced,
      version: stateStore.version,
      ppdbPendaftar: mergedPendaftar,
      ppdbGelombang: mergedGelombang,
      sheetsConfig: ppdbSheetsConfig,
    });
  });

  app.post('/api/ppdb/appscript/pull', (req: Request, res: Response) => {
    const expectedSecret = getAppsScriptSecret();
    if (!expectedSecret) {
      res.status(403).json({
        ok: false,
        error:
          'Atur PPDB_APPSCRIPT_SECRET di Settings -> Secrets server agar menu tarik langsung di Google Sheets aktif.',
      });
      return;
    }
    const candidate =
      typeof req.body?.token === 'string'
        ? req.body.token.trim()
        : extractBearerToken(req) || '';
    if (!verifyAppsScriptWebhookSecret(candidate)) {
      res.status(401).json({ ok: false, error: 'Token sinkronisasi Apps Script tidak valid.' });
      return;
    }

    res.json({
      ok: true,
      pendaftar: stateStore.data.ppdbPendaftar,
      gelombang: stateStore.data.ppdbGelombang,
      syncedAt: new Date().toISOString(),
    });
  });

  app.post('/api/ppdb/appscript/webhook', async (req: Request, res: Response) => {
    const expectedSecret = getAppsScriptSecret();
    if (!expectedSecret) {
      res.status(403).json({
        ok: false,
        error:
          'Atur PPDB_APPSCRIPT_SECRET di Settings -> Secrets server untuk mengaktifkan webhook dari Google Sheets.',
      });
      return;
    }
    const body = req.body as {
      token?: unknown;
      pendaftar?: unknown;
      gelombang?: unknown;
    };
    const candidate =
      typeof body?.token === 'string' ? body.token.trim() : extractBearerToken(req) || '';
    if (!verifyAppsScriptWebhookSecret(candidate)) {
      res.status(401).json({ ok: false, error: 'Token sinkronisasi Apps Script tidak valid.' });
      return;
    }

    const validItems: PpdbPendaftar[] = [];
    if (Array.isArray(body?.pendaftar)) {
      body.pendaftar.slice(0, 1000).forEach((raw, idx) => {
        if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
          const item = sanitizePpdbRecord(raw as Record<string, unknown>, idx);
          if (item) validItems.push(item);
        }
      });
    }

    const validGelombang: PpdbGelombang[] = [];
    if (Array.isArray(body?.gelombang)) {
      body.gelombang.slice(0, 20).forEach((raw, idx) => {
        if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
          const item = sanitizePpdbGelombangRecord(raw as Record<string, unknown>, idx);
          if (item) validGelombang.push(item);
        }
      });
    }

    if (validItems.length === 0 && validGelombang.length === 0) {
      res.status(400).json({ ok: false, error: 'Tidak ada data PPDB valid yang diterima.' });
      return;
    }

    const merged =
      validItems.length > 0
        ? mergePpdbLists(stateStore.data.ppdbPendaftar, validItems)
        : stateStore.data.ppdbPendaftar;
    const mergedGelombang =
      validGelombang.length > 0
        ? mergeGelombangLists(stateStore.data.ppdbGelombang, validGelombang)
        : stateStore.data.ppdbGelombang;

    lastLocalPpdbMutationAt = Date.now();
    stateStore = {
      version: stateStore.version + 1,
      updatedAt: new Date().toISOString(),
      data: {
        ...stateStore.data,
        ppdbPendaftar: merged,
        ppdbGelombang: mergedGelombang,
      },
    };
    atomicWriteJson(STATE_FILE, stateStore);
    broadcastStateUpdated('appscript-webhook');

    if (isSupabasePpdbConfigured()) {
      void Promise.all([
        upsertPpdbToSupabase(merged),
        upsertGelombangToSupabase(mergedGelombang),
      ]).catch(() => {
        // Abaikan kegagalan sinkron latar belakang ke Supabase
      });
    }

    ppdbSheetsConfig = {
      ...ppdbSheetsConfig,
      lastAppsScriptSyncAt: new Date().toISOString(),
      lastAppsScriptError: undefined,
    };
    atomicWriteJson(PPDB_SHEETS_CONFIG_FILE, ppdbSheetsConfig);

    res.json({
      ok: true,
      importedCount: validItems.length,
      gelombangImportedCount: validGelombang.length,
      version: stateStore.version,
    });
  });

  app.post('/api/public/dokumen-download', (req: Request, res: Response) => {
    const id = typeof req.body?.id === 'string' ? req.body.id.trim() : '';
    const sourceClientId =
      typeof req.body?.sourceClientId === 'string' ? req.body.sourceClientId : undefined;
    if (!id) {
      res.status(400).json({ ok: false });
      return;
    }

    const exists = stateStore.data.dokumenList.some((d) => d.id === id);
    if (!exists) {
      res.status(404).json({ ok: false });
      return;
    }

    stateStore = {
      version: stateStore.version + 1,
      updatedAt: new Date().toISOString(),
      data: {
        ...stateStore.data,
        dokumenList: stateStore.data.dokumenList.map((d) =>
          d.id === id ? { ...d, downloads: Number(d.downloads || 0) + 1 } : d
        ),
      },
    };
    atomicWriteJson(STATE_FILE, stateStore);
    broadcastStateUpdated(sourceClientId);
    res.json({ ok: true, version: stateStore.version });
  });

  const ALLOWED_UPLOAD_EXT_META: Record<
    string,
    { mime: string; format: DokumenUnduhanItem['format'] }
  > = {
    '.pdf': { mime: 'application/pdf', format: 'PDF' },
    '.docx': {
      mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      format: 'DOCX',
    },
    '.doc': { mime: 'application/msword', format: 'DOCX' },
    '.xlsx': {
      mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      format: 'XLSX',
    },
    '.xls': { mime: 'application/vnd.ms-excel', format: 'XLSX' },
    '.png': { mime: 'image/png', format: 'PNG' },
    '.jpg': { mime: 'image/jpeg', format: 'JPG' },
    '.jpeg': { mime: 'image/jpeg', format: 'JPG' },
    '.webp': { mime: 'image/webp', format: 'WEBP' },
  };

  const MIME_TO_EXT: Record<string, string> = {
    'application/pdf': '.pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'application/msword': '.doc',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
    'application/vnd.ms-excel': '.xls',
    'image/png': '.png',
    'image/jpeg': '.jpg',
    'image/webp': '.webp',
  };

  const MAX_DOKUMEN_UPLOAD_BYTES = 15 * 1024 * 1024;

  app.post('/api/dokumen/upload', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const session = token ? verifySessionToken(token) : null;
    if (!session || !STAFF_ROLES.includes(session.role)) {
      res.status(401).json({
        ok: false,
        error: 'Akses ditolak. Silakan login sebagai admin untuk mengunggah berkas.',
      });
      return;
    }

    const body = req.body as {
      fileName?: unknown;
      mimeType?: unknown;
      dataBase64?: unknown;
    };

    const rawFileName = typeof body?.fileName === 'string' ? body.fileName.trim() : '';
    const rawMime = typeof body?.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
    const rawData = typeof body?.dataBase64 === 'string' ? body.dataBase64.trim() : '';

    if (!rawFileName || !rawData) {
      res.status(400).json({ ok: false, error: 'Nama berkas dan isi file wajib dikirimkan.' });
      return;
    }

    const baseName = path.basename(rawFileName).replace(/[^\w.\-\s()]/g, '_').slice(0, 140);
    let ext = path.extname(baseName).toLowerCase();
    if (!ALLOWED_UPLOAD_EXT_META[ext] && rawMime && MIME_TO_EXT[rawMime]) {
      ext = MIME_TO_EXT[rawMime];
    }

    const meta = ALLOWED_UPLOAD_EXT_META[ext];
    if (!meta) {
      res.status(400).json({
        ok: false,
        error: 'Format file tidak didukung. Gunakan PDF, DOCX, XLSX, JPG, PNG, atau WebP.',
      });
      return;
    }

    const commaIdx = rawData.indexOf(',');
    const cleanBase64 = rawData.startsWith('data:') && commaIdx !== -1 ? rawData.slice(commaIdx + 1) : rawData;
    let buffer: Buffer;
    try {
      buffer = Buffer.from(cleanBase64, 'base64');
    } catch {
      res.status(400).json({ ok: false, error: 'Data berkas tidak valid.' });
      return;
    }

    if (!buffer || buffer.length === 0) {
      res.status(400).json({ ok: false, error: 'Berkas kosong dan tidak dapat disimpan.' });
      return;
    }
    if (buffer.length > MAX_DOKUMEN_UPLOAD_BYTES) {
      res.status(400).json({
        ok: false,
        error: 'Ukuran berkas melebihi batas maksimum 15 MB.',
      });
      return;
    }

    ensureUploadsDir();
    const storedName = `dok-${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
    const resolvedBase = path.resolve(UPLOADS_DIR);
    const resolvedTarget = path.resolve(resolvedBase, storedName);
    if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
      res.status(400).json({ ok: false, error: 'Lokasi penyimpanan file tidak valid.' });
      return;
    }

    fs.writeFileSync(resolvedTarget, buffer);

    const safeDisplayName = baseName.endsWith(ext) ? baseName : `${baseName}${ext}`;
    res.json({
      ok: true,
      fileUrl: `/api/public/dokumen-file/${storedName}`,
      fileName: safeDisplayName,
      fileSizeBytes: buffer.length,
      format: meta.format,
      mimeType: meta.mime,
    });
  });

  app.get('/api/public/dokumen-file/:storedName', (req: Request, res: Response) => {
    const rawStored = typeof req.params.storedName === 'string' ? req.params.storedName.trim() : '';
    if (!/^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]{2,5}$/.test(rawStored)) {
      res.status(400).json({ ok: false, error: 'Nama file tidak valid.' });
      return;
    }

    const ext = path.extname(rawStored).toLowerCase();
    const meta = ALLOWED_UPLOAD_EXT_META[ext];
    if (!meta) {
      res.status(400).json({ ok: false, error: 'Ekstensi file tidak diizinkan.' });
      return;
    }

    const resolvedBase = path.resolve(UPLOADS_DIR);
    const resolvedTarget = path.resolve(resolvedBase, rawStored);
    if (!resolvedTarget.startsWith(resolvedBase + path.sep) || !fs.existsSync(resolvedTarget)) {
      res.status(404).json({ ok: false, error: 'Berkas tidak ditemukan.' });
      return;
    }

    const expectedUrl = `/api/public/dokumen-file/${rawStored}`;
    const matchedDoc = Array.isArray(stateStore.data.dokumenList)
      ? stateStore.data.dokumenList.find((d) => d.fileUrl === expectedUrl)
      : undefined;
    const requestedName =
      typeof req.query.name === 'string' && req.query.name.trim()
        ? req.query.name.trim()
        : matchedDoc?.fileName || rawStored;
    const cleanDownloadName =
      path
        .basename(requestedName)
        .replace(/[^\w.\-\s()]/g, '_')
        .slice(0, 140) || rawStored;
    const finalDownloadName = cleanDownloadName.toLowerCase().endsWith(ext)
      ? cleanDownloadName
      : `${cleanDownloadName}${ext}`;

    const stat = fs.statSync(resolvedTarget);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Content-Type', meta.mime);
    res.setHeader('Content-Length', String(stat.size));
    const isDownloadAction = req.query.download === '1';
    const dispType = isDownloadAction ? 'attachment' : 'inline';
    res.setHeader(
      'Content-Disposition',
      `${dispType}; filename="${finalDownloadName}"; filename*=UTF-8''${encodeURIComponent(finalDownloadName)}`
    );

    const stream = fs.createReadStream(resolvedTarget);
    stream.on('error', () => {
      if (!res.headersSent) {
        res.status(500).json({ ok: false, error: 'Gagal membaca berkas dari penyimpanan.' });
      } else {
        res.destroy();
      }
    });
    stream.pipe(res);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SIMM full-stack server running on http://0.0.0.0:${PORT}`);
    void runAutomaticSupabasePpdbSync('startup');
    setInterval(() => {
      void runAutomaticSupabasePpdbSync('poll');
    }, 20000);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SIMM server:', err);
  process.exit(1);
});
