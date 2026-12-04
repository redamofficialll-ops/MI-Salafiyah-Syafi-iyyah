import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import type { PpdbGelombang, PpdbPendaftar, PpdbStatus } from '../types/simm';

export const PPDB_SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets';

export const PPDB_SHEET_HEADERS = [
  'ID',
  'No. Registrasi',
  'Tanggal Daftar',
  'Gelombang ID',
  'Nama Lengkap',
  'Jenis Kelamin',
  'Tempat Lahir',
  'Tanggal Lahir',
  'Usia',
  'Asal Sekolah',
  'Nama Ayah Kandung',
  'Nama Ibu Kandung',
  'No. WhatsApp Orang Tua',
  'Alamat Tinggal',
  'Jalur Pilihan',
  'Status Seleksi',
  'Nilai Observasi',
  'Fotokopi Akta Kelahiran',
  'Fotokopi Kartu Keluarga (KK)',
  'Fotokopi KTP Orangtua',
  'Fotokopi Ijazah / Surat Keterangan',
  'Pas Foto 3x4 cm',
  'Bukti Pembayaran (Rp150.000)',
  'Catatan Verifikator',
] as const;

export const PPDB_GELOMBANG_HEADERS = [
  'ID',
  'Kode',
  'Nama Gelombang',
  'Jalur',
  'Tanggal Buka',
  'Tanggal Tutup',
  'Kuota Total',
  'Pendaftar Aktif',
  'Sisa Kuota',
  'Status',
  'Keterangan',
] as const;

export interface GoogleSheetsSession {
  accessToken: string;
  email: string;
  displayName: string;
}

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  title: string;
  sheets: string[];
}

// Token akses Google Sheets disimpan di memori saja (tidak pernah di localStorage)
let inMemorySheetsToken: string | null = null;
let isSigningIn = false;

function getFirebaseAuthInstance() {
  const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  return getAuth(app);
}

export function getInMemoryGoogleSheetsToken(): string | null {
  return inMemorySheetsToken;
}

export function initGoogleSheetsAuthListener(
  onStatusChange: (connected: boolean, email: string) => void
): () => void {
  try {
    const auth = getFirebaseAuthInstance();
    return onAuthStateChanged(auth, (user) => {
      if (user && inMemorySheetsToken) {
        onStatusChange(true, user.email || user.displayName || 'Akun Google Aktif');
      } else if (!isSigningIn) {
        inMemorySheetsToken = null;
        onStatusChange(false, '');
      }
    });
  } catch {
    return () => {};
  }
}

function formatFirebaseAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';
  const host = typeof window !== 'undefined' ? window.location.hostname : '';

  switch (code) {
    case 'auth/popup-blocked':
      return 'Jendela pop-up login Google diblokir oleh browser. Izinkan pop-up untuk situs ini lalu coba lagi.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
    case 'auth/user-cancelled':
      return 'Login Google dibatalkan sebelum selesai. Silakan ulangi dan pilih akun Google Anda.';
    case 'auth/unauthorized-domain':
      return `Domain "${host}" belum terdaftar di Authorized Domains Firebase Auth (${firebaseConfig.projectId}).`;
    case 'auth/operation-not-allowed':
      return 'Provider login Google belum diaktifkan di Firebase Authentication project ini.';
    case 'auth/invalid-api-key':
    case 'auth/app-not-authorized':
      return 'Konfigurasi Firebase Auth untuk login Google tidak sesuai dengan project saat ini.';
    case 'auth/network-request-failed':
      return 'Koneksi internet terputus saat menghubungi layanan login Google.';
    default:
      return err instanceof Error
        ? err.message
        : 'Gagal menghubungkan akun Google untuk Google Sheets.';
  }
}

export async function signInWithGoogleSheets(): Promise<GoogleSheetsSession> {
  const auth = getFirebaseAuthInstance();
  const provider = new GoogleAuthProvider();
  provider.addScope(PPDB_SHEETS_SCOPE);
  provider.setCustomParameters({ prompt: 'select_account' });

  isSigningIn = true;
  try {
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const accessToken = credential?.accessToken ?? null;
    if (!accessToken) {
      throw new Error(
        'Token akses Google Sheets tidak diperoleh. Pastikan pop-up diizinkan dan ulangi login Google.'
      );
    }
    inMemorySheetsToken = accessToken;
    return {
      accessToken,
      email: result.user.email || '',
      displayName: result.user.displayName || result.user.email || 'Pengguna Google',
    };
  } catch (err) {
    throw new Error(formatFirebaseAuthError(err));
  } finally {
    isSigningIn = false;
  }
}

