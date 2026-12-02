import { createClient, SupabaseClient } from '@supabase/supabase-js';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

const LOCAL_STORAGE_KEY = 'simm_supabase_config';

export const SUPABASE_TABLES = [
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
  'jurnal_mengajar',
] as const;

/**
 * Mengambil konfigurasi Supabase saat ini dari localStorage atau .env
 */
export function getSupabaseConfig(): SupabaseConfig {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SupabaseConfig>;
      if (parsed.url && parsed.anonKey) {
        return {
          url: parsed.url.trim(),
          anonKey: parsed.anonKey.trim(),
        };
      }
    }
  } catch {
    // Abaikan jika localStorage tidak dapat diakses
  }

  const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || '';
  const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || '';

  return {
    url: envUrl.trim(),
    anonKey: envKey.trim(),
  };
}

let cachedClient: SupabaseClient | null = null;
let lastUrl = '';
let lastKey = '';

export function isSupabaseConfigured(): boolean {
  const cfg = getSupabaseConfig();
  return Boolean(
    cfg.url &&
      cfg.anonKey &&
      cfg.url.startsWith('http') &&
      cfg.anonKey.length > 10
  );
}

export function saveSupabaseConfig(cfg: SupabaseConfig): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // Abaikan
  }
  cachedClient = null;
  lastUrl = '';
  lastKey = '';
}

export function clearSupabaseConfig(): void {
  try {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  } catch {
    // Abaikan
  }
  cachedClient = null;
  lastUrl = '';
  lastKey = '';
}

export function getSupabaseClient(): SupabaseClient | null {
  const cfg = getSupabaseConfig();
  if (!cfg.url || !cfg.anonKey || !cfg.url.startsWith('http') || cfg.anonKey.length < 10) {
    return null;
  }

  if (!cachedClient || lastUrl !== cfg.url || lastKey !== cfg.anonKey) {
    cachedClient = createClient(cfg.url, cfg.anonKey);
    lastUrl = cfg.url;
    lastKey = cfg.anonKey;
  }

  return cachedClient;
}

function isMissingTableError(error: { code?: string; message?: string }): boolean {
  const msg = error.message ?? '';
  return (
    error.code === 'PGRST116' ||
    error.code === 'PGRST205' ||
    error.code === '42P01' ||
    msg.includes('relation') ||
    msg.includes('does not exist') ||
    msg.includes('schema cache')
  );
}

/**
 * Menguji koneksi langsung ke Supabase dengan mengukur latensi dan kelengkapan tabel
 */
export async function testSupabaseConnection(
  customConfig?: SupabaseConfig
): Promise<{ ok: boolean; tablesReady: boolean; message: string; latencyMs?: number }> {
  const cfg = customConfig || getSupabaseConfig();
  if (!cfg.url || !cfg.anonKey) {
    return {
      ok: false,
      tablesReady: false,
      message: 'URL Supabase dan Anon Key wajib diisi.',
    };
  }
  if (!cfg.url.startsWith('https://')) {
    return {
      ok: false,
      tablesReady: false,
      message: 'Format Project URL tidak valid (harus diawali https://).',
    };
  }

  const startTime = performance.now();
  try {
    const testClient = createClient(cfg.url, cfg.anonKey);
    const checks = await Promise.all([
      testClient.from('siswa').select('id').limit(1),
      testClient.from('sekolah_info').select('id').limit(1),
      testClient.from('galeri_kegiatan').select('id').limit(1),
    ]);
    const latencyMs = Math.round(performance.now() - startTime);

    const authError = checks.find(
      (c) => c.error && !isMissingTableError(c.error)
    )?.error;

    if (authError) {
      return {
        ok: false,
        tablesReady: false,
        message: `Gagal otentikasi: ${authError.message} (${authError.code || 'Error'})`,
      };
    }

    const missingCount = checks.filter(
      (c) => c.error && isMissingTableError(c.error)
    ).length;

    if (missingCount > 0) {
      return {
        ok: true,
        tablesReady: false,
        message: `Terhubung ke Supabase (${latencyMs} ms), namun tabel database belum lengkap. Silakan salin & jalankan ulang skrip dari tab "Skrip SQL Tabel" di Supabase SQL Editor.`,
        latencyMs,
      };
    }

    return {
      ok: true,
      tablesReady: true,
      message: `Terhubung penuh ke Supabase & seluruh tabel siap! Latensi: ${latencyMs} ms.`,
      latencyMs,
    };
  } catch (err) {
    return {
      ok: false,
      tablesReady: false,
      message: err instanceof Error ? err.message : 'Tidak dapat menghubungi server Supabase.',
    };
  }
}

/**
 * Menyimpan atau memperbarui satu baris data ke Supabase
 */
export async function syncTableRecord(
  table: string,
  record: Record<string, unknown>
): Promise<{ synced: boolean; error?: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return { synced: false };
  }
  try {
    const { error } = await client.from(table).upsert(record, { onConflict: 'id' });
    if (error) {
      return { synced: false, error: error.message };
    }
    return { synced: true };
  } catch (err) {
    return {
      synced: false,
      error: err instanceof Error ? err.message : 'Gagal terhubung ke server Supabase',
    };
  }
}

/**
 * Menyimpan atau memperbarui sekumpulan baris data ke Supabase secara batch
 */
