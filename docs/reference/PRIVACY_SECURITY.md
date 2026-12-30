# Privasi dan keamanan

Status: aturan yang harus dipenuhi. Pemeriksaannya dilakukan di SEC-01.

## Data pribadi

- Ambil hanya data yang dibutuhkan untuk menampilkan usaha dan menghubungi pemilik.
- Pemilik diberi tahu data mana yang tampil, lalu menyetujui sebelum tayang.
- Nama pemilik, catatan admin, dan waktu persetujuan hanya dapat dilihat admin.
- Alamat boleh ditulis sampai RT/RW saja.
- Pemilik dapat meminta usahanya disembunyikan atau datanya dihapus. Panel admin hanya menyembunyikan. Penghapusan permanen dilakukan pengelola teknis dan dicatat.

## Aturan repository

Repository ini tidak menyimpan:

- secret, kata sandi, token, dan berkas `.env`,
- spreadsheet pendataan dan ekspor database,
- nama, nomor telepon, alamat, atau foto warga,
- tautan khusus milik usaha.

Aturan yang sama berlaku untuk issue, pull request, dan screenshot. Bila terlanjur masuk, segera ganti secret-nya dan beri tahu tim. Menghapus berkas di commit berikutnya tidak menghapusnya dari riwayat.

## Kontrol keamanan

| Bagian | Aturan |
| --- | --- |
| Izin | Diperiksa di server pada setiap permintaan |
| Sesi | Cookie HttpOnly, Secure, dan SameSite, berlaku 30 hari; izin admin diperiksa ulang setiap permintaan |
| Login Google | Memeriksa state, PKCE, penerima token, dan email terverifikasi |
| Kiriman dari situs lain | Ditolak dengan memeriksa header Origin |
| Skrip | Content Security Policy hanya mengizinkan skrip dan gaya milik website ini |
| Tautan khusus | Token acak minimal 128 bit, hanya hash yang disimpan, tidak dicatat di log |
| Halaman `/ubah` dan `/admin` | Tidak diindeks, tidak di-cache bersama, tanpa meneruskan referrer |
| Isian teks | Ditampilkan sebagai teks biasa, tidak pernah sebagai HTML |
| Unggahan | Jenis berkas diperiksa dari isinya, ukuran dibatasi, metadata dihapus |
| Formulir publik | Kolom jebakan, serta paling banyak 20 kiriman dan 300 foto per jam dari satu jaringan. Alamat jaringan hanya disimpan sebagai hash yang berganti setiap jam. Admin tidak dibatasi |
| Foto | Foto usaha yang disembunyikan tidak dapat dibuka. Foto yang belum disetujui hanya dapat dibuka lewat ID acaknya |
| Ekspor | Hanya admin; sel yang diawali tanda rumus diamankan |

## Melaporkan masalah

Jangan membuka issue berisi detail celah keamanan atau data warga. Hubungi Fadhil langsung.

[Indeks reference](README.md) · [Beranda dokumentasi](../README.md)
