/**
 * Skrip DDL SQL Lengkap untuk Supabase PostgreSQL Database.
 * Seluruh nama kolom disesuaikan 100% dengan struktur data aplikasi SIMM MI Al-Falah.
 */
export const SUPABASE_SQL_DDL = `-- ====================================================================
-- SKRIP SETUP DATABASE SUPABASE POSTGRESQL UNTUK SIMM MI AL-FALAH
-- Salin dan jalankan seluruh query ini di Supabase:
-- Dashboard Supabase > SQL Editor > New Query > Paste & Run
-- ====================================================================

-- 1. Tabel Informasi & Profil Madrasah
CREATE TABLE IF NOT EXISTS sekolah_info (
  id TEXT PRIMARY KEY,
  nama_madrasah TEXT NOT NULL,
  nsm TEXT,
  npsn TEXT,
  akreditasi TEXT,
  alamat TEXT,
  telepon TEXT,
  email TEXT,
  website TEXT,
  kepala_madrasah TEXT,
  nip_kepala TEXT,
  visi TEXT,
  misi JSONB DEFAULT '[]'::jsonb,
  tagline TEXT,
  hero_image TEXT,
  kepala_image TEXT,
  yayasan TEXT,
  sambutan TEXT,
  sejarah TEXT,
  hero_eyebrow TEXT,
  hero_headline TEXT,
  hero_subheadline TEXT,
  logo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabel Siswa
CREATE TABLE IF NOT EXISTS siswa (
  id TEXT PRIMARY KEY,
  nis TEXT NOT NULL,
  nisn TEXT,
  nama_lengkap TEXT NOT NULL,
  jenis_kelamin TEXT NOT NULL,
  tempat_lahir TEXT,
  tanggal_lahir TEXT,
  kelas_id TEXT,
  nama_ayah TEXT,
  nama_ibu TEXT,
  no_hp_ortu TEXT,
  alamat TEXT,
  status_aktif TEXT DEFAULT 'Aktif',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabel Profil GTK (Guru & Tenaga Kependidikan)
CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,
  nama TEXT NOT NULL,
  nip_nuptk TEXT,
  peran TEXT NOT NULL,
  jabatan TEXT,
  no_hp TEXT,
  email TEXT,
  status_kehadiran_hari_ini TEXT DEFAULT 'Hadir',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Tabel Gelombang PPDB
CREATE TABLE IF NOT EXISTS ppdb_gelombang (
  id TEXT PRIMARY KEY,
  kode TEXT NOT NULL,
  nama TEXT NOT NULL,
  jalur TEXT NOT NULL,
  tanggal_buka TEXT NOT NULL,
  tanggal_tutup TEXT NOT NULL,
  kuota_total INT NOT NULL,
  status TEXT NOT NULL,
  keterangan TEXT,
  gambar TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Tabel Calon Siswa / Pendaftar PPDB
CREATE TABLE IF NOT EXISTS ppdb_pendaftar (
  id TEXT PRIMARY KEY,
  no_registrasi TEXT NOT NULL,
  gelombang_id TEXT NOT NULL,
  nama_lengkap TEXT NOT NULL,
  nik TEXT,
  jenis_kelamin TEXT NOT NULL,
  tempat_lahir TEXT,
  tanggal_lahir TEXT,
  asal_tk_ra TEXT,
  nama_ayah TEXT,
  nama_ibu TEXT,
  no_hp_ortu TEXT,
  alamat TEXT,
  berkas_akta TEXT,
  berkas_kk TEXT,
  berkas_foto TEXT,
  jalur_pilihan TEXT NOT NULL,
  nilai_observasi INT,
  status_seleksi TEXT DEFAULT 'Menunggu Verifikasi',
  catatan_verifikator TEXT,
  tanggal_daftar TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Tabel Berita Sekolah & Website
CREATE TABLE IF NOT EXISTS berita_sekolah (
  id TEXT PRIMARY KEY,
  judul TEXT NOT NULL,
  kategori TEXT NOT NULL,
  tanggal TEXT NOT NULL,
  penulis TEXT,
  ringkasan TEXT,
  isi TEXT NOT NULL,
  gambar_url TEXT,
  dipublikasikan BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Tabel Jadwal Pelajaran
CREATE TABLE IF NOT EXISTS jadwal_pelajaran (
  id TEXT PRIMARY KEY,
  kelas_id TEXT NOT NULL,
  hari TEXT NOT NULL,
  jam_ke INT NOT NULL,
  waktu TEXT NOT NULL,
  mapel_id TEXT NOT NULL,
  guru_id TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Tabel Laporan Piket Harian
CREATE TABLE IF NOT EXISTS piket_log_siswa (
  id TEXT PRIMARY KEY,
  tanggal TEXT NOT NULL,
  siswa_id TEXT NOT NULL,
  kelas_id TEXT NOT NULL,
  jenis_kejadian TEXT NOT NULL,
  waktu TEXT,
  keterangan TEXT,
  tindakan TEXT,
  petugas_piket TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Tabel Penilaian Akademik Siswa
CREATE TABLE IF NOT EXISTS nilai_siswa (
  id TEXT PRIMARY KEY,
  siswa_id TEXT NOT NULL,
  kelas_id TEXT NOT NULL,
  mapel_id TEXT NOT NULL,
  tahun_ajaran_id TEXT NOT NULL,
  nilai_harian INT DEFAULT 0,
  nilai_pts INT DEFAULT 0,
  nilai_pas INT DEFAULT 0,
  nilai_akhir INT DEFAULT 0,
  predikat TEXT,
  deskripsi TEXT,
  status_kirim TEXT DEFAULT 'Draf',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Tabel Catatan Rapor & Ekstrakurikuler
CREATE TABLE IF NOT EXISTS catatan_rapor (
  id TEXT PRIMARY KEY,
  siswa_id TEXT NOT NULL,
  kelas_id TEXT NOT NULL,
  tahun_ajaran_id TEXT NOT NULL,
  catatan_wali_kelas TEXT,
  ekstrakurikuler JSONB DEFAULT '[]'::jsonb,
  peringkat_kelas INT,
  keputusan_kenaikan TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Tabel Kas & Transaksi Administrasi
CREATE TABLE IF NOT EXISTS kas_administrasi (
  id TEXT PRIMARY KEY,
  tanggal TEXT NOT NULL,
  uraian TEXT NOT NULL,
  kategori TEXT NOT NULL,
  nominal BIGINT NOT NULL,
  penanggung_jawab TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. Tabel Buku Tamu Elektronik
CREATE TABLE IF NOT EXISTS buku_tamu (
  id TEXT PRIMARY KEY,
  tanggal TEXT NOT NULL,
  waktu TEXT,
  nama_tamu TEXT NOT NULL,
  instansi TEXT,
  keperluan TEXT NOT NULL,
  bertemu_dengan TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. Tabel Galeri Kegiatan
CREATE TABLE IF NOT EXISTS galeri_kegiatan (
  id TEXT PRIMARY KEY,
  judul TEXT NOT NULL,
  kegiatan TEXT,
  kategori TEXT NOT NULL,
  tanggal TEXT,
  gambar TEXT NOT NULL,
  deskripsi TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. Tabel Agenda Akademik
CREATE TABLE IF NOT EXISTS agenda_akademik (
  id TEXT PRIMARY KEY,
  tanggal TEXT NOT NULL,
  judul TEXT NOT NULL,
  keterangan TEXT,
  lokasi TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. Tabel Prestasi Sekolah & Siswa
CREATE TABLE IF NOT EXISTS prestasi_sekolah (
  id TEXT PRIMARY KEY,
  kategori TEXT NOT NULL,
  peringkat TEXT NOT NULL,
  tingkat TEXT NOT NULL,
  tahun TEXT NOT NULL,
  judul TEXT NOT NULL,
  peraih TEXT,
  pembimbing TEXT,
  deskripsi TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 16. Tabel Fasilitas Madrasah
CREATE TABLE IF NOT EXISTS fasilitas_sekolah (
  id TEXT PRIMARY KEY,
  kategori TEXT NOT NULL,
  kelompok TEXT NOT NULL,
  nama TEXT NOT NULL,
  deskripsi TEXT,
  sorotan TEXT,
  kapasitas TEXT,
  gambar TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 17. Tabel Karya Siswa
CREATE TABLE IF NOT EXISTS karya_siswa (
  id TEXT PRIMARY KEY,
  kategori TEXT NOT NULL,
  periode TEXT,
  judul TEXT NOT NULL,
  sorotan TEXT,
  deskripsi TEXT,
  penyusun TEXT,
  pembimbing TEXT,
  "kataKunci" TEXT,
  "iconKey" TEXT,
  "detailLengkap" TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 18. Tabel Dokumen Unduhan Publik
CREATE TABLE IF NOT EXISTS dokumen_unduhan (
  id TEXT PRIMARY KEY,
  nama TEXT NOT NULL,
  kategori TEXT NOT NULL,
  ukuran TEXT,
  format TEXT NOT NULL,
  tanggal TEXT,
  deskripsi TEXT,
  downloads INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 19. Tabel Program Pilar Madrasah
CREATE TABLE IF NOT EXISTS program_pilar (
  id TEXT PRIMARY KEY,
  nomor TEXT NOT NULL,
  judul TEXT NOT NULL,
  deskripsi TEXT,
  highlights TEXT,
  "iconKey" TEXT,
  "kategoriTarget" TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 20. Tabel Absensi Harian Siswa
CREATE TABLE IF NOT EXISTS absensi_harian (
  id TEXT PRIMARY KEY,
  tanggal TEXT NOT NULL,
  siswa_id TEXT NOT NULL,
  kelas_id TEXT NOT NULL,
  status TEXT NOT NULL,
  catatan TEXT,
  sumber TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 21. Tabel Penugasan Guru Pengganti
CREATE TABLE IF NOT EXISTS guru_pengganti (
  id TEXT PRIMARY KEY,
  tanggal TEXT NOT NULL,
  guru_berhalangan TEXT NOT NULL,
  guru_pengganti TEXT NOT NULL,
  kelas_id TEXT NOT NULL,
  mapel_nama TEXT NOT NULL,
  jam_ke TEXT,
  tugas_materi TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 22. Tabel Jurnal Mengajar Harian
CREATE TABLE IF NOT EXISTS jurnal_mengajar (
  id TEXT PRIMARY KEY,
  tanggal TEXT NOT NULL,
  kelas_id TEXT NOT NULL,
  mapel_id TEXT NOT NULL,
  guru_id TEXT NOT NULL,
  materi_pokok TEXT NOT NULL,
  catatan_kegiatan TEXT,
  siswa_hadir INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================================================
-- MIGRASI AMAN JIKA TABEL SUDAH PERNAH DIBUAT DENGAN VERSI LAMA
-- ====================================================================
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS nama TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS nip_nuptk TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS status_kehadiran_hari_ini TEXT DEFAULT 'Hadir';

ALTER TABLE ppdb_pendaftar ADD COLUMN IF NOT EXISTS berkas_foto TEXT;
ALTER TABLE ppdb_pendaftar ADD COLUMN IF NOT EXISTS nilai_observasi INT;
ALTER TABLE ppdb_pendaftar ADD COLUMN IF NOT EXISTS catatan_verifikator TEXT;
ALTER TABLE ppdb_pendaftar ADD COLUMN IF NOT EXISTS tanggal_daftar TEXT;

ALTER TABLE berita_sekolah ADD COLUMN IF NOT EXISTS isi TEXT;
ALTER TABLE berita_sekolah ADD COLUMN IF NOT EXISTS gambar_url TEXT;
ALTER TABLE berita_sekolah ADD COLUMN IF NOT EXISTS dipublikasikan BOOLEAN DEFAULT TRUE;

ALTER TABLE piket_log_siswa ADD COLUMN IF NOT EXISTS jenis_kejadian TEXT;
ALTER TABLE piket_log_siswa ADD COLUMN IF NOT EXISTS waktu TEXT;
ALTER TABLE piket_log_siswa ADD COLUMN IF NOT EXISTS petugas_piket TEXT;

ALTER TABLE nilai_siswa ADD COLUMN IF NOT EXISTS tahun_ajaran_id TEXT;
ALTER TABLE nilai_siswa ADD COLUMN IF NOT EXISTS nilai_harian INT DEFAULT 0;
ALTER TABLE nilai_siswa ADD COLUMN IF NOT EXISTS nilai_pts INT DEFAULT 0;
ALTER TABLE nilai_siswa ADD COLUMN IF NOT EXISTS nilai_pas INT DEFAULT 0;
ALTER TABLE nilai_siswa ADD COLUMN IF NOT EXISTS deskripsi TEXT;
ALTER TABLE nilai_siswa ADD COLUMN IF NOT EXISTS status_kirim TEXT DEFAULT 'Draf';

ALTER TABLE catatan_rapor ADD COLUMN IF NOT EXISTS tahun_ajaran_id TEXT;
ALTER TABLE catatan_rapor ADD COLUMN IF NOT EXISTS ekstrakurikuler JSONB DEFAULT '[]'::jsonb;
ALTER TABLE catatan_rapor ADD COLUMN IF NOT EXISTS peringkat_kelas INT;
ALTER TABLE catatan_rapor ADD COLUMN IF NOT EXISTS keputusan_kenaikan TEXT;

ALTER TABLE kas_administrasi ADD COLUMN IF NOT EXISTS nominal BIGINT;
ALTER TABLE buku_tamu ADD COLUMN IF NOT EXISTS waktu TEXT;
ALTER TABLE buku_tamu ADD COLUMN IF NOT EXISTS keperluan TEXT;

ALTER TABLE galeri_kegiatan ADD COLUMN IF NOT EXISTS kegiatan TEXT;
ALTER TABLE galeri_kegiatan ADD COLUMN IF NOT EXISTS gambar TEXT;
ALTER TABLE galeri_kegiatan ADD COLUMN IF NOT EXISTS deskripsi TEXT;

-- Longgarkan NOT NULL pada kolom versi lama yang tidak lagi dipakai
DO $$
DECLARE
  stmt text;
  legacy_stmts text[] := ARRAY[
    'ALTER TABLE profiles ALTER COLUMN nama_lengkap DROP NOT NULL',
    'ALTER TABLE berita_sekolah ALTER COLUMN konten DROP NOT NULL',
    'ALTER TABLE piket_log_siswa ALTER COLUMN tipe DROP NOT NULL',
    'ALTER TABLE nilai_siswa ALTER COLUMN semester DROP NOT NULL',
    'ALTER TABLE catatan_rapor ALTER COLUMN semester DROP NOT NULL',
    'ALTER TABLE kas_administrasi ALTER COLUMN jenis DROP NOT NULL',
    'ALTER TABLE kas_administrasi ALTER COLUMN jumlah DROP NOT NULL',
    'ALTER TABLE buku_tamu ALTER COLUMN tujuan DROP NOT NULL',
    'ALTER TABLE galeri_kegiatan ALTER COLUMN url DROP NOT NULL'
  ];
BEGIN
  FOREACH stmt IN ARRAY legacy_stmts LOOP
    BEGIN
      EXECUTE stmt;
    EXCEPTION WHEN undefined_column OR undefined_table THEN
      NULL;
    END;
  END LOOP;
END $$;

-- ====================================================================
-- AKTIFKAN AKSES ROW LEVEL SECURITY (RLS) & IZINKAN AKSES ANON
-- ====================================================================

DO $$
DECLARE
  t text;
  tables text[] := ARRAY[
    'sekolah_info', 'siswa', 'profiles', 'ppdb_gelombang', 'ppdb_pendaftar',
    'berita_sekolah', 'jadwal_pelajaran', 'piket_log_siswa',
    'nilai_siswa', 'catatan_rapor', 'kas_administrasi', 'buku_tamu',
    'galeri_kegiatan', 'agenda_akademik', 'prestasi_sekolah',
    'fasilitas_sekolah', 'karya_siswa', 'dokumen_unduhan',
    'program_pilar', 'absensi_harian', 'guru_pengganti', 'jurnal_mengajar'
  ];
BEGIN
  FOREACH t IN ARRAY tables LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', t);
    EXECUTE format('DROP POLICY IF EXISTS "Public Akses Penuh" ON %I;', t);
    EXECUTE format('CREATE POLICY "Public Akses Penuh" ON %I FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);', t);
  END LOOP;
END $$;
`;
