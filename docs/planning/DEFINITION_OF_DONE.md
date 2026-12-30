# Definition of Done

Status: kriteria penerimaan, bukan laporan hasil pengujian.

## Done untuk satu issue

- Semua acceptance criteria di issue terpenuhi dan diperiksa pada aplikasi yang berjalan.
- Test case yang disebut di issue sudah dijalankan. Hasil sebenarnya dicatat, termasuk bagian yang belum diuji.
- Keadaan kosong, memuat, galat, dan tanpa izin diperiksa bila berada dalam scope.
- Lint, pemeriksaan tipe, test, dan build lulus.
- Tidak ada secret, data warga, atau tautan khusus pada diff, log, dan screenshot.
- Dokumentasi yang terdampak diperbarui dalam pull request yang sama.
- Pull request sudah ditinjau dan di-merge.

## Done untuk halaman

- Tampilan sesuai Figma dan [panduan desain](../reference/DESIGN_GUIDELINES.md).
- Diperiksa pada lebar 360, 390, 768, dan 1280 px tanpa geser horizontal.
- Dapat dipakai dengan keyboard, fokus terlihat, dan setiap kolom punya label.
- Teks mengikuti [panduan bahasa](../reference/UI_LANGUAGE.md).
- Tetap rapi dengan nama panjang, harga kosong, dan foto yang tidak ada.

## Done untuk data dan server

- Validasi dan izin diperiksa di server.
- Perubahan data tercatat di riwayat.
- Migrasi berhasil dari database kosong dan dari versi sebelumnya.
- Data publik tidak memuat kolom pribadi.

## Done untuk sprint

- Semua paket P0 pada sprint selesai, atau pemindahannya disepakati dan dicatat.
- Tidak ada bug P0 yang terbuka.
- Alur utama sprint didemonstrasikan di alamat uji.

Paket dokumentasi dapat selesai lewat pemeriksaan isi dan tautan. Paket fitur tidak selesai hanya karena rancangan atau build-nya lulus.

[Indeks planning](README.md) · [Beranda dokumentasi](../README.md)
