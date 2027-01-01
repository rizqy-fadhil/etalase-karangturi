# Test plan

Status: sebagian besar test case sudah berjalan otomatis di lingkungan lokal. Hasil dan bagian yang belum diuji ada di [panduan pengujian](../guides/TESTING.md#hasil-pengujian-lokal).

## Lapisan pengujian

| Lapisan | Yang diperiksa | Kapan |
| --- | --- | --- |
| Unit | Aturan jam buka, slug, validasi isian, harga, dan izin | Setiap pull request |
| Integrasi | Endpoint dengan database uji, status pengajuan, impor, dan foto | Setiap pull request yang menyentuh server |
| Browser | Alur pengunjung, mitra, dan admin pada lebar 360 dan 1280 px | Sebelum merge fitur tampilan |
| Perangkat nyata | HP Android murah dengan jaringan seluler | 6 sampai 7 Januari dan 22 Januari |
| Pengguna | Calon pengurus dan pemilik usaha | Sebelum peluncuran |

## Test case

| ID | Area | Langkah | Hasil yang diharapkan | Paket |
| --- | --- | --- | --- | --- |
| T-01 | Beranda | Buka beranda di lebar 360 px, geser banner, pilih satu kategori | Banner bergeser per slide, kategori membuka Jelajahi yang sudah tersaring, tidak ada geser horizontal pada halaman | UI-02, QA-01 |
| T-02 | Pencarian | Cari nama usaha, nama produk, lalu kata yang tidak ada | Dua pencarian pertama menampilkan hasil yang cocok, yang ketiga menampilkan layar kosong dengan jalan keluar | UI-03, QA-01 |
| T-03 | Profil usaha | Buka usaha dengan 1 foto usaha dan 8 produk, 3 di antaranya tanpa foto | Produk tanpa foto menampilkan ikon, bukan foto produk lain; Semua menu memuat 8 produk | DATA-02, UI-04, QA-01 |
| T-04 | Status buka | Lihat usaha pada jam buka, di luar jam buka, dan tanpa data jam | Status Buka dan Tutup sesuai WIB; usaha tanpa jam tidak menampilkan status | DATA-01, UI-02, UI-04 |
| T-05 | Kontak | Tekan tombol WhatsApp dan Maps dari HP | WhatsApp terbuka dengan nomor dan pesan awal yang benar, Maps menuju titik yang benar | UI-04, QA-01, DATA-05 |
| T-06 | Tersimpan | Simpan usaha, tutup browser, buka lagi, lalu sembunyikan usaha itu dari admin | Usaha tetap tersimpan; usaha yang disembunyikan tidak lagi dapat dibuka | UI-05, ADM-02 |
| T-07 | Bagikan | Kirim tautan profil ke WhatsApp | Pratinjau memuat nama, deskripsi singkat, dan foto usaha | UI-04, SEO-01 |
| T-08 | Formulir mitra | Isi 3 langkah lengkap; ulangi dengan isian wajib kosong; ulangi dengan jaringan terputus saat mengirim | Kiriman lengkap masuk antrean; isian kosong diberi pesan di kolomnya; isian tidak hilang saat pengiriman gagal | MIT-01, QA-02 |
| T-09 | Akun pemilik | Ubah harga dengan akun pemilik, akun lain, akun yang sudah dilepas, dan tanpa masuk | Akun pemilik membuat pengajuan perubahan; yang lain ditolak tanpa membocorkan data | MIT-02, QA-02 |
| T-10 | Data lama tetap tayang | Kirim perubahan harga, buka halaman publik sebelum dan sesudah disetujui | Harga lama tampil sampai disetujui, lalu harga baru tampil | ADM-04, MIT-02, QA-02 |
| T-11 | Antrean admin | Setujui, minta perbaikan, dan tolak masing-masing satu pengajuan | Status, catatan, dan riwayat sesuai; hanya yang disetujui tayang | ADM-04, QA-02 |
| T-12 | Login admin | Masuk dengan email terdaftar, email tidak terdaftar, dan sesi kedaluwarsa | Hanya email terdaftar yang diterima; lainnya kembali ke halaman masuk dengan pesan jelas | AUTH-01, QA-02 |
| T-13 | Izin server | Panggil endpoint admin tanpa sesi dan dengan sesi pengunjung | Permintaan ditolak di server, data tidak berubah | AUTH-01, SEC-01 |
| T-14 | Kelola usaha | Tambah, ubah, sembunyikan, lalu tampilkan lagi satu usaha | Halaman publik mengikuti status; tidak ada penghapusan permanen | ADM-01, ADM-02 |
| T-15 | Riwayat | Lakukan tiga perubahan oleh dua admin | Riwayat memuat pelaku, waktu WIB, dan isi perubahan | ADM-01, ADM-02 |
| T-16 | Kelola admin | Tambah admin, keluarkan admin, lalu coba keluarkan hingga tersisa kurang dari dua | Akses berubah saat itu juga; sistem mempertahankan minimal dua admin | ADM-03, OPS-03 |
| T-17 | Impor dan ekspor | Impor berkas dengan baris benar, baris salah, dan baris ganda; ekspor lalu impor kembali | Baris salah dan ganda dilaporkan per baris; hasil ekspor dapat diimpor tanpa kehilangan data | DATA-03 |
| T-18 | Foto | Unggah foto 8 MB dari HP, foto miring, dan berkas yang bukan gambar | Foto usaha paling besar 300 KB dan foto produk 100 KB, arah benar, metadata lokasi hilang, berkas lain ditolak | DATA-02, SEC-01 |
| T-19 | Privasi | Periksa HTML, API publik, dan ekspor publik satu usaha | Nama pemilik, catatan admin, dan token tidak ditemukan | DATA-01, DATA-05, SEC-01 |
| T-20 | Batas CPU dan kuota | Jalankan beranda, pencarian, dan simpan foto pada layanan sebenarnya; catat CPU per permintaan | Persentil 95 di bawah batas paket, atau ada keputusan pengganti yang tercatat | ENV-01 |
| T-21 | HP murah | Jalankan alur pengunjung pada satu HP Android murah dengan jaringan seluler | Beranda terbaca dalam 3 detik pada pembukaan pertama, semua tombol mudah ditekan | QA-01, QA-02 |
| T-22 | SEO lokal | Periksa judul, deskripsi, sitemap, robots, dan data terstruktur satu profil | Data terstruktur sah; halaman admin dan akun tidak diindeks | SEO-01 |
| T-23 | QR | Pindai cetakan stiker A6 dan poster A3 dari tiga HP berbeda | QR beranda membuka beranda dan QR usaha membuka profil yang tepat | QR-01, QA-02, OPS-02 |
| T-24 | Cadangan | Ekspor cadangan, pulihkan ke database uji, bandingkan jumlah baris dan foto | Jumlah dan isi contoh sama | OPS-01, OPS-03 |
| T-25 | Aksesibilitas | Pakai keyboard, perbesar teks 200%, dan periksa kontras | Semua kendali dapat dicapai, tidak ada teks terpotong, kontras teks minimal 4,5:1 | UI-01, QA-01 |
| T-26 | Spam | Kirim formulir berulang dari satu akun, dan kirim tanpa masuk | Kiriman berulang dibatasi, dan kiriman tanpa akun ditolak | MIT-03 |
| T-27 | Login pengunjung | Masuk sebagai pengunjung dan mitra, lalu keluar | Tersimpan ikut ke akun; semua fitur pengunjung tetap jalan tanpa masuk | AUTH-02 |
| T-28 | Uji pengurus | Minta satu calon pengurus menyetujui pengajuan dan mengubah harga hanya dengan panduan | Kedua tugas selesai tanpa bantuan tim | OPS-01, OPS-02 |
| T-29 | Akun admin dengan kata sandi | Buat akun admin, masuk dengan kata sandi sementara, buka panel sebelum menggantinya, ganti, lalu keluarkan akunnya | Panel tertutup sampai kata sandi diganti, dan langsung tertutup setelah dikeluarkan | AUTH-01, ADM-03 |
| T-30 | Akun warga | Buat akun dengan nomor WhatsApp, pakai nomor yang sama dari HP lain, lalu hubungkan nomornya ke usaha dari panel | Nomor yang sama ditolak; kata sandi lama tidak berlaku setelah pengurus mengirim yang baru | AUTH-02, MIT-02 |

## Mencatat hasil

Catat di issue atau pull request: tanggal, commit, lingkungan, perangkat, hasil yang diharapkan, hasil sebenarnya, dan bagian yang belum diuji. Bukti tidak boleh memuat nama pemilik, nomor telepon, atau alamat lengkap.

## Data uji

Pengujian memakai usaha fiktif dan foto dari `database/seed/foto/`. Nomor contoh ditulis `08xx-xxxx-xxxx`. Untuk uji WhatsApp, pakai nomor anggota tim yang dimasukkan di lingkungan uji dan tidak ditulis di repository.

[Indeks planning](README.md) · [Beranda dokumentasi](../README.md)