export async function signOutGoogleSheets(): Promise<void> {
  inMemorySheetsToken = null;
  try {
    const auth = getFirebaseAuthInstance();
    await signOut(auth);
  } catch {
    // Abaikan kesalahan sign-out lokal
  }
}

export function extractSpreadsheetId(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return '';
  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (urlMatch?.[1]) {
    return urlMatch[1];
  }
  return trimmed.replace(/[^a-zA-Z0-9_-]/g, '');
}

function escapeSheetTitle(sheetName: string): string {
  return `'${sheetName.replace(/'/g, "''")}'`;
}

async function handleSheetsResponse<T>(res: Response): Promise<T> {
  if (res.status === 401) {
    inMemorySheetsToken = null;
    throw new Error('Sesi Google Sheets kedaluwarsa. Silakan hubungkan ulang akun Google Anda.');
  }
  if (!res.ok) {
    let rawMsg = '';
    try {
      const errJson = (await res.json()) as { error?: { message?: string } };
      if (errJson?.error?.message) {
        rawMsg = errJson.error.message;
      }
    } catch {
      // ignore parse failure
    }
    if (res.status === 403) {
      if (rawMsg.toLowerCase().includes('disabled') || rawMsg.toLowerCase().includes('not been used')) {
        throw new Error(
          'Google Sheets API belum aktif di Google Cloud Project aplikasi ini, atau akun belum memiliki izin.'
        );
      }
      throw new Error(
        'Akses ditolak oleh Google Sheets. Pastikan akun Google Anda memiliki izin Editor pada Spreadsheet ini.'
      );
    }
    if (res.status === 404) {
      throw new Error(
        'Spreadsheet tidak ditemukan. Periksa kembali URL atau ID Google Spreadsheet yang dimasukkan.'
      );
    }
    throw new Error(rawMsg || `Permintaan Google Sheets gagal (HTTP ${res.status}).`);
  }
  return (await res.json()) as T;
}

