# Keterlacakan requirement

Setiap requirement pada [PRD](PRD.md) dipetakan ke paket pekerjaan dan test case. `Lulus lokal` berarti diuji di komputer dengan data contoh, bukan di website yang tayang. Rinciannya ada di [hasil pengujian](../guides/TESTING.md#hasil-pengujian-lokal).

| Requirement | Isi | Paket pekerjaan | Test case | Hasil |
| --- | --- | --- | --- | --- |
| FR-01 | Pengunjung melihat beranda dengan banner geser, kategori, dan usaha yang sedang buka | DATA-01, UI-02 | T-01, T-04 | Lulus lokal |
| FR-02 | Pengunjung menjelajahi, mencari, dan menyaring usaha | DATA-01, UI-03 | T-02 | Lulus lokal |
| FR-03 | Pengunjung membuka profil usaha, daftar produk, dan semua menu | DATA-01, DATA-02, UI-04 | T-03, T-04 | Lulus lokal |
| FR-04 | Pengunjung menghubungi penjual lewat WhatsApp dan membuka Google Maps | UI-04 | T-05 | Lulus lokal, belum dari HP |
| FR-05 | Pengunjung menyimpan usaha di HP tanpa masuk akun | UI-05 | T-06 | Lulus lokal |
| FR-06 | Pengunjung membagikan profil usaha dengan pratinjau yang rapi | UI-04, SEO-01 | T-07 | Lulus lokal, pratinjau WhatsApp belum diuji |
| FR-07 | Mitra mendaftarkan usaha lewat formulir 3 langkah dengan akun sendiri | MIT-01, MIT-03 | T-08, T-26, T-30 | Lulus lokal |
| FR-08 | Mitra mengubah data lewat akun pemilik | MIT-02 | T-09, T-10 | Lulus lokal |
| FR-09 | Admin masuk dengan kata sandi atau Google, dan hanya akun terdaftar yang diterima | AUTH-01 | T-12, T-13, T-29 | Lulus lokal, belum dengan Google sungguhan |
| FR-10 | Admin memeriksa pengajuan lalu menyetujui, meminta perbaikan, atau menolak | ADM-04 | T-10, T-11 | Lulus lokal |
| FR-11 | Admin menambah, mengubah, dan menyembunyikan usaha | DATA-01, ADM-01, ADM-02 | T-14 | Lulus lokal |
| FR-12 | Admin melihat riwayat perubahan | ADM-02 | T-15 | Lulus lokal |
| FR-13 | Admin menambah dan mengeluarkan admin lain | ADM-03 | T-16 | Lulus lokal |
| FR-14 | Admin mengimpor dan mengekspor data dalam format spreadsheet | DATA-03 | T-17 | Lulus lokal |
| FR-15 | Tersedia QR beranda dan QR per usaha | QR-01 | T-23 | Lulus lokal, belum dicetak dan dipindai |
| FR-16 | Pengunjung dapat masuk secara opsional | AUTH-02 | T-27 | Lulus lokal |
| NFR-01 | Halaman nyaman dipakai di HP Android murah dengan jaringan seluler | ENV-01, DATA-02, UI-01, QA-01, MIT-01, QA-02 | T-01, T-18, T-21 | Belum diuji |
| NFR-02 | Data pribadi pemilik tidak tampil di halaman publik | DATA-01, AUTH-01, MIT-02, DATA-04, DATA-05, SEC-01 | T-09, T-13, T-19 | Lulus lokal, data asli belum diperiksa |
| NFR-03 | Biaya bulanan Rp0 dan tetap dalam batas paket gratis | ENV-01, ENV-02, DATA-02, MIT-03 | T-18, T-20, T-26 | Belum diuji |
| NFR-04 | Dapat dikelola pengurus tanpa kemampuan teknis | PLAN-01, ENV-02, ADM-03, COM-01, BRAND-01, OPS-01, OPS-02, QA-03, OPS-03 | T-16, T-28 | Belum diuji |
| NFR-05 | Halaman mudah ditemukan di mesin pencari untuk kata kunci lokal | SEO-01 | T-22 | Lulus lokal, belum tayang |
| NFR-06 | Teks, kontras, dan ukuran sentuh memenuhi panduan aksesibilitas | UI-01, QA-01, QA-02 | T-25 | Lulus lokal, belum di HP |
| NFR-07 | Data dapat dicadangkan dan dipulihkan | DATA-03, OPS-01, QA-02, OPS-03 | T-17, T-24 | Lulus lokal |

[Indeks planning](README.md) · [Beranda dokumentasi](../README.md)
