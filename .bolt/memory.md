# Project memory

## Product intent & audience

- Aplikasi web berbasis Vite + React, diduga untuk madrasah/sekolah Islam (konteks: "gedung madrasah", gambar sekolah di latar login).
- Memiliki halaman login dengan autentikasi username/password.
- Memiliki beberapa portal/halaman setelah login dengan sidebar navigasi, badge status, dan tombol hubungi (WhatsApp).

## Brand personality & voice

- Pengguna berbahasa Indonesia, menyapa dengan "bang".
- Nada komunikasi asisten: santai, sopan, menjelaskan perubahan secara ringkas.

## Visual design & UX direction

- Halaman login: latar belakang gambar sekolah/madrasah dengan overlay gelap; overlay ~45–55% agar gambar terlihat.
- Layout login dua kolom: kotak info di kiri, form login di kanan; gaya glassmorphism (backdrop blur + transparansi).
- Palet warna utama kini **biru** (sebelumnya hijau). Aksen gelap → navy, aksen terang → biru langit.
- Warna emas/kuning (tombol login, aksen judul) dan warna netral dipertahankan, tidak diubah.
- Ikon WhatsApp pada tombol hubungi juga diubah dari hijau khas WhatsApp menjadi biru.
- Komponen teridentifikasi: sidebar, tombol, border, badge status, aksen portal.

## Decisions, constraints & rationale

- Stack: Vite + React.
- `esbuild` hanya dev dependency transitif via Vite; tidak dipanggil langsung.
- Konflik versi `esbuild` pernah menyebabkan install gagal; diperbaiki dengan penyesuaian versi.
- Setelah perbaikan: instalasi berhasil, build tanpa error, lint bersih.
- Overlay login diperbarui dari ~90% opacity ke ~45–55% agar gambar sekolah lebih terlihat.
- Penggantian warna hijau→biru dilakukan massal via skrip pengganti; pemetaan setara tingkat gelap/terang (emerald/teal & hex hijau → biru). Warna emas dan netral tidak disentuh. Build berhasil, lint bersih.

## Open questions & assumptions

- Asumsi: aplikasi adalah sistem informasi/portal madrasah (belum dikonfirmasi pengguna).
- Belum diketahui detail: struktur halaman setelah login, routing, styling solution, target deployment.
- Perlu konfirmasi apakah tingkat transparansi login dan nuansa biru sudah pas atau perlu disesuaikan.