export async function syncTableBatch(
  table: string,
  records: Record<string, unknown>[]
): Promise<{ synced: boolean; error?: string }> {
  if (!records.length) return { synced: true };
  const client = getSupabaseClient();
  if (!client) {
    return { synced: false };
  }
  try {
    const { error } = await client.from(table).upsert(records, { onConflict: 'id' });
    if (error) {
      return { synced: false, error: error.message };
    }
    return { synced: true };
  } catch (err) {
    return {
      synced: false,
      error: err instanceof Error ? err.message : 'Gagal menyinkronkan batch ke Supabase',
    };
  }
}

/**
 * Menghapus baris data dari Supabase
 */
export async function deleteTableRecord(
  table: string,
  id: string
): Promise<{ synced: boolean; error?: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return { synced: false };
  }
  try {
    const { error } = await client.from(table).delete().eq('id', id);
    if (error) {
      return { synced: false, error: error.message };
    }
    return { synced: true };
  } catch (err) {
    return {
      synced: false,
      error: err instanceof Error ? err.message : 'Gagal menghapus data di Supabase',
    };
  }
}

/**
 * Mengambil seluruh data dari seluruh tabel utama Supabase secara paralel
 */
export async function fetchAllFromSupabase(): Promise<{
  success: boolean;
  data?: Record<string, unknown[]>;
  errors?: string[];
  error?: string;
}> {
  const client = getSupabaseClient();
  if (!client) {
    return { success: false, error: 'Supabase belum dikonfigurasi.' };
  }

  const results: Record<string, unknown[]> = {};
  const errors: string[] = [];

  await Promise.all(
    SUPABASE_TABLES.map(async (table) => {
      try {
        const { data, error } = await client.from(table).select('*');
        if (error) {
          errors.push(`${table}: ${error.message}`);
        } else if (data) {
          results[table] = data;
        }
      } catch (err) {
        errors.push(`${table}: ${err instanceof Error ? err.message : 'Gagal'}`);
      }
    })
  );

  if (Object.keys(results).length === 0 && errors.length > 0) {
    return { success: false, errors, error: errors[0] };
  }

  return { success: true, data: results, errors };
}

/**
 * Mengunggah seluruh data lokal saat ini ke cloud database Supabase
 */
export async function uploadAllLocalToSupabase(state: {
  sekolahInfo: unknown;
  siswa: unknown[];
  profiles: unknown[];
  ppdbGelombang: unknown[];
  ppdbPendaftar: unknown[];
  berita: unknown[];
  jadwal: unknown[];
  piketLogs: unknown[];
  nilai: unknown[];
  catatanRapor: unknown[];
  kas: unknown[];
  bukuTamu: unknown[];
  galeriList: unknown[];
  agenda: unknown[];
  prestasiList: unknown[];
  fasilitasList: unknown[];
  karyaList: unknown[];
  dokumenList: unknown[];
  pilarProgramList: unknown[];
  absensi: unknown[];
  guruPengganti: unknown[];
  jurnal: unknown[];
}): Promise<{
  success: boolean;
  stats: Record<string, number>;
  errors: string[];
}> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      success: false,
      stats: {},
      errors: ['Supabase client tidak aktif / kredensial belum diatur.'],
    };
  }

  const tasks: Array<{ table: string; items: unknown[] }> = [
    { table: 'sekolah_info', items: state.sekolahInfo ? [state.sekolahInfo] : [] },
    { table: 'siswa', items: state.siswa },
    { table: 'profiles', items: state.profiles },
    { table: 'ppdb_gelombang', items: state.ppdbGelombang },
    { table: 'ppdb_pendaftar', items: state.ppdbPendaftar },
    { table: 'berita_sekolah', items: state.berita },
    { table: 'jadwal_pelajaran', items: state.jadwal },
    { table: 'piket_log_siswa', items: state.piketLogs },
    { table: 'nilai_siswa', items: state.nilai },
    { table: 'catatan_rapor', items: state.catatanRapor },
    { table: 'kas_administrasi', items: state.kas },
    { table: 'buku_tamu', items: state.bukuTamu },
    { table: 'galeri_kegiatan', items: state.galeriList },
    { table: 'agenda_akademik', items: state.agenda },
    { table: 'prestasi_sekolah', items: state.prestasiList },
    { table: 'fasilitas_sekolah', items: state.fasilitasList },
    { table: 'karya_siswa', items: state.karyaList },
    { table: 'dokumen_unduhan', items: state.dokumenList },
    { table: 'program_pilar', items: state.pilarProgramList },
    { table: 'absensi_harian', items: state.absensi },
    { table: 'guru_pengganti', items: state.guruPengganti },
    { table: 'jurnal_mengajar', items: state.jurnal },
  ];

  const stats: Record<string, number> = {};
  const errors: string[] = [];

  await Promise.all(
    tasks.map(async (t) => {
      if (!t.items || t.items.length === 0) return;
      try {
        const { error } = await client.from(t.table).upsert(t.items, { onConflict: 'id' });
        if (error) {
          errors.push(`${t.table}: ${error.message}`);
        } else {
          stats[t.table] = t.items.length;
        }
      } catch (err) {
        errors.push(`${t.table}: ${err instanceof Error ? err.message : 'Error'}`);
      }
    })
  );

  return {
    success: errors.length === 0,
    stats,
    errors,
  };
}