export async function fetchSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<SpreadsheetMetadata> {
  const cleanId = extractSpreadsheetId(spreadsheetId);
  if (!cleanId) {
    throw new Error('ID atau URL Google Spreadsheet tidak valid.');
  }
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      cleanId
    )}?fields=properties.title,sheets(properties(title))`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  const data = await handleSheetsResponse<{
    properties?: { title?: string };
    sheets?: Array<{ properties?: { title?: string } }>;
  }>(res);

  const sheets = (data.sheets ?? [])
    .map((s) => s.properties?.title)
    .filter((t): t is string => Boolean(t));

  if (sheets.length === 0) {
    throw new Error('Spreadsheet tidak memiliki tab lembar kerja.');
  }

  return {
    spreadsheetId: cleanId,
    title: data.properties?.title || 'Spreadsheet PPDB',
    sheets,
  };
}

export async function createPpdbSpreadsheet(
  accessToken: string,
  madrasahName: string
): Promise<SpreadsheetMetadata> {
  const title = `PPDB ${madrasahName || 'Madrasah'} (2027/2028)`;
  const defaultSheet = 'Pendaftar PPDB';
  const gelombangSheet = 'Gelombang PPDB';

  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title },
      sheets: [
        {
          properties: {
            title: defaultSheet,
            gridProperties: { frozenRowCount: 1 },
          },
        },
        {
          properties: {
            title: gelombangSheet,
            gridProperties: { frozenRowCount: 1 },
          },
        },
      ],
    }),
  });

  const created = await handleSheetsResponse<{
    spreadsheetId: string;
    properties?: { title?: string };
  }>(createRes);

  const pendaftarRange = `${escapeSheetTitle(defaultSheet)}!A1:X1`;
  const gelombangRange = `${escapeSheetTitle(gelombangSheet)}!A1:K1`;

  const [headerRes, gelHeaderRes] = await Promise.all([
    fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        created.spreadsheetId
      )}/values/${encodeURIComponent(pendaftarRange)}?valueInputOption=USER_ENTERED`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          range: pendaftarRange,
          majorDimension: 'ROWS',
          values: [[...PPDB_SHEET_HEADERS]],
        }),
      }
    ),
    fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        created.spreadsheetId
      )}/values/${encodeURIComponent(gelombangRange)}?valueInputOption=USER_ENTERED`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          range: gelombangRange,
          majorDimension: 'ROWS',
          values: [[...PPDB_GELOMBANG_HEADERS]],
        }),
      }
    ),
  ]);
  await handleSheetsResponse(headerRes);
  await handleSheetsResponse(gelHeaderRes);

  return {
    spreadsheetId: created.spreadsheetId,
    title: created.properties?.title || title,
    sheets: [defaultSheet, gelombangSheet],
  };
}

export async function ensureSheetTabExists(
  accessToken: string,
  spreadsheetId: string,
  tabName: string,
  knownSheets?: string[]
): Promise<string[]> {
  const cleanId = extractSpreadsheetId(spreadsheetId);
  const target = tabName.trim() || 'Gelombang PPDB';
  const currentSheets =
    knownSheets ?? (await fetchSpreadsheetMetadata(accessToken, cleanId)).sheets;
  if (currentSheets.includes(target)) {
    return currentSheets;
  }
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(cleanId)}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [
          {
            addSheet: {
              properties: {
                title: target,
                gridProperties: { frozenRowCount: 1 },
              },
            },
          },
        ],
      }),
    }
  );
  await handleSheetsResponse(res);
  return [...currentSheets, target];
}

export async function writePpdbToSheet(
  accessToken: string,
  spreadsheetId: string,
  sheetName: string,
  items: PpdbPendaftar[],
  knownSheets?: string[]
): Promise<{ updatedRows: number; resolvedSheetName: string }> {
  const cleanId = extractSpreadsheetId(spreadsheetId);
  let targetSheet = sheetName.trim();
  const sheetsList = knownSheets ?? (await fetchSpreadsheetMetadata(accessToken, cleanId)).sheets;
  if (!targetSheet || !sheetsList.includes(targetSheet)) {
    targetSheet = sheetsList[0];
  }

  const quotedSheet = escapeSheetTitle(targetSheet);

  const clearRange = `${quotedSheet}!A:X`;
  const clearRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      cleanId
    )}/values/${encodeURIComponent(clearRange)}:clear`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }
  );
  await handleSheetsResponse(clearRes);

  const values: string[][] = [
    [...PPDB_SHEET_HEADERS],
    ...items.map((p) => [
      p.id,
      p.no_registrasi,
      p.tanggal_daftar,
      p.gelombang_id,
      p.nama_lengkap,
      p.jenis_kelamin,
      p.tempat_lahir,
      p.tanggal_lahir,
      p.usia ?? '',
      p.asal_tk_ra,
      p.nama_ayah,
      p.nama_ibu,
      p.no_hp_ortu ? `'${p.no_hp_ortu}` : '',
      p.alamat,
      p.jalur_pilihan,
      p.status_seleksi,
      typeof p.nilai_observasi === 'number' ? String(p.nilai_observasi) : '',
      p.berkas_akta ?? '',
      p.berkas_kk ?? '',
      p.berkas_ktp_ortu ?? '',
      p.berkas_ijazah ?? '',
      p.berkas_foto ?? '',
      p.berkas_bukti_bayar ?? '',
      p.catatan_verifikator ?? '',
    ]),
  ];

  const writeRange = `${quotedSheet}!A1`;
  const putRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      cleanId
    )}/values/${encodeURIComponent(writeRange)}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range: writeRange,
        majorDimension: 'ROWS',
        values,
      }),
    }
  );
  await handleSheetsResponse(putRes);

  return { updatedRows: items.length, resolvedSheetName: targetSheet };
}

