# Pengujian

Jalankan semua pemeriksaan otomatis dengan `npm run check`. Untuk test saja, pakai `npm test`. Test alur di browser dijalankan terpisah dengan `npm run test:browser`. Perintah itu mengganti isi database lokal dengan data contoh.

Daftar test case ada di [test plan](../planning/TEST_PLAN.md). Kriteria selesai ada di [Definition of Done](../planning/DEFINITION_OF_DONE.md).

## Urutan memeriksa perubahan

1. Jalankan pemeriksaan otomatis yang terkait dengan file yang diubah.
2. Buka halaman pada lebar 360 px, lalu 1280 px.
3. Coba keadaan normal, kosong, dan gagal.
4. Untuk perubahan tampilan besar, coba di HP Android sungguhan.
5. Catat hasil sebenarnya di pull request.

## Hasil percobaan ENV-01

Endpoint percobaannya sudah dihapus setelah diganti `POST /api/foto`. Dijalankan 30 Desember 2026 di Linux, Node.js 22.24, dengan Worker dan D1 lokal.

| Percobaan | Hasil |
| --- | --- |
| Simpan lalu baca foto 300 KB di D1 | Berhasil, isi berkas identik |
| Foto 300 KB lebih 3 byte dan berkas yang bukan foto | Ditolak dengan status 400 |
| Halaman awal | 719 byte HTML, tanpa JavaScript |
| Batas CPU 10 ms (T-20) | **Belum diuji**, perlu akun Cloudflare |
| Login Google | **Belum diuji**, perlu akun Google Cloud |

## Menguji di HP

- Pakai jaringan seluler, bukan hanya WiFi.
- Bersihkan cache sebelum mengukur pembukaan pertama.
- Catat merek, versi Android, dan browser.

[Indeks guides](README.md) · [Beranda dokumentasi](../README.md)
