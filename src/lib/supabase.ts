import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    supabaseUrl &&
      supabaseAnonKey &&
      supabaseUrl.startsWith('http') &&
      supabaseAnonKey.length > 10
  );
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (!cachedClient && supabaseUrl && supabaseAnonKey) {
    cachedClient = createClient(supabaseUrl, supabaseAnonKey);
  }
  return cachedClient;
}

/**
 * Menyimpan perubahan baris ke tabel Supabase apabila variabel lingkungan sudah dikonfigurasi.
 * Jika belum dikonfigurasi, perubahan tetap tersimpan aman di state aplikasi dan penyimpanan peramban.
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