export async function writeGelombangToSheet(
  accessToken: string,
  spreadsheetId: string,
  gelombangSheetName: string,
  gelombangList: PpdbGelombang[],
  pendaftarList: PpdbPendaftar[],
  knownSheets?: string[]
): Promise<{ updatedRows: number; resolvedGelombangSheetName: string }> {
  const cleanId = extractSpreadsheetId(spreadsheetId);
  const targetSheet = gelombangSheetName.trim() || 'Gelombang PPDB';
  await ensureSheetTabExists(accessToken, cleanId, targetSheet, knownSheets);

  const quotedSheet = escapeSheetTitle(targetSheet);
  const clearRange = `${quotedSheet}!A:K`;
  const clearRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      cleanId
    )}/values/${encodeURIComponent(clearRange)}:clear`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }
  );
  await handleSheetsResponse(clearRes);

  const values: string[][] = [
    [...PPDB_GELOMBANG_HEADERS],
    ...gelombangList.map((g) => {
      const aktif = pendaftarList.filter(
        (p) => p.gelombang_id === g.id && p.status_seleksi !== 'Ditolak'
      ).length;
      const sisa = Math.max(0, g.kuota_total - aktif);
      return [
        g.id,
        g.kode,
        g.nama,
        g.jalur,
        g.tanggal_buka,
        g.tanggal_tutup,
        String(g.kuota_total),
        String(aktif),
        String(sisa),
        g.status,
        g.keterangan ?? '',
      ];
    }),
  ];

  const writeRange = `${quotedSheet}!A1`;
  const putRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      cleanId
    )}/values/${encodeURIComponent(writeRange)}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range: writeRange,
        majorDimension: 'ROWS',
        values,
      }),
    }
  );
  await handleSheetsResponse(putRes);

  return { updatedRows: gelombangList.length, resolvedGelombangSheetName: targetSheet };
}

export async function writeAllPpdbToSpreadsheet(
  accessToken: string,
  spreadsheetId: string,
  pendaftarSheetName: string,
  gelombangSheetName: string,
  pendaftarList: PpdbPendaftar[],
  gelombangList: PpdbGelombang[]
): Promise<{
  updatedPendaftarRows: number;
  updatedGelombangRows: number;
  resolvedSheetName: string;
  resolvedGelombangSheetName: string;
  sheets: string[];
}> {
  const cleanId = extractSpreadsheetId(spreadsheetId);
  const meta = await fetchSpreadsheetMetadata(accessToken, cleanId);
  const pendaftarRes = await writePpdbToSheet(
    accessToken,
    cleanId,
    pendaftarSheetName,
    pendaftarList,
    meta.sheets
  );
  const updatedTabs = await ensureSheetTabExists(
    accessToken,
    cleanId,
    gelombangSheetName || 'Gelombang PPDB',
    meta.sheets
  );
  const gelombangRes = await writeGelombangToSheet(
    accessToken,
    cleanId,
    gelombangSheetName || 'Gelombang PPDB',
    gelombangList,
    pendaftarList,
    updatedTabs
  );
  return {
    updatedPendaftarRows: pendaftarRes.updatedRows,
    updatedGelombangRows: gelombangRes.updatedRows,
    resolvedSheetName: pendaftarRes.resolvedSheetName,
    resolvedGelombangSheetName: gelombangRes.resolvedGelombangSheetName,
    sheets: updatedTabs,
  };
}

const VALID_PPDB_STATUSES: PpdbStatus[] = [
  'Menunggu Verifikasi',
  'Berkas Lengkap',
  'Diterima',
  'Ditolak',
  'Sudah Masuk Kelas',
];

const VALID_GELOMBANG_STATUSES: Array<PpdbGelombang['status']> = [
  'Dibuka',
  'Akan Datang',
  'Ditutup',
];

function normalizeHeaderKey(header: string): string {
  return header.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
}

export async function readPpdbFromSheet(
  accessToken: string,
  spreadsheetId: string,
  sheetName: string,
  gelombangSheetName = 'Gelombang PPDB'
): Promise<{
  rows: Array<Partial<PpdbPendaftar>>;
  gelombangRows: Array<Partial<PpdbGelombang>>;
  skippedRows: number;
  resolvedSheetName: string;
  resolvedGelombangSheetName?: string;
}> {
  const cleanId = extractSpreadsheetId(spreadsheetId);
  let targetSheet = sheetName.trim();
  const meta = await fetchSpreadsheetMetadata(accessToken, cleanId);
  if (!targetSheet || !meta.sheets.includes(targetSheet)) {
    targetSheet = meta.sheets[0];
  }
  const range = `${escapeSheetTitle(targetSheet)}!A1:X1000`;

  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      cleanId
    )}/values/${encodeURIComponent(range)}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  const payload = await handleSheetsResponse<{ values?: string[][] }>(res);
  const matrix = payload.values ?? [];
  const rows: Array<Partial<PpdbPendaftar>> = [];
  let skippedRows = 0;

  if (matrix.length > 1) {
    const headers = matrix[0].map(normalizeHeaderKey);
    const findCol = (aliases: string[]) => headers.findIndex((h) => aliases.includes(h));

    const idxId = findCol(['id']);
    const idxNoReg = findCol(['noregistrasi', 'noreg', 'nomorregistrasi']);
    const idxTanggalDaftar = findCol(['tanggaldaftar', 'tgldaftar']);
    const idxGelombang = findCol(['gelombangid', 'gelombang']);
    const idxNama = findCol(['namalengkap', 'nama', 'namacalonsiswa']);
    const idxNik = findCol(['nik', 'nomornik']);
    const idxJk = findCol(['jeniskelamin', 'jk']);
    const idxTempatLahir = findCol(['tempatlahir']);
    const idxTanggalLahir = findCol(['tanggallahir', 'tgllahir']);
    const idxUsia = findCol(['usia', 'umur']);
    const idxAsal = findCol(['asalsekolah', 'asaltkra', 'tkra', 'sekolahasal']);
    const idxAyah = findCol(['namaayahkandung', 'namaayah', 'ayah', 'orangtua']);
    const idxIbu = findCol(['namaibukandung', 'namaibu', 'ibu']);
    const idxHp = findCol([
      'nowhatsapporangtua',
      'nomorwhatsapporangtua',
      'nohp',
      'nohportu',
      'whatsapp',
      'telepon',
    ]);
    const idxAlamat = findCol(['alamattinggal', 'alamat']);
    const idxJalur = findCol(['jalurpilihan', 'jalur']);
    const idxStatus = findCol(['statusseleksi', 'status']);
    const idxNilai = findCol(['nilaiobservasi', 'nilai']);
    const idxAkta = findCol(['fotokopiaktakelahiran', 'aktakelahiran', 'berkasakta']);
    const idxKk = findCol(['fotokopikartukeluargakk', 'kartukeluarga', 'berkaskk', 'kk']);
    const idxKtp = findCol(['fotokopiktporangtua', 'ktporangtua', 'berkasktp', 'ktportu']);
    const idxIjazah = findCol([
      'fotokopiijazahsuratketerangan',
      'ijazah',
      'suratketerangan',
      'berkasijazah',
    ]);
    const idxFoto = findCol(['pasfoto3x4cm', 'pasfoto3x4', 'pasfoto', 'berkasfoto']);
    const idxBayar = findCol([
      'buktipembayaranrp150000',
      'buktipembayaran',
      'buktibayar',
      'berkasbuktibayar',
    ]);
    const idxCatatan = findCol(['catatanverifikator', 'catatan']);

    for (let r = 1; r < matrix.length; r++) {
      const row = matrix[r] ?? [];
      const cell = (idx: number) =>
        idx >= 0 && typeof row[idx] === 'string' ? row[idx].trim().replace(/^'/, '') : '';

      const nama_lengkap = cell(idxNama);
      const nik = cell(idxNik) || '-';
      const asal_tk_ra = cell(idxAsal);
      const nama_ayah = cell(idxAyah);
      const no_hp_ortu = cell(idxHp);

      if (!nama_lengkap || !asal_tk_ra || !nama_ayah || !no_hp_ortu) {
        if (row.some((v) => typeof v === 'string' && v.trim() !== '')) {
          skippedRows += 1;
        }
        continue;
      }

      const rawStatus = cell(idxStatus);
      const status_seleksi: PpdbStatus = VALID_PPDB_STATUSES.includes(rawStatus as PpdbStatus)
        ? (rawStatus as PpdbStatus)
        : 'Menunggu Verifikasi';

      const rawJk = cell(idxJk).toUpperCase();
      const jenis_kelamin: 'L' | 'P' = rawJk === 'P' || rawJk.startsWith('PEREMPUAN') ? 'P' : 'L';
      const rawNilai = cell(idxNilai);
      const parsedNilai = rawNilai !== '' && Number.isFinite(Number(rawNilai)) ? Number(rawNilai) : undefined;

      rows.push({
        id: cell(idxId) || undefined,
        no_registrasi: cell(idxNoReg) || undefined,
        tanggal_daftar: cell(idxTanggalDaftar) || undefined,
        gelombang_id: cell(idxGelombang) || 'gel-1',
        nama_lengkap,
        nik,
        jenis_kelamin,
        tempat_lahir: cell(idxTempatLahir) || 'Sleman',
        tanggal_lahir: cell(idxTanggalLahir) || '2020-01-01',
        usia: cell(idxUsia) || undefined,
        asal_tk_ra,
        nama_ayah,
        nama_ibu: cell(idxIbu) || '-',
        no_hp_ortu,
        alamat: cell(idxAlamat) || '-',
        berkas_akta: cell(idxAkta) || undefined,
        berkas_kk: cell(idxKk) || undefined,
        berkas_ktp_ortu: cell(idxKtp) || undefined,
        berkas_ijazah: cell(idxIjazah) || undefined,
        berkas_foto: cell(idxFoto) || undefined,
        berkas_bukti_bayar: cell(idxBayar) || undefined,
        jalur_pilihan: cell(idxJalur) || 'Reguler',
        nilai_observasi: parsedNilai,
        status_seleksi,
        catatan_verifikator: cell(idxCatatan) || undefined,
      });
    }
  }

  // Baca pula tab Gelombang PPDB jika tersedia di Spreadsheet
  const gelombangRows: Array<Partial<PpdbGelombang>> = [];
  const targetGelSheet = meta.sheets.find(
    (s) => s.toLowerCase() === gelombangSheetName.trim().toLowerCase()
  );

  if (targetGelSheet && targetGelSheet !== targetSheet) {
    try {
      const gelRange = `${escapeSheetTitle(targetGelSheet)}!A1:K50`;
      const gelRes = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
          cleanId
        )}/values/${encodeURIComponent(gelRange)}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      if (gelRes.ok) {
        const gelPayload = (await gelRes.json()) as { values?: string[][] };
        const gelMatrix = gelPayload.values ?? [];
        if (gelMatrix.length > 1) {
          const gHeaders = gelMatrix[0].map(normalizeHeaderKey);
          const gCol = (aliases: string[]) => gHeaders.findIndex((h) => aliases.includes(h));
          const iId = gCol(['id']);
          const iKode = gCol(['kode']);
          const iNama = gCol(['namagelombang', 'nama']);
          const iJalur = gCol(['jalur']);
          const iBuka = gCol(['tanggalbuka', 'buka']);
          const iTutup = gCol(['tanggaltutup', 'tutup']);
          const iKuota = gCol(['kuotatotal', 'kuota']);
          const iStatus = gCol(['status']);
          const iKet = gCol(['keterangan']);

          for (let r = 1; r < gelMatrix.length; r++) {
            const row = gelMatrix[r] ?? [];
            const gCell = (idx: number) =>
              idx >= 0 && typeof row[idx] === 'string' ? row[idx].trim() : '';
            const nama = gCell(iNama);
            if (!nama) continue;
            const rawStatus = gCell(iStatus);
            const status = VALID_GELOMBANG_STATUSES.includes(rawStatus as PpdbGelombang['status'])
              ? (rawStatus as PpdbGelombang['status'])
              : undefined;
            const kuotaNum = Number(gCell(iKuota));
            const rawKode = gCell(iKode).toUpperCase();
            const kode =
              rawKode === 'G1' || rawKode === 'G2' || rawKode === 'G3' ? rawKode : undefined;

            gelombangRows.push({
              id: gCell(iId) || undefined,
              kode,
              nama,
              jalur: gCell(iJalur) || undefined,
              tanggal_buka: gCell(iBuka) || undefined,
              tanggal_tutup: gCell(iTutup) || undefined,
              kuota_total: Number.isFinite(kuotaNum) && kuotaNum > 0 ? kuotaNum : undefined,
              status,
              keterangan: gCell(iKet) || undefined,
            });
          }
        }
      }
    } catch {
      // Abaikan kegagalan opsional baca tab Gelombang PPDB
    }
  }

  return {
    rows,
    gelombangRows,
    skippedRows,
    resolvedSheetName: targetSheet,
    resolvedGelombangSheetName: targetGelSheet,
  };
}
