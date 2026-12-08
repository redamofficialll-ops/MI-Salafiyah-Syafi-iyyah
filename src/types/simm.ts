export type RoleId =
  | 'publik'
  | 'spmb'
  | 'login'
  | 'kepala_sekolah'
  | 'tata_usaha'
  | 'guru_piket'
  | 'wali_kelas'
  | 'guru_mapel'
  | 'orang_tua'
  | 'siswa';

export type AdminMenuKey =
  | 'profil'
  | 'guru'
  | 'berita'
  | 'agenda'
  | 'prestasi'
  | 'galeri'
  | 'fasilitas'
  | 'karya'
  | 'program'
  | 'faq'
  | 'spmb'
  | 'unduhan'
  | 'akun'
  | 'verif_ppdb'
  | 'jadwal'
  | 'kas';

export interface SekolahInfo {
  id: string;
  nama_madrasah: string;
  nsm: string;
  npsn: string;
  akreditasi: string;
  alamat: string;
  telepon: string;
  email: string;
  website: string;
  kepala_madrasah: string;
  nip_kepala: string;
  visi: string;
  misi: string[];
  tagline: string;
  hero_image: string;
  kepala_image: string;
  yayasan?: string;
  sambutan?: string;
  sejarah?: string;
  hero_eyebrow?: string;
  hero_headline?: string;
  hero_subheadline?: string;
  logo_url?: string;
}

export interface BeritaSekolah {
  id: string;
  judul: string;
  kategori: 'Pengumuman' | 'Prestasi' | 'Kegiatan' | 'SPMB';
  tanggal: string;
  penulis: string;
  ringkasan: string;
  isi: string;
  gambar_url: string;
  dipublikasikan: boolean;
}

export interface AgendaAkademik {
  id: string;
  tanggal: string;
  judul: string;
  keterangan: string;
  lokasi: string;
}

export interface PpdbGelombang {
  id: string;
  kode: 'G1' | 'G2' | 'G3';
  nama: string;
  jalur: string;
  tanggal_buka: string;
  tanggal_tutup: string;
  kuota_total: number;
  status: 'Dibuka' | 'Akan Datang' | 'Ditutup';
  keterangan: string;
  gambar?: string;
}

export type PpdbStatus =
  | 'Menunggu Verifikasi'
  | 'Berkas Lengkap'
  | 'Diterima'
  | 'Ditolak'
  | 'Sudah Masuk Kelas';

export interface PpdbPendaftar {
  id: string;
  no_registrasi: string;
  gelombang_id: string;
  nama_lengkap: string;
  nik: string;
  jenis_kelamin: 'L' | 'P';
  tempat_lahir: string;
  tanggal_lahir: string;
  usia?: string;
  asal_tk_ra: string;
  nama_ayah: string;
  nama_ibu: string;
  no_hp_ortu: string;
  alamat: string;
  berkas_akta: string;
  berkas_kk: string;
  berkas_ktp_ortu?: string;
  berkas_ijazah?: string;
  berkas_foto: string;
  berkas_bukti_bayar?: string;
  jalur_pilihan: string;
  nilai_observasi?: number;
  status_seleksi: PpdbStatus;
  catatan_verifikator?: string;
  tanggal_daftar: string;
}

export interface ProfileGtk {
  id: string;
  nama: string;
  nip_nuptk: string;
  peran: 'Kepala Madrasah' | 'Tata Usaha' | 'Guru Kelas' | 'Guru Mapel' | 'Guru Piket';
  jabatan: string;
  no_hp: string;
  email: string;
  status_kehadiran_hari_ini: 'Hadir' | 'Izin' | 'Dinas Luar';
}

export interface TahunAjaran {
  id: string;
  tahun: string;
  semester: 'Ganjil' | 'Genap';
  aktif: boolean;
}

export interface Kelas {
  id: string;
  nama_kelas: string;
  tingkat: number;
  wali_kelas_id: string;
  kapasitas: number;
}

export interface Siswa {
  id: string;
  nis: string;
  nisn: string;
  nama_lengkap: string;
  jenis_kelamin: 'L' | 'P';
  tempat_lahir: string;
  tanggal_lahir: string;
  kelas_id: string;
  nama_ayah: string;
  nama_ibu: string;
  no_hp_ortu: string;
  alamat: string;
  status_aktif: 'Aktif' | 'Lulus' | 'Pindah';
}

export interface MataPelajaran {
  id: string;
  kode: string;
  nama_mapel: string;
  kelompok: 'Pendidikan Agama Islam & Bahasa Arab' | 'Umum & Muatan Nasional';
  kkm: number;
  guru_pengampu_id: string;
}

export type HariSekolah = 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu';

export interface JadwalPelajaran {
  id: string;
  kelas_id: string;
  hari: HariSekolah;
  jam_ke: number;
  waktu: string;
  mapel_id: string;
  guru_id: string;
}

export interface PiketLogSiswa {
  id: string;
  tanggal: string;
  siswa_id: string;
  kelas_id: string;
  jenis_kejadian: 'Terlambat' | 'Izin Pulang Awal' | 'Sakit di UKS';
  waktu: string;
  keterangan: string;
  tindakan: string;
  petugas_piket: string;
}

