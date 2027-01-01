# Privasi dan keamanan

Status: diperiksa di lingkungan lokal pada 30 Desember 2026, lihat [hasil pemeriksaan](#hasil-pemeriksaan-sec-01). Perlu diulang di lingkungan sebenarnya sebelum peluncuran.

## Data pribadi

- Ambil hanya data yang dibutuhkan untuk menampilkan usaha dan menghubungi pemilik.
- Pemilik diberi tahu data mana yang tampil, lalu menyetujui sebelum tayang.
- Nama pemilik, catatan admin, dan waktu persetujuan hanya dapat dilihat admin.
- Alamat boleh ditulis sampai RT/RW saja.
- Pemilik dapat meminta usahanya disembunyikan atau datanya dihapus. Panel admin hanya menyembunyikan. Penghapusan permanen dilakukan pengelola teknis dan dicatat.
- Akun hanya wajib untuk mendaftarkan dan mengubah usaha. Yang disimpan hanya nama, nomor WhatsApp atau email Google, daftar tersimpan, dan usaha yang terhubung. Pengguna dapat menghapusnya sendiri di menu Akun. Riwayat admin tetap mencatat akun yang pernah dihubungkan ke usaha.

## Aturan repository

Repository ini tidak menyimpan:

- secret, kata sandi, token, dan berkas `.env`,
- spreadsheet pendataan dan ekspor database,
- nama, nomor telepon, alamat, atau foto warga.

Aturan yang sama berlaku untuk issue, pull request, dan screenshot. Bila terlanjur masuk, segera ganti secret-nya dan beri tahu tim. Menghapus berkas di commit berikutnya tidak menghapusnya dari riwayat.

## Kontrol keamanan

| Bagian | Aturan |
| --- | --- |
| Izin | Diperiksa di server pada setiap permintaan |
| Sesi | Cookie HttpOnly, Secure, dan SameSite, berlaku 30 hari; izin admin diperiksa ulang setiap permintaan |
| Login Google | Memeriksa state, PKCE, penerima token, dan email terverifikasi |
| Login kata sandi | Dibatasi 30 percobaan per jaringan dan 20 per akun setiap 15 menit. Pesannya tidak menyebut bagian mana yang salah |
| Kiriman dari situs lain | Ditolak dengan memeriksa header Origin |
| Skrip | Content Security Policy hanya mengizinkan skrip dan gaya milik website ini |
| Ubah data usaha | Hanya akun pemilik, diperiksa di server. Semua perubahan tetap menunggu persetujuan admin, karena akun tidak membuktikan kepemilikan usaha |
| Halaman `/akun`, `/daftar`, dan `/admin` | Tidak di-cache bersama |
| Isian teks | Ditampilkan sebagai teks biasa, tidak pernah sebagai HTML |
| Unggahan | Jenis berkas diperiksa dari isinya, ukuran dibatasi, metadata dihapus |
| Kiriman usaha | Wajib masuk, paling banyak 20 kiriman dan 300 foto per jam dari satu akun. Admin tidak dibatasi. Percobaan login dibatasi per jaringan, dan alamatnya hanya disimpan sebagai hash yang berganti setiap 15 menit |
| Foto | Foto usaha yang disembunyikan tidak dapat dibuka. Foto yang belum disetujui hanya dapat dibuka lewat ID acaknya |
| Ekspor | Hanya admin; sel yang diawali tanda rumus diamankan |

## Kata sandi

- Kata sandi tidak pernah dikirim ke server. Browser mengubahnya menjadi kunci 256 bit dengan PBKDF2-SHA256 sebanyak 600.000 putaran, dengan identitas akun sebagai garam. Server hanya menyimpan hash dari kunci itu. Pekerjaan berat ada di HP karena Workers gratis membatasi CPU 10 ms.
- Batasnya: bila isi database bocor, kata sandi yang lemah masih bisa ditebak satu per satu. Karena itu kata sandi minimal 10 karakter dan yang mudah ditebak ditolak.
- Kata sandi sementara dibuat di browser pengurus, tampil sekali, berlaku 7 hari, dan wajib diganti. Sebelum diganti, semua halaman akun dan endpoint lain ditolak.
- Nomor WhatsApp tidak diverifikasi saat warga membuat akun. Karena itu, menghubungkan nomor ke usaha selalu membuat kata sandi baru yang dikirim ke nomor itu, dan akun yang lebih dulu dibuat orang lain langsung keluar.
- Akun dengan nama pengguna hanya bisa dibuat pengurus. Mengganti atau mengatur ulang kata sandi mengeluarkan semua HP yang masih masuk.

## Hasil pemeriksaan SEC-01

| Yang diperiksa | Hasil |
| --- | --- |
| Semua halaman dan endpoint admin, tanpa sesi dan dengan sesi pengunjung | Ditolak. Daftarnya diambil dari isi folder, jadi endpoint baru ikut diperiksa |
| Nama pemilik di halaman publik | Tidak ditemukan |
| Kode HTML dan JavaScript di semua isian teks | Tampil sebagai teks, tidak pernah berjalan |
| Tautan `javascript:`, nomor, akun, dan ID foto yang salah | Ditolak server |
| Content Security Policy pada build produksi | Tidak ada pelanggaran di 22 halaman. Satu font yang tadinya terblokir sudah diperbaiki |
| Riwayat Git | Pencarian pola secret, nomor HP, dan email hanya menemukan data contoh |
| Log | Kode aplikasi tidak menulis isian atau token ke log. Log per permintaan di Cloudflare dimatikan karena alamat kembali dari Google memuat kode login. **Perlu dicek lagi** di dasbor setelah website tayang |

## Melaporkan masalah

Jangan membuka issue berisi detail celah keamanan atau data warga. Hubungi Fadhil langsung.

[Indeks reference](README.md) · [Beranda dokumentasi](../README.md)
