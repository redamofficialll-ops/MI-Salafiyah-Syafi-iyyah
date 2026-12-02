export const SIMM_APPS_SCRIPT = `/**
 * ============================================================================
 * GOOGLE APPS SCRIPT CONNECTOR (Code.gs) — SIMM MI AL-FALAH
 * Sinkronisasi 2 Arah Otomatis (Aplikasi <-> Google Spreadsheet) Tanpa Login
 * ============================================================================
 * CARA MEMASANG DI SPREADSHEET YANG SUDAH ANDA BUAT:
 * 1. Buka Google Spreadsheet Anda > klik menu Ekstensi (Extensions) > Apps Script.
 * 2. Hapus seluruh kode bawaan, tempel seluruh kode ini, lalu Simpan (Ctrl+S).
 * 3. (Opsional) Jalankan fungsi "setupAllTablesFromMenu" atau muat ulang
 *    Spreadsheet lalu klik menu "SIMM Al-Falah > Siapkan Semua Tab Database".
 * 4. Klik Terapkan (Deploy) > Deployment baru > pilih Jenis: Aplikasi Web (Web App):
 *    - Deskripsi        : SIMM API 2 Arah
 *    - Jalankan sebagai : Saya (Me)
 *    - Yang memiliki akses : Siapa saja (Anyone)
 * 5. Salin URL Aplikasi Web (https://script.google.com/macros/s/.../exec)
 *    lalu tempel ke menu "Hubungkan Sheets" di aplikasi SIMM.
 * ============================================================================
 */

var SIMM_TABLES_ORDER = [
  'sekolah_info',
  'siswa',
  'profiles',
  'ppdb_gelombang',
  'ppdb_pendaftar',
  'berita_sekolah',
  'jadwal_pelajaran',
  'piket_log_siswa',
  'nilai_siswa',
  'catatan_rapor',
  'kas_administrasi',
  'buku_tamu',
  'galeri_kegiatan',
  'agenda_akademik',
  'prestasi_sekolah',
  'fasilitas_sekolah',
  'karya_siswa',
  'dokumen_unduhan',
  'program_pilar',
  'absensi_harian',
  'guru_pengganti',
  'jurnal_mengajar'
];

function jsonOutput_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getTargetSpreadsheet_(spreadsheetId) {
  if (spreadsheetId && String(spreadsheetId).trim() !== '') {
    return SpreadsheetApp.openById(String(spreadsheetId).trim());
  }
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (!active) {
    throw new Error(
      'Spreadsheet aktif tidak ditemukan. Pasang Code.gs ini di dalam Spreadsheet Anda atau sertakan ID Spreadsheet.'
    );
  }
  return active;
}

/**
 * Menu bantuan langsung di dalam Google Spreadsheet Anda
 */
function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('SIMM Al-Falah')
      .addItem('Siapkan Semua Tab Database (22 Tabel)', 'setupAllTablesFromMenu')
      .addItem('Perbarui Ringkasan & Stempel Sinkron', 'refreshSyncStampFromMenu')
      .addToUi();
  } catch (ignore) {}
}

/**
 * Trigger otomatis saat sel diedit langsung di Google Spreadsheet
 */
function onEdit(e) {
  try {
    var props = PropertiesService.getDocumentProperties();
    var sheetName = e && e.range ? e.range.getSheet().getName() : '';
    var rev = Number(props.getProperty('SIMM_REVISION') || '0') + 1;
    props.setProperty('SIMM_REVISION', String(rev));
    props.setProperty('SIMM_LAST_EDIT_AT', new Date().toISOString());
    if (sheetName) {
      props.setProperty('SIMM_LAST_EDIT_SHEET', sheetName);
    }
  } catch (ignore) {}
}

function setupAllTablesFromMenu() {
  var ss = getTargetSpreadsheet_();
  ensureSheet_(ss, 'Ringkasan_Database');
  for (var i = 0; i < SIMM_TABLES_ORDER.length; i++) {
    ensureSheet_(ss, SIMM_TABLES_ORDER[i]);
  }
  refreshRingkasanCounts_(ss, 'Menu Spreadsheet');
  SpreadsheetApp.flush();
  SpreadsheetApp.getUi().alert(
    'Berhasil! Seluruh 22 tab tabel SIMM + Ringkasan_Database sudah siap di Spreadsheet ini.'
  );
}

function refreshSyncStampFromMenu() {
  var ss = getTargetSpreadsheet_();
  refreshRingkasanCounts_(ss, 'Pembaruan Manual Spreadsheet');
  SpreadsheetApp.flush();
  SpreadsheetApp.getUi().alert('Ringkasan & stempel sinkronisasi berhasil diperbarui.');
}

function normalizeMatrix_(values) {
  if (!values || values.length === 0) return [['(Tidak ada data pada tabel ini)']];
  var maxCols = 0;
  for (var i = 0; i < values.length; i++) {
    if (values[i] && values[i].length > maxCols) {
      maxCols = values[i].length;
    }
  }
  if (maxCols === 0) return [['(Tidak ada data pada tabel ini)']];

  var out = [];
  for (var r = 0; r < values.length; r++) {
    var row = values[r] || [];
    var padded = [];
    for (var c = 0; c < maxCols; c++) {
      var v = c < row.length ? row[c] : '';
      padded.push(v === null || v === undefined ? '' : v);
    }
    out.push(padded);
  }
  return out;
}

function serializeSheetValues_(rawMatrix) {
  var tz = Session.getScriptTimeZone() || 'Asia/Jakarta';
  var out = [];
  for (var r = 0; r < rawMatrix.length; r++) {
    var row = rawMatrix[r];
    var converted = [];
    for (var c = 0; c < row.length; c++) {
      var cell = row[c];
      if (cell instanceof Date) {
        converted.push(Utilities.formatDate(cell, tz, 'yyyy-MM-dd'));
      } else {
        converted.push(cell);
      }
    }
    out.push(converted);
  }
  return out;
}

function ensureSheet_(ss, name) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  return sheet;
}

function writeSheetMatrix_(sheet, values) {
  var matrix = normalizeMatrix_(values);
  sheet.clearContents();
  var range = sheet.getRange(1, 1, matrix.length, matrix[0].length);
  range.setValues(matrix);

  // Rapikan baris header agar mudah dibaca & diedit langsung di Spreadsheet
  var firstCell = String(matrix[0][0] || '');
  if (firstCell && firstCell.indexOf('(Tidak ada data') !== 0 && matrix[0].length > 1) {
    var headerRange = sheet.getRange(1, 1, 1, matrix[0].length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#ecfdf5');
    sheet.setFrozenRows(1);
  }
}

function readTablesValues_(ss, tableList) {
  var tables = tableList && tableList.length > 0 ? tableList : SIMM_TABLES_ORDER;
  var valuesByTable = {};
  for (var i = 0; i < tables.length; i++) {
    var tabName = tables[i];
    var sh = ss.getSheetByName(tabName);
    if (sh && sh.getLastRow() > 0 && sh.getLastColumn() > 0) {
      var rawVals = sh.getDataRange().getValues();
      valuesByTable[tabName] = serializeSheetValues_(rawVals);
    }
  }
  return valuesByTable;
}

function computeTablesSignature_(valuesByTable, tableList) {
  var tables = tableList && tableList.length > 0 ? tableList : SIMM_TABLES_ORDER;
  var ordered = [];
  for (var i = 0; i < tables.length; i++) {
    var key = tables[i];
    if (valuesByTable[key]) {
      ordered.push([key, valuesByTable[key]]);
    }
  }
  var bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.MD5,
    JSON.stringify(ordered),
    Utilities.Charset.UTF_8
  );
  var hex = '';
  for (var b = 0; b < bytes.length; b++) {
    var val = (bytes[b] + 256) % 256;
    var part = val.toString(16);
    if (part.length === 1) hex += '0';
    hex += part;
  }
  return hex;
}

function refreshRingkasanCounts_(ss, sourceLabel) {
  var summarySheet = ensureSheet_(ss, 'Ringkasan_Database');
  var tz = Session.getScriptTimeZone() || 'Asia/Jakarta';
  var nowText = Utilities.formatDate(new Date(), tz, 'dd/MM/yyyy HH:mm:ss');
  var totalRows = 0;
  var rows = [
    ['DATABASE UTAMA SIMM MI AL-FALAH (SINKRON 2 ARAH)'],
    ['Terakhir Disinkronkan', nowText],
    ['Sumber Pembaruan', sourceLabel || 'Sinkronisasi Otomatis'],
    ['Mode Koneksi', 'Apps Script 2 Arah (Tanpa Login Google)'],
    [],
    ['Nama Tabel', 'Jumlah Baris Data', 'Status']
  ];

  for (var i = 0; i < SIMM_TABLES_ORDER.length; i++) {
    var tbl = SIMM_TABLES_ORDER[i];
    var sh = ss.getSheetByName(tbl);
    var count = 0;
    if (sh && sh.getLastRow() > 1) {
      var firstHeader = String(sh.getRange(1, 1).getValue() || '');
      if (firstHeader.indexOf('(Tidak ada data') !== 0) {
        count = sh.getLastRow() - 1;
      }
    }
    totalRows += count;
    rows.push([tbl, count, sh ? 'Tersedia & Sinkron' : 'Belum Dibuat']);
  }

  rows.push([]);
  rows.push(['TOTAL SELURUH BARIS', totalRows, 'Aktif']);
  writeSheetMatrix_(summarySheet, rows);
}

function buildMeta_(ss) {
  var sheets = ss.getSheets();
  var titles = [];
  for (var i = 0; i < sheets.length; i++) {
    titles.push(sheets[i].getName());
  }
  var lastEditAt = '';
  try {
    lastEditAt = PropertiesService.getDocumentProperties().getProperty('SIMM_LAST_EDIT_AT') || '';
  } catch (ignore) {}

  return {
    spreadsheetId: ss.getId(),
    title: ss.getName(),
    spreadsheetUrl: ss.getUrl(),
    sheetTitles: titles,
    lastEditAt: lastEditAt
  };
}

function bumpRevision_(sourceName) {
  try {
    var props = PropertiesService.getDocumentProperties();
    var rev = Number(props.getProperty('SIMM_REVISION') || '0') + 1;
    props.setProperty('SIMM_REVISION', String(rev));
    props.setProperty('SIMM_LAST_EDIT_AT', new Date().toISOString());
    if (sourceName) {
      props.setProperty('SIMM_LAST_EDIT_SHEET', sourceName);
    }
  } catch (ignore) {}
}

function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    var action = params.action || 'ping';
    var ss = getTargetSpreadsheet_(params.spreadsheetId);
    var meta = buildMeta_(ss);

    if (action === 'ping') {
      return jsonOutput_({
        ok: true,
        spreadsheetId: meta.spreadsheetId,
        title: meta.title,
        spreadsheetUrl: meta.spreadsheetUrl,
        sheetTitles: meta.sheetTitles,
        lastEditAt: meta.lastEditAt
      });
    }

    return jsonOutput_({ ok: false, error: 'Gunakan POST untuk aksi: ' + action });
  } catch (err) {
    return jsonOutput_({ ok: false, error: err && err.message ? err.message : String(err) });
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var payload = JSON.parse(raw);
    var action = payload.action || 'ping';
    var ss = getTargetSpreadsheet_(payload.spreadsheetId);
    var tables = payload.tables && payload.tables.length > 0 ? payload.tables : SIMM_TABLES_ORDER;

    if (action === 'ping') {
      var metaPing = buildMeta_(ss);
      return jsonOutput_({
        ok: true,
        spreadsheetId: metaPing.spreadsheetId,
        title: metaPing.title,
        spreadsheetUrl: metaPing.spreadsheetUrl,
        sheetTitles: metaPing.sheetTitles,
        lastEditAt: metaPing.lastEditAt
      });
    }

    if (action === 'fetchAll') {
      var valuesByTable = readTablesValues_(ss, tables);
      var fetchSig = computeTablesSignature_(valuesByTable, tables);
      var metaFetch = buildMeta_(ss);
      return jsonOutput_({
        ok: true,
        spreadsheetId: metaFetch.spreadsheetId,
        title: metaFetch.title,
        spreadsheetUrl: metaFetch.spreadsheetUrl,
        sheetTitles: metaFetch.sheetTitles,
        signature: fetchSig,
        valuesByTable: valuesByTable
      });
    }

    if (action === 'pollSync') {
      var pollValues = readTablesValues_(ss, tables);
      var pollSig = computeTablesSignature_(pollValues, tables);
      if (payload.knownSignature && payload.knownSignature === pollSig) {
        return jsonOutput_({
          ok: true,
          changed: false,
          signature: pollSig
        });
      }
      var metaPoll = buildMeta_(ss);
      return jsonOutput_({
        ok: true,
        changed: true,
        spreadsheetId: metaPoll.spreadsheetId,
        title: metaPoll.title,
        spreadsheetUrl: metaPoll.spreadsheetUrl,
        sheetTitles: metaPoll.sheetTitles,
        signature: pollSig,
        valuesByTable: pollValues
      });
    }

    lock.waitLock(15000);

    if (action === 'initTabs') {
      var reqTabs = payload.tabs || SIMM_TABLES_ORDER;
      for (var t = 0; t < reqTabs.length; t++) {
        ensureSheet_(ss, reqTabs[t]);
      }
      refreshRingkasanCounts_(ss, 'Inisialisasi Tab Tabel');
      SpreadsheetApp.flush();
      var metaInit = buildMeta_(ss);
      return jsonOutput_({
        ok: true,
        spreadsheetId: metaInit.spreadsheetId,
        title: metaInit.title,
        spreadsheetUrl: metaInit.spreadsheetUrl,
        sheetTitles: metaInit.sheetTitles
      });
    }

    if (action === 'syncTable') {
      var targetTable = payload.tableName;
      if (!targetTable) {
        throw new Error('Parameter tableName wajib diisi.');
      }
      var targetSheet = ensureSheet_(ss, targetTable);
      writeSheetMatrix_(targetSheet, payload.values || []);
      bumpRevision_(targetTable);
      SpreadsheetApp.flush();

      var updatedValues = readTablesValues_(ss, tables);
      var updatedSig = computeTablesSignature_(updatedValues, tables);
      return jsonOutput_({
        ok: true,
        tableName: targetTable,
        signature: updatedSig
      });
    }

    if (action === 'syncAll') {
      var tablesValues = payload.tablesValues || {};
      var keys = Object.keys(tablesValues);
      for (var k = 0; k < keys.length; k++) {
        var key = keys[k];
        var tblSheet = ensureSheet_(ss, key);
        writeSheetMatrix_(tblSheet, tablesValues[key]);
      }
      if (payload.summaryTitle && payload.summaryValues) {
        var summarySheet = ensureSheet_(ss, payload.summaryTitle);
        writeSheetMatrix_(summarySheet, payload.summaryValues);
      } else {
        refreshRingkasanCounts_(ss, 'Unggah Penuh Aplikasi');
      }
      bumpRevision_('syncAll');
      SpreadsheetApp.flush();

      var allValues = readTablesValues_(ss, tables);
      var allSig = computeTablesSignature_(allValues, tables);
      var metaSync = buildMeta_(ss);
      return jsonOutput_({
        ok: true,
        spreadsheetId: metaSync.spreadsheetId,
        title: metaSync.title,
        spreadsheetUrl: metaSync.spreadsheetUrl,
        sheetTitles: metaSync.sheetTitles,
        signature: allSig
      });
    }

    return jsonOutput_({ ok: false, error: 'Aksi tidak dikenal: ' + action });
  } catch (err) {
    return jsonOutput_({ ok: false, error: err && err.message ? err.message : String(err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (ignore) {}
  }
}
`;
