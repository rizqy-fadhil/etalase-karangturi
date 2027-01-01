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
| Batas CPU 10 ms (T-20) | Diukur di website uji, lihat di bawah |
| Login Google | Pengalihan ke Google benar di website uji, login penuh **belum diuji** |

## Hasil pengujian lokal

Dijalankan ulang 1 Januari 2027 di Linux, Node.js 22.24, dan Chromium setelah desain baru dan akun berkata sandi dipasang: 66 test unit dan 27 test browser lulus. Baris T-22 sampai T-25 berasal dari pemeriksaan 30 Desember 2026 pada desain lama, jadi perlu diulang. Belum ada yang diuji di HP sungguhan.

| Test case | Cara | Hasil |
| --- | --- | --- |
| T-01, T-02, T-03, T-06 | Browser otomatis | Lulus |
| T-04 | Test unit | Lulus |
| T-05 | Browser otomatis, hanya alamat tautannya | Lulus sebagian, belum dibuka dari HP |
| T-08 sampai T-11 | Browser otomatis | Lulus |
| T-12, T-13 | Browser otomatis dengan akun contoh | Lulus sebagian, belum dengan Google sungguhan |
| T-14 sampai T-17 | Browser otomatis dan test unit | Lulus |
| T-18 | Browser otomatis dan test unit, foto buatan 3000 x 2000 px | Lulus sebagian, belum dengan foto kamera HP |
| T-19 | Browser otomatis | Lulus |
| T-22 | Pemeriksaan HTML dan sitemap | Lulus sebagian, belum diperiksa alat Google |
| T-23 | QR di PDF A6 dan A3 dibaca program | Lulus sebagian, belum dicetak dan dipindai HP |
| T-24 | Dipulihkan ke database lokal kedua | Lulus, isi tabel sama |
| T-25 | Skrip untuk kontras, label, fokus, dan teks 200% pada 18 halaman di 360 px | Lulus, belum dengan pembaca layar |
| T-26, T-27 | Browser otomatis | Lulus |
| T-29, T-30 | Browser otomatis dan test unit | Lulus, belum dari HP sungguhan |
| D-10 (wajib masuk) | Test unit dan browser: tamu, akun lain, dan akun pemilik pada semua endpoint mitra | Lulus, belum dengan Google sungguhan |
| T-20 | Website uji di Cloudflare | Lulus sebagian untuk halaman umum, lihat di bawah |
| T-07, T-21, T-28 | - | **Belum diuji**, perlu website tayang, HP, atau calon pengurus |

## Hasil ukur CPU di website uji

Diukur 30 Desember 2026 dengan 8 usaha contoh, sebelum halaman umum memakai Workers Cache. Batas paket gratis 10 ms.

| Halaman | Median | Persentil 95 | Lewat batas |
| --- | --- | --- | --- |
| Beranda | 8,4 ms | 29,6 ms | 10 dari 26 |
| Pencarian | 5,8 ms | 32,8 ms | 4 dari 25 |
| Profil usaha | 9,1 ms | 39,9 ms | 11 dari 25 |
| Foto besar | 4,9 ms | 13,5 ms | 2 dari 26 |

Setelah cache dipasang, 100 kunjungan ke empat halaman itu hanya menjalankan Worker 6 kali. Beranda dan pencarian memakai 4,5 sampai 7,8 ms, sedangkan profil usaha 11,1 dan 18,5 ms. Pencarian dengan 15 kata berbeda selalu menjalankan Worker, mediannya 18,0 ms dan 9 kali melewati batas. Karena itu pencarian dipindahkan ke HP pengunjung.

Setelah itu, 15 pencarian di Chrome tidak mengirim permintaan `?q=`. Dari 75 kunjungan ke Beranda, Jelajahi, dan profil usaha, Worker berjalan 5 kali dan 3 di antaranya melewati batas, yaitu 10,3, 11,2, dan 61,0 ms. Persentil 95 dari semua kunjungan berada di bawah batas karena sebagian besar dijawab cache. Halaman login dan admin tidak memakai cache dan **belum diukur**.

Bila galat 1102 muncul saat dipakai, pilihannya paket berbayar Workers atau halaman statis. Semua permintaan pada ketiga pengukuran dijawab 200, tanpa galat 1102.

## Menguji di HP

- Pakai jaringan seluler, bukan hanya WiFi.
- Bersihkan cache sebelum mengukur pembukaan pertama.
- Catat merek, versi Android, dan browser.

[Indeks guides](README.md) · [Beranda dokumentasi](../README.md)
