# Project memory

## Product intent & audience

- Aplikasi web berbasis Vite + React, sistem informasi/portal madrasah.
- Halaman login dengan autentikasi username/password; beberapa portal/halaman setelah login dengan sidebar, badge status, tombol hubungi (WhatsApp).
- Akses kini dibatasi ke **3 akun resmi** saja:
  - `admin / admin123` — Admin Website & Tata Usaha (panel update aplikasi)
  - `kepala / kepala123` — Kepala Madrasah
  - `walikelas / guru123` — Wali Kelas
- Akun lain (guru mapel, guru piket, orang tua, siswa) sudah dihapus; tidak bisa dipakai masuk.
- Fitur "Tambah Akun Pengelola Baru" di panel admin dihapus; tidak ada penambahan akun dari dalam aplikasi.

## Brand personality & voice

- Pengguna berbahasa Indonesia, menyapa dengan "bang".
- Nada asisten: santai, sopan, menjelaskan perubahan secara ringkas.

## Visual design & UX direction

- Halaman login: latar gambar sekolah/madrasah + overlay gelap ~45–55%.
- Layout login dua kolom: kotak info kiri, form kanan; gaya glassmorphism.
- Palet utama **biru** (navy gelap, biru langit terang); aksen emas/kuning & netral dipertahankan.
- Ikon WhatsApp pada tombol hubungi juga biru (bukan hijau khas).
- Halaman login kini menampilkan 3 shortcut akun + catatan akses terbatas 3 akun resmi madrasah.

## Decisions, constraints & rationale

- Stack: Vite + React.
- Akun didefinisikan di `INITIAL_ACCOUNTS` (seedData); disimpan di penyimpanan peramban dengan kunci versi.
- Kunci penyimpanan diperbarui ke versi baru agar daftar akun lama (7 akun) tidak ikut termuat untuk pengunjung yang sudah pernah membuka aplikasi.
- State `cbtOnlyMode` dihapus (tidak terpakai lagi).
- Password masih sederhana & tersimpan di peramban pengguna; disarankan pindah ke Supabase untuk keamanan lebih kuat (akun per orang, sandi terenkripsi di server).
- Build berhasil, lint bersih.

## Open questions & assumptions

- Asumsi: aplikasi adalah portal madrasah (belum dikonfirmasi eksplisit pengguna).
- Belum diketahui: struktur halaman setelah login, routing, styling solution, target deployment.
- Perlu konfirmasi: tingkat transparansi login & nuansa biru sudah pas atau perlu disesuaikan.
- Perlu konfirmasi: apakah 3 akun saat ini cukup atau perlu akun tambahan di masa depan, serta apakah migrasi ke Supabase diinginkan.