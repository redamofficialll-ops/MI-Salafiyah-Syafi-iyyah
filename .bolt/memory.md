# Project memory

## Product intent & audience

- Proyek web berbasis Vite + React; tujuan dan audiens spesifik belum diketahui.

## Brand personality & voice

- Belum ada indikasi eksplisit; pengguna berbahasa Indonesia dan menyapa dengan "bang".

## Visual design & UX direction

- Belum ada konteks UI/desain yang dapat disimpulkan; masalah pertama yang ditemukan murni teknis (dependency/build), bukan tampilan.

## Decisions, constraints & rationale

- Stack: Vite + React.
- `esbuild` hanya digunakan sebagai dev dependency (transitif via Vite), tidak dipanggil langsung di kode proyek.
- Pernah terjadi konflik versi `esbuild` yang membuat `install` gagal sehingga aplikasi tidak bisa di-build dan tampilan tidak muncul; diperbaiki dengan menyesuaikan versi `esbuild` agar kompatibel dengan Vite.
- Setelah perbaikan: instalasi berhasil, build tanpa error, lint bersih.

## Open questions & assumptions

- Asumsi: masalah "tampilan tidak muncul" disebabkan oleh kegagalan instalasi dependensi, bukan bug UI/React.
- Belum diketahui: fitur utama, struktur halaman, routing, styling solution, dan target deployment.
- Perlu konfirmasi apakah ada masalah tampilan tersisa setelah dependensi terpasang.