export interface BukuTamu {
  id: string;
  tanggal: string;
  waktu: string;
  nama_tamu: string;
  instansi: string;
  keperluan: string;
  bertemu_dengan: string;
}

export interface GuruPengganti {
  id: string;
  tanggal: string;
  guru_berhalangan: string;
  guru_pengganti: string;
  kelas_id: string;
  mapel_nama: string;
  jam_ke: string;
  tugas_materi: string;
}

export type StatusAbsensi = 'Hadir' | 'Terlambat' | 'Sakit' | 'Izin' | 'Alpha';

export interface AbsensiHarian {
  id: string;
  tanggal: string;
  siswa_id: string;
  kelas_id: string;
  status: StatusAbsensi;
  catatan?: string;
  sumber: 'Wali Kelas' | 'Guru Piket';
}

export interface NilaiSiswa {
  id: string;
  siswa_id: string;
  kelas_id: string;
  mapel_id: string;
  tahun_ajaran_id: string;
  nilai_harian: number;
  nilai_pts: number;
  nilai_pas: number;
  nilai_akhir: number;
  predikat: 'A' | 'B' | 'C' | 'D';
  deskripsi: string;
  status_kirim: 'Draf' | 'Terkirim ke Wali Kelas';
}

export interface EkskulSiswa {
  nama: string;
  predikat: 'Sangat Baik' | 'Baik' | 'Cukup';
  keterangan: string;
}

export interface CatatanRapor {
  id: string;
  siswa_id: string;
  kelas_id: string;
  tahun_ajaran_id: string;
  catatan_wali_kelas: string;
  ekstrakurikuler: EkskulSiswa[];
  peringkat_kelas?: number;
  keputusan_kenaikan?: string;
}

export interface KasAdministrasi {
  id: string;
  tanggal: string;
  uraian: string;
  kategori: 'Pemasukan' | 'Pengeluaran';
  nominal: number;
  penanggung_jawab: string;
}

export interface JurnalMengajar {
  id: string;
  tanggal: string;
  kelas_id: string;
  mapel_id: string;
  guru_id: string;
  materi_pokok: string;
  catatan_kegiatan: string;
  siswa_hadir: number;
}

export interface AppUserAccount {
  id: string;
  username: string;
  password: string;
  nama: string;
  jabatan: string;
  role: RoleId;
  aktif: boolean;
}

export interface AuthSession {
  userId: string;
  username: string;
  nama: string;
  jabatan: string;
  role: RoleId;
  loginAt: string;
}

export interface KaryaSiswaItem {
  id: string;
  kategori: 'Seni Kaligrafi' | 'Sains & KSM' | 'Literasi & Adab' | 'Kriya & Robotik';
  periode: string;
  judul: string;
  sorotan: string;
  deskripsi: string;
  penyusun: string;
  pembimbing: string;
  kataKunci: string;
  iconKey: 'kaligrafi' | 'sains' | 'literasi' | 'kriya';
  detailLengkap: string;
}

export interface PrestasiItem {
  id: string;
  kategori: 'KSM & Sains' | 'Tahfidz & MTQ' | 'PORSENI & Seni' | 'Kelembagaan';
  peringkat: string;
  tingkat: string;
  tahun: string;
  judul: string;
  peraih: string;
  pembimbing: string;
  deskripsi: string;
}

export interface GaleriItem {
  id: string;
  judul: string;
  kegiatan: string;
  kategori: 'Tahfidz & Ibadah' | 'Ekstrakurikuler' | 'Olimpiade & Sains' | 'Sarana Belajar';
  tanggal: string;
  gambar: string;
  deskripsi: string;
}

export interface FasilitasItem {
  id: string;
  kategori: string;
  kelompok: 'Ruang Belajar' | 'Ibadah & Karakter' | 'Literasi & Sains' | 'Penunjang & Olahraga';
  nama: string;
  deskripsi: string;
  sorotan: string;
  kapasitas: string;
  gambar: string;
}

export type DokumenKategoriKey =
  | 'Kurikulum'
  | 'Tata Tertib'
  | 'Formulir'
  | 'Brosur'
  | 'Kalender Akademik';

export type InfoLainnyaKategoriKey = 'Semua Kategori' | DokumenKategoriKey;

export interface DokumenUnduhanItem {
  id: string;
  nama: string;
  kategori: DokumenKategoriKey;
  ukuran: string;
  format: 'PDF' | 'DOCX' | 'XLSX' | 'JPG' | 'PNG' | 'WEBP';
  tanggal: string;
  deskripsi: string;
  downloads: number;
  fileUrl?: string;
  fileName?: string;
  fileMimeType?: string;
}

export interface InfoLainnyaConfig {
  heroBadge: string;
  heroJudul: string;
  heroDeskripsi: string;
  dokumenJudul: string;
  dokumenDeskripsi: string;
  kategoriLabels: Record<InfoLainnyaKategoriKey, string>;
}

export interface ProgramPilarItem {
  id: string;
  nomor: string;
  judul: string;
  deskripsi: string;
  highlights: string;
  iconKey: 'book' | 'compass' | 'languages' | 'award';
  kategoriTarget: 'Kurikulum' | 'Tata Tertib';
}

export interface FaqItem {
  id: string;
  nomor: string;
  pertanyaan: string;
  jawaban: string;
}
