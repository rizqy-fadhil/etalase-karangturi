# Product Requirements Document

Status: baseline 30 Desember 2026. Perubahan scope dicatat di [keputusan](DECISIONS.md).

## Ringkasan

Etalase Karangturi adalah website katalog usaha warga Kelurahan Karangturi, Gresik. Pembeli menemukan usaha dan menghubungi penjual lewat WhatsApp. Pemilik usaha mendaftar dengan akun sendiri, atau dibantu pengurus. Pengurus memeriksa semua data sebelum tampil.

Website dibuat oleh mahasiswa KKN BBK 9 Universitas Airlangga dan dirancang untuk diteruskan pengurus UMKM serta Karang Taruna.

## Masalah

- Usaha warga belum punya satu tempat bersama yang mudah ditemukan pembeli. Koordinator UMKM sudah meminta website atau Instagram bersama sejak program sebelumnya.
- Dari perkiraan 75 usaha di Karangturi, sekitar 15 diketahui aktif di grup, dan sebagian wilayah belum terdata.
- Pemilik usaha punya waktu terbatas untuk memotret dan membuat konten.
- Aplikasi dari program sebelumnya tidak lagi dipakai, sehingga pengelolaan yang ringan lebih penting daripada fitur yang banyak.

## Tujuan dan ukuran keberhasilan

| Tujuan | Ukuran | Target |
| --- | --- | --- |
| Usaha warga tampil di satu tempat | Usaha aktif yang tayang dengan data lengkap dan persetujuan | 15 sampai 25 usaha pada peluncuran |
| Pembeli mudah menghubungi penjual | Setiap usaha tayang punya tombol kontak yang berfungsi | 100% |
| Pengurus dapat melanjutkan | Admin dari pengurus yang bisa menyetujui pengajuan tanpa bantuan | Minimal 2 orang |
| Biaya tetap ringan | Biaya layanan per bulan | Rp0 |

## Pengguna

| Pengguna | Kebutuhan | Cara masuk |
| --- | --- | --- |
| **Pengunjung** | Mencari usaha, melihat menu dan harga, lalu menghubungi penjual | Tanpa akun; login opsional |
| **Mitra UMKM** | Mendaftarkan usaha dan mengubah data | Nomor WhatsApp dan kata sandi, Google, atau diisi admin |
| **Admin** | Memeriksa pengajuan dan menjaga data tetap benar | Nama pengguna dan kata sandi, atau Google. Hanya akun terdaftar |

Pada masa KKN, admin adalah tim mahasiswa. Setelah serah terima, admin adalah pengurus UMKM dan Karang Taruna.

## Alur utama

```mermaid
flowchart LR
  A["Mitra mengisi formulir"] --> B["Masuk antrean admin"]
  B --> C{"Keputusan admin"}
  C -->|Setujui| D["Tayang di website"]
  C -->|Minta perbaikan| E["Mitra memperbaiki lewat menu Akun"]
  E --> B
  C -->|Tolak| F["Ditolak dengan alasan"]
  D --> G["Mitra mengajukan perubahan"]
  G --> B
```

Selama perubahan diperiksa, data lama tetap tayang.

## Requirement fungsional

### Pengunjung

- **FR-01** Beranda berisi pencarian, banner yang bisa digeser, enam kategori, dan usaha yang sedang buka.
- **FR-02** Jelajahi menampilkan semua usaha, pencarian nama usaha atau produk, dan filter kategori.
- **FR-03** Profil usaha menampilkan foto, deskripsi, jam buka, alamat, metode bayar, produk, dan semua menu.
- **FR-04** Pengunjung dapat memesan lewat WhatsApp dan membuka titik Google Maps. Tidak ada pembayaran di website.
- **FR-05** Usaha dapat disimpan di HP tanpa akun.
- **FR-06** Profil dapat dibagikan dengan pratinjau nama, deskripsi, dan foto.

### Mitra UMKM

- **FR-07** Pendaftaran 3 langkah: data usaha, produk dan harga, lalu foto dan persetujuan. Wajib punya akun, dan akun pengirim menjadi akun pemilik.
- **FR-08** Hanya akun pemilik yang dapat mengajukan perubahan dan melihat status pengajuannya. Admin dapat menghubungkan dan melepas akun. Pemilik tanpa akun mengubah data lewat admin.

### Admin

- **FR-09** Panel hanya menerima akun yang terdaftar sebagai admin, baik dengan kata sandi maupun Google.
- **FR-10** Admin memeriksa pendaftaran dan perubahan, lalu menyetujui, meminta perbaikan, atau menolak.
- **FR-11** Admin menambah, mengubah, menyembunyikan, dan menampilkan lagi usaha.
- **FR-12** Riwayat mencatat pelaku, waktu, dan isi perubahan.
- **FR-13** Admin menambah dan mengeluarkan admin lain, dengan minimal dua admin.
- **FR-14** Data dapat diimpor dan diekspor sebagai spreadsheet.
- **FR-15** Tersedia QR beranda dan QR untuk setiap usaha.

### Login pengunjung

- **FR-16** Pengunjung dapat masuk supaya daftar tersimpan ikut ke HP lain. Fitur pengunjung lainnya tetap berjalan tanpa masuk.

## Requirement nonfungsional

- **NFR-01 Kinerja:** beranda terbaca dalam 3 detik pada HP Android murah dengan jaringan seluler.
- **NFR-02 Privasi:** nama pemilik, catatan admin, dan token tidak pernah tampil di halaman publik.
- **NFR-03 Biaya:** seluruh layanan berada dalam paket gratis.
- **NFR-04 Kemudahan kelola:** tugas harian pengurus selesai dari HP tanpa kemampuan teknis.
- **NFR-05 SEO lokal:** setiap profil dapat ditemukan mesin pencari.
- **NFR-06 Aksesibilitas:** kontras teks minimal 4,5:1 dan area sentuh minimal 44 x 44 px.
- **NFR-07 Cadangan:** data dapat diekspor dan dipulihkan.

## Aturan foto

- Satu usaha punya 1 sampai 3 foto usaha, paling besar 300 KB per foto setelah dikecilkan.
- Setiap produk boleh punya 1 foto, paling besar 100 KB.
- Produk tanpa foto menampilkan ikon. Foto produk lain tidak dipakai sebagai pengganti, karena pembeli bisa salah mengira.

## Di luar scope

- Keranjang, pembayaran, ongkos kirim, dan pelacakan pesanan.
- Ulasan, peringkat, dan chat di dalam website.
- Aplikasi Android atau iOS.
- Pembukuan usaha.

## Definisi istilah

| Istilah | Arti |
| --- | --- |
| Usaha | Satu UMKM yang punya satu halaman profil |
| Pengajuan | Pendaftaran baru atau perubahan data yang menunggu keputusan admin |
| Tayang | Usaha yang dapat dilihat umum |
| Akun pemilik | Akun yang boleh mengajukan perubahan untuk satu usaha |
| Pengurus | Admin setelah serah terima |

[Indeks planning](README.md) · [Beranda dokumentasi](../README.md)
