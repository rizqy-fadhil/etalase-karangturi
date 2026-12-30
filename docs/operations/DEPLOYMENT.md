# Penayangan

Status: rancangan untuk ENV-02. Belum ada lingkungan yang aktif.

## Kepemilikan akun

Semua layanan didaftarkan dengan akun Google khusus proyek. Alamat dan cara pemulihannya disimpan tim di luar repository.

| Layanan | Kegunaan | Pemilik |
| --- | --- | --- |
| Hosting dan database | Menjalankan website | Akun proyek |
| Google Cloud | Login Google | Akun proyek |
| Google Search Console | Memantau pencarian | Akun proyek |
| GitHub | Kode dan issue | Akun Fadhil sampai keputusan OPS-03 |

## Alur menayangkan

1. Pull request diperiksa di alamat pratinjau.
2. Migrasi database dijalankan di lingkungan uji.
3. Pull request di-merge ke `main`.
4. Migrasi produksi dijalankan sebelum kode yang membutuhkannya.
5. Beranda, satu profil, dan login admin diperiksa di produksi.

## Bila penayangan bermasalah

Kembalikan ke versi sebelumnya lewat layanan hosting, lalu catat waktu, gejala, dan commit di issue bug. Migrasi dirancang agar kode versi sebelumnya tetap berjalan.

[Indeks operations](README.md) · [Beranda dokumentasi](../README.md)
