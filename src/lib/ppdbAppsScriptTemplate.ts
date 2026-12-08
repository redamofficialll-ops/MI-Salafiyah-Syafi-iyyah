export interface PpdbAppsScriptTemplateParams {
  appOrigin?: string;
  pendaftarSheetName?: string;
  gelombangSheetName?: string;
  madrasahName?: string;
}

function sanitizeJsString(input: string, fallback: string): string {
  const cleaned = input.replace(/['"\\`\r\n<>]/g, '').trim();
  return cleaned || fallback;
}

export function isValidAppsScriptWebAppUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) {
      return false;
    }
    if (parsed.hostname !== 'script.google.com') {
      return false;
    }
    return parsed.pathname.startsWith('/macros/s/') && parsed.pathname.endsWith('/exec');
  } catch {
    return false;
  }
}

export function buildPpdbAppsScriptCode(params: PpdbAppsScriptTemplateParams = {}): string {
  const appOrigin = sanitizeJsString(params.appOrigin || '', 'https://URL-APLIKASI-ANDA');
  const sheetPendaftar = sanitizeJsString(params.pendaftarSheetName || '', 'Pendaftar SPMB');
  const sheetGelombang = sanitizeJsString(params.gelombangSheetName || '', 'Gelombang SPMB');
  const madrasahName = sanitizeJsString(params.madrasahName || '', 'MI Syafi\'iyah');

  return `/**
 * ============================================================================
 * GOOGLE APPS SCRIPT - SINKRONISASI OTOMATIS SELURUH SPMB (${madrasahName})
 * ============================================================================
 * Petunjuk Pemasangan di Google Spreadsheet:
 * 1. Buka Google Spreadsheet SPMB Anda -> klik menu: Ekstensi -> Apps Script.
 * 2. Hapus seluruh isi editor, tempel script ini, lalu klik Simpan (Ctrl+S).
 * 3. Klik "Terapkan" (Deploy) -> "Deployment baru" (New deployment).
 * 4. Pilih Jenis: "Aplikasi Web" (Web app).
 *    - Jalankan sebagai (Execute as): Saya (Me)
 *    - Yang memiliki akses (Who has access): Siapa saja (Anyone)
 * 5. Klik Terapkan -> Izinkan akses -> Salin "URL Aplikasi Web" (/exec).
 * 6. Tempel URL tersebut di panel Integrasi SPMB aplikasi lalu klik Simpan & Uji.
 * ============================================================================
 */

const SHEET_PENDAFTAR = '${sheetPendaftar}';
const SHEET_GELOMBANG = '${sheetGelombang}';

// Opsional: isi dengan PPDB_APPSCRIPT_SECRET jika Anda mengaturnya di server aplikasi.
// Biarkan kosong ('') jika hanya menggunakan URL deployment Apps Script.
const SYNC_TOKEN = '';

const APP_BASE_URL = '${appOrigin}';

const HEADERS_PENDAFTAR = [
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
];

const HEADERS_GELOMBANG = [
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
];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('SIMM SPMB')
    .addItem('Siapkan Tab & Header SPMB', 'setupPpdbSheets')
    .addSeparator()
    .addItem('Tarik Data Terbaru dari Aplikasi', 'pullFromSimmApp')
    .addItem('Kirim Perubahan ke Aplikasi', 'pushToSimmApp')
    .addToUi();
}

function setupPpdbSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureSheetWithHeaders_(ss, SHEET_PENDAFTAR, HEADERS_PENDAFTAR);
  ensureSheetWithHeaders_(ss, SHEET_GELOMBANG, HEADERS_GELOMBANG);
}

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action) : 'ping';
    const token = (e && e.parameter && e.parameter.token) ? String(e.parameter.token) : '';
    if (SYNC_TOKEN && token !== SYNC_TOKEN) {
      return jsonResponse_({ ok: false, error: 'Token sinkronisasi Apps Script tidak cocok.' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (action === 'pull') {
      return jsonResponse_({
        ok: true,
        spreadsheetTitle: ss.getName(),
        pendaftarSheetName: SHEET_PENDAFTAR,
        gelombangSheetName: SHEET_GELOMBANG,
        pendaftar: readPendaftarSheet_(ss),
        gelombang: readGelombangSheet_(ss),
        syncedAt: new Date().toISOString(),
      });
    }

    return jsonResponse_({
      ok: true,
      service: 'SIMM SPMB Apps Script',
      spreadsheetTitle: ss.getName(),
      pendaftarSheetName: SHEET_PENDAFTAR,
      gelombangSheetName: SHEET_GELOMBANG,
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const payload = JSON.parse(rawBody);
    const token = payload && payload.token ? String(payload.token) : '';
    if (SYNC_TOKEN && token !== SYNC_TOKEN) {
      return jsonResponse_({ ok: false, error: 'Token sinkronisasi Apps Script tidak cocok.' });
    }

    const action = payload && payload.action ? String(payload.action) : 'sync_all';
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    if (action === 'ping') {
      ensureSheetWithHeaders_(ss, SHEET_PENDAFTAR, HEADERS_PENDAFTAR);
      ensureSheetWithHeaders_(ss, SHEET_GELOMBANG, HEADERS_GELOMBANG);
      return jsonResponse_({
        ok: true,
        service: 'SIMM SPMB Apps Script',
        spreadsheetTitle: ss.getName(),
        pendaftarSheetName: SHEET_PENDAFTAR,
        gelombangSheetName: SHEET_GELOMBANG,
        checkedAt: new Date().toISOString(),
      });
    }

    if (action === 'pull') {
      return jsonResponse_({
        ok: true,
        spreadsheetTitle: ss.getName(),
        pendaftarSheetName: SHEET_PENDAFTAR,
        gelombangSheetName: SHEET_GELOMBANG,
        pendaftar: readPendaftarSheet_(ss),
        gelombang: readGelombangSheet_(ss),
        syncedAt: new Date().toISOString(),
      });
    }

    const pendaftarList = Array.isArray(payload.pendaftar) ? payload.pendaftar : [];
    const gelombangList = Array.isArray(payload.gelombang) ? payload.gelombang : [];

    const updatedPendaftar = writePendaftarSheet_(ss, pendaftarList);
    const updatedGelombang = writeGelombangSheet_(ss, gelombangList, pendaftarList);

    return jsonResponse_({
      ok: true,
      spreadsheetTitle: ss.getName(),
      pendaftarSheetName: SHEET_PENDAFTAR,
      gelombangSheetName: SHEET_GELOMBANG,
      updatedPendaftar: updatedPendaftar,
      updatedGelombang: updatedGelombang,
      syncedAt: new Date().toISOString(),
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  } finally {
    lock.releaseLock();
  }
}

function pullFromSimmApp() {
  const ui = SpreadsheetApp.getUi();
  if (!APP_BASE_URL || APP_BASE_URL.indexOf('URL-APLIKASI-ANDA') !== -1) {
    ui.alert('APP_BASE_URL belum diisi URL aplikasi SIMM Anda.');
    return;
  }
  const url = APP_BASE_URL.replace(/\\/+$/, '') + '/api/spmb/appscript/pull';
  const res = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    muteHttpExceptions: true,
    payload: JSON.stringify({ token: SYNC_TOKEN }),
  });
  const json = JSON.parse(res.getContentText() || '{}');
  if (res.getResponseCode() >= 400 || !json.ok) {
    ui.alert('Gagal menarik data: ' + (json.error || ('HTTP ' + res.getResponseCode())));
    return;
  }
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const c1 = writePendaftarSheet_(ss, Array.isArray(json.pendaftar) ? json.pendaftar : []);
  const c2 = writeGelombangSheet_(
    ss,
    Array.isArray(json.gelombang) ? json.gelombang : [],
    Array.isArray(json.pendaftar) ? json.pendaftar : []
  );
  ui.alert('Berhasil sinkron dari aplikasi: ' + c1 + ' pendaftar & ' + c2 + ' gelombang.');
}

function pushToSimmApp() {
  const ui = SpreadsheetApp.getUi();
  if (!APP_BASE_URL || APP_BASE_URL.indexOf('URL-APLIKASI-ANDA') !== -1) {
    ui.alert('APP_BASE_URL belum diisi URL aplikasi SIMM Anda.');
    return;
  }
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const pendaftar = readPendaftarSheet_(ss);
  const gelombang = readGelombangSheet_(ss);
  const url = APP_BASE_URL.replace(/\\/+$/, '') + '/api/spmb/appscript/webhook';
  const res = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    muteHttpExceptions: true,
    payload: JSON.stringify({
      token: SYNC_TOKEN,
      pendaftar: pendaftar,
      gelombang: gelombang,
    }),
  });
  const json = JSON.parse(res.getContentText() || '{}');
  if (res.getResponseCode() >= 400 || !json.ok) {
    ui.alert('Gagal mengirim data ke aplikasi: ' + (json.error || ('HTTP ' + res.getResponseCode())));
    return;
  }
  ui.alert(
    'Berhasil dikirim ke aplikasi SIMM (' +
      (json.importedCount || 0) +
      ' pendaftar & ' +
      (json.gelombangImportedCount || 0) +
      ' gelombang).'
  );
}

function ensureSheetWithHeaders_(ss, sheetName, headers) {
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setValues([headers]);
  headerRange
    .setBackground('#0F2C4A')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold')
    .setVerticalAlignment('middle');
  sheet.setFrozenRows(1);
  return sheet;
}

function writePendaftarSheet_(ss, items) {
  const sheet = ensureSheetWithHeaders_(ss, SHEET_PENDAFTAR, HEADERS_PENDAFTAR);
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, HEADERS_PENDAFTAR.length).clearContent();
  }
  if (!items || items.length === 0) {
    return 0;
  }

  const rows = items.map(function (p) {
    return [
      safeStr_(p.id),
      safeStr_(p.no_registrasi),
      safeStr_(p.tanggal_daftar),
      safeStr_(p.gelombang_id),
      safeStr_(p.nama_lengkap),
      safeStr_(p.jenis_kelamin),
      safeStr_(p.tempat_lahir),
      safeStr_(p.tanggal_lahir),
      safeStr_(p.usia),
      safeStr_(p.asal_tk_ra),
      safeStr_(p.nama_ayah),
      safeStr_(p.nama_ibu),
      safeStr_(p.no_hp_ortu),
      safeStr_(p.alamat),
      safeStr_(p.jalur_pilihan),
      safeStr_(p.status_seleksi),
      p.nilai_observasi !== undefined && p.nilai_observasi !== null && p.nilai_observasi !== ''
        ? Number(p.nilai_observasi)
        : '',
      safeStr_(p.berkas_akta),
      safeStr_(p.berkas_kk),
      safeStr_(p.berkas_ktp_ortu),
      safeStr_(p.berkas_ijazah),
      safeStr_(p.berkas_foto),
      safeStr_(p.berkas_bukti_bayar),
      safeStr_(p.catatan_verifikator),
    ];
  });

  const dataRange = sheet.getRange(2, 1, rows.length, HEADERS_PENDAFTAR.length);
  // Format No. WhatsApp, Tanggal, & ID sebagai Teks agar angka 0 di depan tidak hilang
  sheet.getRange(2, 3, rows.length, 1).setNumberFormat('@');
  sheet.getRange(2, 8, rows.length, 1).setNumberFormat('@');
  sheet.getRange(2, 13, rows.length, 1).setNumberFormat('@');
  dataRange.setValues(rows).setVerticalAlignment('middle');
  sheet.autoResizeColumns(1, HEADERS_PENDAFTAR.length);
  return rows.length;
}

function writeGelombangSheet_(ss, gelombangList, pendaftarList) {
  const sheet = ensureSheetWithHeaders_(ss, SHEET_GELOMBANG, HEADERS_GELOMBANG);
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, HEADERS_GELOMBANG.length).clearContent();
  }
  if (!gelombangList || gelombangList.length === 0) {
    return 0;
  }

  const rows = gelombangList.map(function (g) {
    const aktif = (pendaftarList || []).filter(function (p) {
      return p.gelombang_id === g.id && p.status_seleksi !== 'Ditolak';
    }).length;
    const kuota = Number(g.kuota_total || 0);
    const sisa = Math.max(0, kuota - aktif);
    return [
      safeStr_(g.id),
      safeStr_(g.kode),
      safeStr_(g.nama),
      safeStr_(g.jalur),
      safeStr_(g.tanggal_buka),
      safeStr_(g.tanggal_tutup),
      kuota,
      aktif,
      sisa,
      safeStr_(g.status),
      safeStr_(g.keterangan),
    ];
  });

  const dataRange = sheet.getRange(2, 1, rows.length, HEADERS_GELOMBANG.length);
  sheet.getRange(2, 5, rows.length, 2).setNumberFormat('@');
  dataRange.setValues(rows).setVerticalAlignment('middle');
  sheet.autoResizeColumns(1, HEADERS_GELOMBANG.length);
  return rows.length;
}

function readPendaftarSheet_(ss) {
  const sheet = ss.getSheetByName(SHEET_PENDAFTAR);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const values = sheet.getRange(2, 1, sheet.getLastRow() - 1, HEADERS_PENDAFTAR.length).getDisplayValues();
  const list = [];
  for (let i = 0; i < values.length; i++) {
    const row = values[i];
    const nama = String(row[4] || '').trim();
    const asal = String(row[9] || '').trim();
    const ayah = String(row[10] || '').trim();
    const hp = String(row[12] || '').trim().replace(/^'/, '');
    if (!nama || !asal || !ayah || !hp) continue;
    const rawNilai = String(row[16] || '').trim();
    list.push({
      id: String(row[0] || '').trim() || undefined,
      no_registrasi: String(row[1] || '').trim() || undefined,
      tanggal_daftar: String(row[2] || '').trim() || undefined,
      gelombang_id: String(row[3] || '').trim() || 'gel-1',
      nama_lengkap: nama,
      jenis_kelamin: String(row[5] || '').trim().toUpperCase() === 'P' ? 'P' : 'L',
      tempat_lahir: String(row[6] || '').trim() || 'Sleman',
      tanggal_lahir: String(row[7] || '').trim() || '2020-01-01',
      usia: String(row[8] || '').trim() || undefined,
      asal_tk_ra: asal,
      nama_ayah: ayah,
      nama_ibu: String(row[11] || '').trim() || '-',
      no_hp_ortu: hp,
      alamat: String(row[13] || '').trim() || '-',
      jalur_pilihan: String(row[14] || '').trim() || 'Reguler',
      status_seleksi: String(row[15] || '').trim() || 'Menunggu Verifikasi',
      nilai_observasi: rawNilai !== '' && !isNaN(Number(rawNilai)) ? Number(rawNilai) : undefined,
      berkas_akta: String(row[17] || '').trim() || undefined,
      berkas_kk: String(row[18] || '').trim() || undefined,
      berkas_ktp_ortu: String(row[19] || '').trim() || undefined,
      berkas_ijazah: String(row[20] || '').trim() || undefined,
      berkas_foto: String(row[21] || '').trim() || undefined,
      berkas_bukti_bayar: String(row[22] || '').trim() || undefined,
      catatan_verifikator: String(row[23] || '').trim() || undefined,
    });
  }
  return list;
}

function readGelombangSheet_(ss) {
  const sheet = ss.getSheetByName(SHEET_GELOMBANG);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const values = sheet.getRange(2, 1, sheet.getLastRow() - 1, HEADERS_GELOMBANG.length).getDisplayValues();
  const list = [];
  for (let i = 0; i < values.length; i++) {
    const row = values[i];
    const nama = String(row[2] || '').trim();
    if (!nama) continue;
    list.push({
      id: String(row[0] || '').trim() || undefined,
      kode: String(row[1] || '').trim() || undefined,
      nama: nama,
      jalur: String(row[3] || '').trim() || 'Reguler',
      tanggal_buka: String(row[4] || '').trim() || undefined,
      tanggal_tutup: String(row[5] || '').trim() || undefined,
      kuota_total: Number(row[6] || 28) || 28,
      status: String(row[9] || '').trim() || 'Akan Datang',
      keterangan: String(row[10] || '').trim() || '',
    });
  }
  return list;
}

function safeStr_(val) {
  if (val === null || val === undefined) return '';
  return String(val);
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
`;
}
