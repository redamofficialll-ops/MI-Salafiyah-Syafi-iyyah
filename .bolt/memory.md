# Project memory

## Product intent & audience

- Aplikasi web berbasis Vite + React, diduga untuk madrasah/sekolah Islam (konteks: "gedung madrasah", gambar sekolah di latar login).
- Memiliki halaman login dengan autentikasi username/password.

## Brand personality & voice

- Pengguna berbahasa Indonesia, menyapa dengan "bang".
- Nada komunikasi asisten: santai, sopan, menjelaskan perubahan secara ringkas.

## Visual design & UX direction

- Halaman login: latar belakang gambar sekolah/madrasah dengan overlay gelap di atasnya.
- Layout login dua kolom: kotak info di kiri, form login di kanan.
- Form login berisi field username dan password.
- Gaya kaca buram (glassmorphism): kotak info, kotak form, dan field input menggunakan backdrop blur dengan transparansi agar gambar latar menembus.
- Preferensi: tingkat transparansi tinggi agar gambar sekolah tetap terlihat; overlay gelap di sekitar 45–55%.
- Warna teks dan tombol dipertahankan untuk keterbacaan form.

## Decisions, constraints & rationale

- Stack: Vite + React.
- `esbuild` hanya dev dependency transitif via Vite; tidak dipanggil langsung.
- Konflik versi `esbuild` pernah menyebabkan install gagal; diperbaiki dengan penyesuaian versi agar kompatibel Vite.
- Setelah perbaikan: instalasi berhasil, build tanpa error, lint bersih.
- Overlay login diperbarui dari ~90% opacity ke ~45–55% agar gambar sekolah lebih terlihat; elemen UI dibuat lebih transparan dengan efek blur.

## Open questions & assumptions

- Asumsi: aplikasi adalah sistem informasi/portal madrasah (belum dikonfirmasi pengguna).
- Belum diketahui: fitur utama selain login, struktur halaman setelah login, routing, styling solution (CSS/Tailwind/styled-components), dan target deployment.
- Perlu konfirmasi apakah tingkat transparansi login sudah pas atau perlu disesuaikan lagi.