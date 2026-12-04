-- Skema Supabase KHUSUS Seluruh Bagian PPDB (ppdb_pendaftar & ppdb_gelombang)
-- Modul lain (Profil Madrasah, Berita, Akademik, Siswa, GTK, Jadwal, Nilai, Kas)
-- tidak terhubung ke Supabase dan tetap berjalan mandiri di server aplikasi.

create table if not exists public.ppdb_pendaftar (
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

create index if not exists idx_ppdb_pendaftar_no_reg
  on public.ppdb_pendaftar (no_registrasi);

create index if not exists idx_ppdb_pendaftar_nik
  on public.ppdb_pendaftar (nik);

alter table public.ppdb_pendaftar enable row level security;

-- Hanya izinkan penyisipan publik jika memakai anon key;
-- pembacaan & pembaruan status dikelola aman oleh server menggunakan SUPABASE_SERVICE_ROLE_KEY.
drop policy if exists "ppdb_public_insert_only" on public.ppdb_pendaftar;
create policy "ppdb_public_insert_only"
  on public.ppdb_pendaftar
  for insert
  to anon, authenticated
  with check (status_seleksi = 'Menunggu Verifikasi');

-- Tabel Gelombang PPDB (G1, G2, G3: Jadwal, Kuota, Jalur, Status, Poster)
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
  on public.ppdb_gelombang
  for select
  to anon, authenticated
  using (true);
