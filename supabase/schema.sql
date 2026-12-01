-- Skema Database PostgreSQL / Supabase untuk SIMM Madrasah Ibtidaiyah Terpadu
-- Jalankan skrip ini di SQL Editor Supabase apabila ingin menghubungkan database awan.

create table if not exists public.sekolah_info (
  id text primary key,
  nama_madrasah text not null,
  nsm text not null,
  npsn text not null,
  akreditasi text not null,
  alamat text not null,
  telepon text not null,
  email text not null,
  website text,
  kepala_madrasah text not null,
  nip_kepala text,
  visi text not null,
  misi jsonb not null default '[]'::jsonb,
  tagline text,
  hero_image text,
  kepala_image text
);

create table if not exists public.berita_sekolah (
  id text primary key,
  judul text not null,
  kategori text not null,
  tanggal date not null,
  penulis text not null,
  ringkasan text not null,
  isi text not null,
  gambar_url text,
  dipublikasikan boolean not null default true
);

create table if not exists public.ppdb_gelombang (
  id text primary key,
  kode text not null,
  nama text not null,
  jalur text not null,
  tanggal_buka date not null,
  tanggal_tutup date not null,
  kuota_total integer not null,
  status text not null,
  keterangan text
);

create table if not exists public.ppdb_pendaftar (
  id text primary key,
  no_registrasi text unique not null,
  gelombang_id text references public.ppdb_gelombang(id),
  nama_lengkap text not null,
  nik text not null,
  jenis_kelamin text not null,
  tempat_lahir text not null,
  tanggal_lahir date not null,
  asal_tk_ra text not null,
  nama_ayah text not null,
  nama_ibu text not null,
  no_hp_ortu text not null,
  alamat text not null,
  berkas_akta text,
  berkas_kk text,
  berkas_foto text,
  jalur_pilihan text not null,
  nilai_observasi integer,
  status_seleksi text not null default 'Menunggu Verifikasi',
  catatan_verifikator text,
  tanggal_daftar date not null
);

create table if not exists public.profiles (
  id text primary key,
  nama text not null,
  nip_nuptk text not null,
  peran text not null,
  jabatan text not null,
  no_hp text,
  email text,
  status_kehadiran_hari_ini text not null default 'Hadir'
);

create table if not exists public.tahun_ajaran (
  id text primary key,
  tahun text not null,
  semester text not null,
  aktif boolean not null default false
);

create table if not exists public.kelas (
  id text primary key,
  nama_kelas text not null,
  tingkat integer not null,
  wali_kelas_id text references public.profiles(id),
  kapasitas integer not null default 28
);

create table if not exists public.siswa (
  id text primary key,
  nis text unique not null,
  nisn text,
  nama_lengkap text not null,
  jenis_kelamin text not null,
  tempat_lahir text not null,
  tanggal_lahir date not null,
  kelas_id text references public.kelas(id),
  nama_ayah text not null,
  nama_ibu text not null,
  no_hp_ortu text not null,
  alamat text not null,
  status_aktif text not null default 'Aktif'
);

create table if not exists public.mata_pelajaran (
  id text primary key,
  kode text not null,
  nama_mapel text not null,
  kelompok text not null,
  kkm integer not null default 75,
  guru_pengampu_id text references public.profiles(id)
);

create table if not exists public.jadwal_pelajaran (
  id text primary key,
  kelas_id text references public.kelas(id),
  hari text not null,
  jam_ke integer not null,
  waktu text not null,
  mapel_id text references public.mata_pelajaran(id),
  guru_id text references public.profiles(id)
);

create table if not exists public.piket_log_siswa (
  id text primary key,
  tanggal date not null,
  siswa_id text references public.siswa(id),
  kelas_id text references public.kelas(id),
  jenis_kejadian text not null,
  waktu text not null,
  keterangan text not null,
  tindakan text not null,
  petugas_piket text not null
);

create table if not exists public.absensi_harian (
  id text primary key,
  tanggal date not null,
  siswa_id text references public.siswa(id),
  kelas_id text references public.kelas(id),
  status text not null,
  catatan text,
  sumber text not null default 'Wali Kelas'
);

create table if not exists public.nilai_siswa (
  id text primary key,
  siswa_id text references public.siswa(id),
  kelas_id text references public.kelas(id),
  mapel_id text references public.mata_pelajaran(id),
  tahun_ajaran_id text references public.tahun_ajaran(id),
  nilai_harian numeric not null,
  nilai_pts numeric not null,
  nilai_pas numeric not null,
  nilai_akhir numeric not null,
  predikat text not null,
  deskripsi text,
  status_kirim text not null default 'Draf'
);

create table if not exists public.catatan_rapor (
  id text primary key,
  siswa_id text references public.siswa(id),
  kelas_id text references public.kelas(id),
  tahun_ajaran_id text references public.tahun_ajaran(id),
  catatan_wali_kelas text,
  ekstrakurikuler jsonb not null default '[]'::jsonb,
  peringkat_kelas integer,
  keputusan_kenaikan text
);
