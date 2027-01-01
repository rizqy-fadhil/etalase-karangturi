# Product backlog

Status per 30 Desember 2026: 33 paket pekerjaan dalam empat sprint. Kode semua paket fitur sudah dibuat dan menunggu review. Paket yang butuh akun, HP, atau orang belum dimulai. Penanggung jawab adalah usulan sampai disepakati Fadhil, Mirza, dan Lintang.

## Prioritas dan ukuran

- `P0`: wajib ada agar alur utama atau peluncuran berjalan.
- `P1`: penting, tetapi peluncuran masih mungkin dengan cara manual.
- `P2`: boleh mundur setelah peluncuran.
- Ukuran `S`, `M`, dan `L` adalah perkiraan relatif, bukan jumlah jam.

## Paket pekerjaan

| ID | Deliverable | Sprint | Prioritas / ukuran | Penanggung jawab | Dependensi | Status | Issue |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PLAN-01 | Baseline perencanaan dan alur kerja repository | 1 | P0 / M | Fadhil | - | In review | [#1](https://github.com/rizqy-fadhil/etalase-karangturi/issues/1) |
| ENV-01 | Tetapkan teknologi, buat kerangka aplikasi, dan uji batas gratis | 1 | P0 / L | Fadhil | PLAN-01 | In review | [#2](https://github.com/rizqy-fadhil/etalase-karangturi/issues/2) |
| ENV-02 | Siapkan akun proyek dan penayangan otomatis | 1 | P0 / M | Fadhil | ENV-01 | Backlog | [#3](https://github.com/rizqy-fadhil/etalase-karangturi/issues/3) |
| DATA-01 | Skema database, migrasi, dan data contoh | 1 | P0 / L | Mirza | ENV-01 | In review | [#4](https://github.com/rizqy-fadhil/etalase-karangturi/issues/4) |
| DATA-02 | Unggah, kompresi, dan penyajian foto | 1 | P0 / M | Fadhil | ENV-01, DATA-01 | In review | [#5](https://github.com/rizqy-fadhil/etalase-karangturi/issues/5) |
| UI-01 | Token desain, navigasi, dan komponen dasar | 1 | P0 / L | Mirza | ENV-01 | In review | [#6](https://github.com/rizqy-fadhil/etalase-karangturi/issues/6) |
| UI-02 | Halaman Beranda | 1 | P0 / M | Mirza | UI-01, DATA-01 | In review | [#7](https://github.com/rizqy-fadhil/etalase-karangturi/issues/7) |
| UI-03 | Halaman Jelajahi, pencarian, dan filter kategori | 1 | P0 / M | Mirza | UI-01, DATA-01 | In review | [#8](https://github.com/rizqy-fadhil/etalase-karangturi/issues/8) |
| UI-04 | Halaman Profil usaha dan Semua menu | 1 | P0 / L | Mirza | UI-01, DATA-01, DATA-02 | In review | [#9](https://github.com/rizqy-fadhil/etalase-karangturi/issues/9) |
| UI-05 | Halaman Tersimpan, Akun tamu, dan Tentang | 1 | P1 / M | Mirza | UI-01, UI-04 | In review | [#10](https://github.com/rizqy-fadhil/etalase-karangturi/issues/10) |
| AUTH-01 | Login Google untuk admin terdaftar | 1 | P0 / L | Fadhil | ENV-01, ENV-02, DATA-01 | In review | [#11](https://github.com/rizqy-fadhil/etalase-karangturi/issues/11) |
| ADM-01 | Daftar, tambah, dan ubah UMKM oleh admin | 1 | P0 / L | Fadhil | AUTH-01, DATA-02, UI-01 | In review | [#12](https://github.com/rizqy-fadhil/etalase-karangturi/issues/12) |
| ADM-02 | Sembunyikan usaha dan halaman Riwayat | 1 | P1 / M | Fadhil | ADM-01 | In review | [#13](https://github.com/rizqy-fadhil/etalase-karangturi/issues/13) |
| ADM-03 | Kelola admin | 1 | P1 / S | Fadhil | AUTH-01 | In review | [#14](https://github.com/rizqy-fadhil/etalase-karangturi/issues/14) |
| QA-01 | Uji di HP Android murah dan bekukan prototipe | 1 | P0 / M | Mirza | UI-02, UI-03, UI-04, UI-05, ADM-01 | Backlog | [#15](https://github.com/rizqy-fadhil/etalase-karangturi/issues/15) |
| COM-01 | Video perkenalan dan cuplikan prototipe | 1 | P1 / S | Mirza | QA-01 | Backlog | [#16](https://github.com/rizqy-fadhil/etalase-karangturi/issues/16) |
| BRAND-01 | Logo Etalase dan izin pemakaian lambang | 2 | P1 / S | Fadhil | PLAN-01 | Ready | [#17](https://github.com/rizqy-fadhil/etalase-karangturi/issues/17) |
| ADM-04 | Antrean pengajuan dan keputusan admin | 2 | P0 / L | Fadhil | ADM-02, DATA-01 | In review | [#18](https://github.com/rizqy-fadhil/etalase-karangturi/issues/18) |
| MIT-01 | Formulir pendaftaran mitra 3 langkah | 2 | P0 / L | Mirza | UI-01, DATA-02, ADM-04 | In review | [#19](https://github.com/rizqy-fadhil/etalase-karangturi/issues/19) |
| MIT-02 | Ubah data lewat akun pemilik | 2 | P0 / L | Fadhil | MIT-01, ADM-04 | In review | [#20](https://github.com/rizqy-fadhil/etalase-karangturi/issues/20) |
| MIT-03 | Penyaring spam pada formulir publik | 2 | P1 / S | Fadhil | MIT-01 | In review | [#21](https://github.com/rizqy-fadhil/etalase-karangturi/issues/21) |
| DATA-03 | Impor dan ekspor spreadsheet | 2 | P0 / M | Mirza | ADM-01 | In review | [#22](https://github.com/rizqy-fadhil/etalase-karangturi/issues/22) |
| DATA-04 | Pendataan lapangan dan foto 15 sampai 25 UMKM | 2 | P0 / L | Lintang | DATA-03 | Backlog | [#23](https://github.com/rizqy-fadhil/etalase-karangturi/issues/23) |
| DATA-05 | Pemeriksaan data asli sebelum tayang | 3 | P0 / M | Lintang | DATA-04, ADM-04 | Backlog | [#24](https://github.com/rizqy-fadhil/etalase-karangturi/issues/24) |
| SEO-01 | SEO lokal dan pratinjau tautan | 3 | P1 / M | Mirza | UI-04, ENV-02 | In review | [#25](https://github.com/rizqy-fadhil/etalase-karangturi/issues/25) |
| QR-01 | QR beranda dan QR per usaha | 3 | P0 / S | Mirza | UI-04, ENV-02 | In review | [#26](https://github.com/rizqy-fadhil/etalase-karangturi/issues/26) |
| SEC-01 | Pemeriksaan keamanan dan privasi | 3 | P0 / M | Fadhil | MIT-02, MIT-03, ADM-03, DATA-03 | In review | [#27](https://github.com/rizqy-fadhil/etalase-karangturi/issues/27) |
| OPS-01 | Panduan pengurus, cadangan, dan pemulihan | 3 | P0 / M | Mirza | ADM-04, DATA-03 | In review | [#28](https://github.com/rizqy-fadhil/etalase-karangturi/issues/28) |
| QA-02 | Uji menyeluruh dan gladi bersih | 3 | P0 / M | Fadhil | DATA-05, SEO-01, QR-01, SEC-01, OPS-01 | Backlog | [#29](https://github.com/rizqy-fadhil/etalase-karangturi/issues/29) |
| OPS-02 | Peluncuran dan serah terima | 3 | P0 / S | Fadhil | QA-02 | Backlog | [#30](https://github.com/rizqy-fadhil/etalase-karangturi/issues/30) |
| QA-03 | Evaluasi dan perbaikan setelah peluncuran | 4 | P1 / M | Lintang | OPS-02 | Backlog | [#31](https://github.com/rizqy-fadhil/etalase-karangturi/issues/31) |
| OPS-03 | Serah terima akun dan kepemilikan | 4 | P0 / S | Fadhil | OPS-02, OPS-01 | Backlog | [#32](https://github.com/rizqy-fadhil/etalase-karangturi/issues/32) |
| AUTH-02 | Login Google untuk pengunjung dan mitra | 4 | P2 / L | Fadhil | AUTH-01, UI-05, MIT-02 | In review | [#33](https://github.com/rizqy-fadhil/etalase-karangturi/issues/33) |

Status terbaru mengikuti label dan keadaan issue di GitHub. Tabel ini diperbarui saat scope berubah.

## Acceptance criteria per paket

### PLAN-01: Baseline perencanaan dan alur kerja repository

Menyusun PRD, backlog, rencana sprint, keputusan, kontrak awal, panduan kontribusi, template issue, dan aset desain agar tim bekerja dari acuan yang sama.

- PRD, backlog, sprint plan, keputusan, traceability, test plan, dan Definition of Done tersedia di `docs/planning/`.
- Setiap requirement punya minimal satu paket pekerjaan dan satu test case.
- Logo, foto contoh, dan tampilan Figma berada di folder yang tercatat di dokumentasi.
- Fadhil, Mirza, dan Lintang sudah membaca serta menyepakati pembagian tugas.

Requirement: NFR-04. Test case: pemeriksaan dokumen atau hasil langsung.

### ENV-01: Tetapkan teknologi, buat kerangka aplikasi, dan uji batas gratis

Memastikan pilihan teknologi (A-01) lewat percobaan kecil, lalu menyiapkan kerangka aplikasi yang bisa dijalankan anggota lain. Percobaan mencakup batas CPU, foto di database, dan login Google.

- Pilihan teknologi disetujui Fadhil dan tercatat sebagai keputusan `Disepakati` di `docs/planning/DECISIONS.md`.
- Kerangka aplikasi jalan di laptop Fadhil dan Mirza memakai langkah di `docs/guides/LOCAL_SETUP.md`.
- Batas CPU, simpan dan baca foto 300 KB, serta login Google sudah dicoba pada layanan sebenarnya dan hasil angkanya dicatat.
- Bila salah satu percobaan gagal, pilihan pengganti dan dampaknya tertulis sebelum paket lain dimulai.
- Perintah lint, pemeriksaan tipe, test, dan build tersedia.

Requirement: NFR-03, NFR-01. Test case: T-20.

### ENV-02: Siapkan akun proyek dan penayangan otomatis

Menyiapkan akun yang dimiliki proyek, bukan mahasiswa pribadi, lalu menghubungkan repository ke layanan hosting supaya perubahan di `main` tayang otomatis.

- Akun Google khusus proyek dibuat dan minimal dua orang memegang cara pemulihannya.
- Perubahan di `main` tayang otomatis dan pull request punya alamat pratinjau, atau alasannya dicatat bila layanan tidak mendukung.
- Lingkungan uji dan produksi memakai database berbeda.
- Secret hanya disimpan di layanan hosting, dan nama variabelnya tercatat tanpa nilainya.

Requirement: NFR-03, NFR-04. Test case: pemeriksaan dokumen atau hasil langsung.

### DATA-01: Skema database, migrasi, dan data contoh

Membuat tabel sesuai rancangan model data beserta migrasi dan data contoh fiktif, sehingga halaman bisa dikerjakan sebelum data asli ada.

- Migrasi membuat semua tabel dan aturan status di `docs/reference/DATA_MODEL.md` dari database kosong.
- Minimal 8 usaha contoh dan 30 produk contoh tersedia, dengan variasi data lengkap, tanpa jam buka, tanpa foto produk, dan nama panjang.
- Alamat halaman (slug) unik dan tidak berubah setelah usaha tayang.
- Fungsi data publik tidak pernah mengembalikan nama pemilik atau catatan admin.

Requirement: FR-01, FR-02, FR-03, FR-11, NFR-02. Test case: T-04, T-19.

### DATA-02: Unggah, kompresi, dan penyajian foto

Mengecilkan foto di HP sebelum dikirim, menyimpannya, dan menyajikannya dengan cache agar hemat kuota.

- Foto usaha paling besar 300 KB dan foto produk paling besar 100 KB setelah diproses.
- Satu usaha paling banyak 3 foto usaha, dan setiap produk paling banyak 1 foto.
- Metadata lokasi foto dihapus dan arah foto benar.
- Server memeriksa jenis dan ukuran berkas, tidak hanya mengandalkan browser.
- Produk tanpa foto menampilkan ikon kategori.

Requirement: FR-03, NFR-01, NFR-03. Test case: T-03, T-18.

### UI-01: Token desain, navigasi, dan komponen dasar

Memindahkan design system Figma ke kode: warna, huruf, jarak, sudut, tombol, kartu, kolom isian, status, serta navigasi bawah pengunjung dan admin.

- Token di kode sama dengan `docs/reference/DESIGN_GUIDELINES.md`.
- Komponen punya keadaan biasa, fokus, nonaktif, memuat, dan galat bila relevan.
- Navigasi bawah menandai halaman aktif dan tidak menutupi isi.
- Area sentuh minimal 44 x 44 px dan kontras teks minimal 4,5:1.
- Tampilan rapi pada lebar 360, 390, 768, dan 1280 px.

Requirement: NFR-01, NFR-06. Test case: T-25.

### UI-02: Halaman Beranda

Membuat beranda dengan pencarian, banner yang bisa digeser, kategori, dan daftar usaha yang sedang buka.

- Banner dapat digeser dengan jari, keyboard, dan tetap terbaca bila gambar gagal dimuat.
- Enam kategori tampil dan membuka Jelajahi yang sudah tersaring.
- Bagian Buka sekarang mengikuti jam WIB dan punya tampilan pengganti saat tidak ada yang buka.
- Halaman tetap berisi saat data usaha masih kosong.

Requirement: FR-01. Test case: T-01, T-04.

### UI-03: Halaman Jelajahi, pencarian, dan filter kategori

Membuat daftar semua usaha dengan pencarian nama usaha atau produk dan filter kategori, termasuk tampilan tanpa hasil.

- Pencarian mencocokkan nama usaha dan nama produk tanpa membedakan huruf besar.
- Kata kunci dan kategori tersimpan di alamat halaman sehingga dapat dibagikan dan tombol kembali bekerja.
- Pencarian tanpa hasil memberi saran dan tombol Lihat semua usaha.
- Hanya usaha berstatus tayang yang muncul.

Requirement: FR-02. Test case: T-02.

### UI-04: Halaman Profil usaha dan Semua menu

Membuat profil usaha yang menjawab apa yang dijual, berapa harganya, kapan buka, di mana, dan bagaimana memesan.

- Foto, deskripsi, jam buka, alamat, metode bayar, dan media sosial tampil hanya bila datanya ada.
- Tombol WhatsApp membawa pesan awal yang menyebut nama usaha.
- Tombol Maps hanya muncul bila titik lokasi diisi.
- Semua menu memuat seluruh produk, dan produk tanpa foto memakai ikon.
- Tombol bagikan memakai menu bagikan HP, dengan salin tautan sebagai cadangan.

Requirement: FR-03, FR-04, FR-06. Test case: T-03, T-04, T-05, T-07.

### UI-05: Halaman Tersimpan, Akun tamu, dan Tentang

Melengkapi halaman pendukung pengunjung. Tersimpan bekerja di HP tanpa akun.

- Usaha dapat disimpan dan dihapus dari Tersimpan tanpa masuk akun.
- Tersimpan punya tampilan kosong yang mengarah ke Jelajahi.
- Halaman Akun menjelaskan bahwa masuk tidak wajib.
- Tentang memuat tujuan, biaya gratis, pengelola, serta logo kelompok dan lambang kabupaten.

Requirement: FR-05. Test case: T-06.

### AUTH-01: Login Google untuk admin terdaftar

Membuat login admin dengan Google yang hanya menerima email terdaftar, beserta sesi dan pemeriksaan izin di server.

- Email yang tidak terdaftar ditolak dengan pesan yang jelas.
- Setiap halaman dan endpoint admin memeriksa sesi serta izin di server.
- Sesi memakai cookie aman, dapat berakhir, dan hilang saat keluar.
- Admin yang dikeluarkan kehilangan akses pada permintaan berikutnya.
- Alur login memeriksa nilai state dan menolak alamat kembali yang tidak dikenal.

Requirement: FR-09, NFR-02. Test case: T-12, T-13.

### ADM-01: Daftar, tambah, dan ubah UMKM oleh admin

Membuat halaman UMKM di panel admin agar tim bisa memasukkan data hasil kunjungan langsung dari HP.

- Admin dapat mencari, menambah, dan mengubah usaha beserta produk dan fotonya dari HP.
- Kolom wajib dan opsional mengikuti `docs/reference/DATA_MODEL.md`.
- Kesalahan isian tampil di kolomnya dan isian tidak hilang.
- Perubahan oleh admin langsung tayang dan tercatat di riwayat.

Requirement: FR-11. Test case: T-14, T-15.

### ADM-02: Sembunyikan usaha dan halaman Riwayat

Memberi cara aman untuk menurunkan usaha tanpa menghapus data, serta riwayat yang mudah dibaca pengurus.

- Usaha yang disembunyikan hilang dari halaman publik dan dapat ditampilkan lagi.
- Tidak ada tombol hapus permanen di panel admin.
- Riwayat memuat pelaku, waktu WIB, jenis tindakan, serta isi sebelum dan sesudah.

Requirement: FR-11, FR-12. Test case: T-06, T-14, T-15.

### ADM-03: Kelola admin

Membuat halaman untuk menambah dan mengeluarkan admin supaya pergantian pengurus tidak membutuhkan mahasiswa.

- Admin dapat membuat akun admin baru dengan kata sandi sementara (D-11) dan mengeluarkan admin lain.
- Sistem menolak tindakan yang membuat jumlah admin kurang dari dua.
- Penambahan dan pengeluaran tercatat di riwayat.

Requirement: FR-13, NFR-04. Test case: T-16.

### QA-01: Uji di HP Android murah dan bekukan prototipe

Menguji prototipe pada perangkat yang mirip milik warga, memperbaiki masalah utama, lalu membekukan versi untuk ditunjukkan pada 8 Januari.

- Alur pengunjung dan admin dicoba di minimal satu HP Android murah dengan jaringan seluler.
- Temuan dicatat sebagai issue bug dengan prioritas.
- Semua temuan P0 selesai sebelum 8 Januari.
- Versi prototipe diberi tag rilis.

Requirement: NFR-01, NFR-06. Test case: T-01, T-02, T-03, T-05, T-21, T-25.

### COM-01: Video perkenalan dan cuplikan prototipe

Membuat video 45 sampai 60 detik untuk grup UMKM sebagai pengganti pertemuan daring.

- Durasi 45 sampai 60 detik, ada teks, dan terbaca di layar HP.
- Menyebut bahwa program gratis, dibuat mahasiswa KKN, dan tim yang akan mendatangi usaha mulai 9 Januari.
- Memakai data contoh, tanpa nama atau nomor warga.
- Isi disetujui tim sebelum dikirim ke grup.

Requirement: NFR-04. Test case: pemeriksaan dokumen atau hasil langsung.

### BRAND-01: Logo Etalase dan izin pemakaian lambang

Menyelesaikan logo Etalase Karangturi dan memastikan pemakaian lambang Kabupaten Gresik sudah diketahui pihak kelurahan.

- Logo Etalase tersedia dalam SVG serta ikon browser, dan terbaca pada ukuran 32 px.
- Pemakaian lambang Kabupaten Gresik dikonfirmasi ke Kasi Ekonomi kelurahan dan jawabannya dicatat.
- Bila tidak diizinkan, lambang dilepas dari halaman Tentang dan Masuk.

Requirement: NFR-04. Test case: pemeriksaan dokumen atau hasil langsung.

### ADM-04: Antrean pengajuan dan keputusan admin

Membuat antrean pendaftaran baru dan perubahan data, dengan perbandingan sebelum dan sesudah.

- Pendaftaran baru dan perubahan data dibedakan di antrean.
- Admin dapat menyetujui, meminta perbaikan dengan catatan, atau menolak dengan alasan.
- Perubahan menampilkan nilai sebelum dan sesudah hanya untuk isian yang berubah.
- Dua admin yang memutuskan pengajuan yang sama tidak menghasilkan keputusan ganda.
- Setelah keputusan, tersedia pesan WhatsApp siap kirim untuk pemilik.

Requirement: FR-10. Test case: T-10, T-11.

### MIT-01: Formulir pendaftaran mitra 3 langkah

Membuat formulir untuk pemilik usaha. Tim yang membantu saat kunjungan memakai panel admin.

- Pemilik wajib masuk dengan akunnya (D-11), dan akunnya menjadi akun pemilik setelah disetujui (D-10).
- Langkah: data usaha, produk dan harga, foto dan persetujuan.
- Isian tetap ada saat berpindah langkah, halaman dimuat ulang, atau pengiriman gagal.
- Persetujuan tayang wajib dicentang dan waktunya disimpan.
- Layar akhir menjelaskan proses pemeriksaan tanpa menjanjikan waktu yang belum disepakati.
- Kiriman masuk antrean admin dan tidak langsung tayang.

Requirement: FR-07, NFR-01. Test case: T-08.

### MIT-02: Ubah data lewat akun pemilik

Pemilik mengajukan perubahan dan memperbaiki pendaftaran dari menu Akun. Sebelumnya memakai tautan khusus, diganti oleh D-10.

- Hanya akun yang terhubung ke usaha itu yang bisa membuka dan mengirim perubahan.
- Data lama tetap tayang selama perubahan diperiksa.
- Admin dapat menghubungkan dan melepas akun, dan akun yang dilepas langsung kehilangan akses.
- Pemilik melihat status dan catatan pengurus di menu Akun.

Requirement: FR-08, NFR-02. Test case: T-09, T-10.

### MIT-03: Penyaring spam pada formulir publik

Mengurangi kiriman robot tanpa menyulitkan pemilik usaha.

- Kiriman wajib masuk dan dibatasi per akun di server.
- Kiriman sah dari beberapa usaha pada satu jaringan yang sama tetap diterima saat pendataan.
- Kiriman yang ditahan tidak memenuhi antrean admin.

Requirement: FR-07, NFR-03. Test case: T-26.

### DATA-03: Impor dan ekspor spreadsheet

Menghubungkan spreadsheet pendataan Lintang dengan website serta menyediakan cadangan yang bisa dibuka siapa saja.

- Templat kolom tersedia dan sama dengan kolom spreadsheet pendataan.
- Pratinjau impor menunjukkan baris baru, berubah, ganda, dan salah sebelum disimpan.
- Ekspor memuat semua usaha dan produk, dan hanya bisa diunduh admin.
- Isi sel yang diawali tanda rumus diamankan saat ekspor.

Requirement: FR-14, NFR-07. Test case: T-17.

### DATA-04: Pendataan lapangan dan foto 15 sampai 25 UMKM

Mengumpulkan data dan foto usaha secara langsung dengan kolom yang seragam dan persetujuan pemilik.

- Kolom wajib lengkap untuk 15 sampai 25 usaha aktif.
- Setiap usaha punya persetujuan tayang dan minimal satu foto usaha asli.
- Pemilik tahu data mana yang tampil di website.
- Data warga disimpan di spreadsheet tim, tidak pernah di repository atau issue.

Requirement: NFR-02. Test case: pemeriksaan dokumen atau hasil langsung.

### DATA-05: Pemeriksaan data asli sebelum tayang

Memastikan semua data yang tayang benar dan semua data contoh sudah hilang.

- Nomor WhatsApp, harga, jam buka, dan titik Maps setiap usaha dicek ulang.
- Tidak ada usaha, foto, atau teks contoh di produksi.
- Setiap usaha tayang punya persetujuan yang tercatat.
- Daftar usaha yang belum lengkap beserta tindak lanjutnya dicatat tanpa data pribadi di issue.

Requirement: NFR-02. Test case: T-05, T-19.

### SEO-01: SEO lokal dan pratinjau tautan

Membuat halaman mudah ditemukan untuk pencarian lokal dan menarik saat dibagikan di WhatsApp.

- Judul dan deskripsi unik di beranda, kategori, dan setiap profil usaha.
- Data terstruktur LocalBusiness hanya memuat data yang benar-benar ada.
- Sitemap memuat usaha tayang saja, sedangkan halaman admin dan akun tidak diindeks.
- Situs didaftarkan ke Google Search Console dengan akun proyek.

Requirement: NFR-05, FR-06. Test case: T-07, T-22.

### QR-01: QR beranda dan QR per usaha

Menyediakan QR siap cetak untuk poster, stiker, dan setiap usaha. Berkas cetak harus siap 21 Januari.

- QR beranda tersedia dalam format vektor untuk poster A3 dan stiker A6.
- Admin dapat mengunduh QR setiap usaha.
- Alamat di QR sudah final sebelum dicetak.
- Cetakan percobaan dipindai dari tiga HP berbeda.

Requirement: FR-15. Test case: T-23.

### SEC-01: Pemeriksaan keamanan dan privasi

Memeriksa bahwa izin, data pribadi, dan secret aman sebelum website dibuka untuk umum.

- Semua endpoint admin ditolak tanpa sesi yang sah.
- Data pribadi pemilik tidak ada di HTML, API publik, atau log.
- Riwayat Git diperiksa dan tidak memuat secret atau data warga.
- Unggahan dan isian teks tidak dapat menjalankan skrip di halaman.

Requirement: NFR-02. Test case: T-13, T-18, T-19.

### OPS-01: Panduan pengurus, cadangan, dan pemulihan

Menyiapkan panduan singkat bergambar dan membuktikan bahwa data bisa dipulihkan.

- Panduan mencakup menyetujui pengajuan, mengubah data, menyembunyikan usaha, mengganti admin, dan mengunduh cadangan.
- Satu calon pengurus menyelesaikan dua tugas hanya dengan panduan.
- Pemulihan cadangan ke database uji berhasil dan langkahnya dicatat.
- Panduan siap dicetak A4.

Requirement: NFR-04, NFR-07. Test case: T-24, T-28.

### QA-02: Uji menyeluruh dan gladi bersih

Menjalankan semua alur di produksi pada 22 Januari dan memastikan tidak ada masalah besar menjelang peluncuran.

- Semua test case P0 dijalankan di produksi dan hasilnya dicatat.
- Alur dari pendaftaran sampai tayang berhasil dengan satu usaha uji yang lalu disembunyikan.
- Tidak ada bug P0 yang terbuka.
- Rencana cadangan untuk internet lokasi yang lambat sudah dicoba.

Requirement: NFR-01, NFR-06, NFR-07. Test case: T-08, T-09, T-10, T-11, T-12, T-21, T-23.

### OPS-02: Peluncuran dan serah terima

Membuka website untuk umum dan memperagakan pemakaiannya kepada pengurus. Tanggal 23 Januari masih tentatif.

- Tanggal peluncuran dikonfirmasi koordinator UMKM dan kelurahan.
- Website berisi data asli dan dapat dibuka dari QR di lokasi.
- Minimal dua pengurus sudah masuk sebagai admin dengan akun mereka sendiri.
- Panduan tercetak diserahkan.

Requirement: NFR-04. Test case: T-23, T-28.

### QA-03: Evaluasi dan perbaikan setelah peluncuran

Merekap hasil program dan memperbaiki masalah yang ditemukan pengguna sungguhan.

- Rekap berisi jumlah usaha tayang, pengajuan masuk, dan masukan pengguna.
- Bug P0 dan P1 dari pemakaian nyata selesai atau punya tindak lanjut.
- Angka diambil dari sumber yang disebutkan, bukan perkiraan.

Requirement: NFR-04. Test case: pemeriksaan dokumen atau hasil langsung.

### OPS-03: Serah terima akun dan kepemilikan

Memastikan pengurus dapat menjalankan website setelah KKN selesai tanpa bergantung pada satu mahasiswa.

- Kepemilikan akun Google proyek, hosting, database, dan domain (bila ada) tercatat dan berpindah ke pengurus.
- Cara pemulihan akun sudah dicoba.
- Nasib repository setelah KKN diputuskan dan dicatat.
- Kontak bantuan teknis dan batas waktunya disepakati.

Requirement: NFR-04, NFR-07. Test case: T-16, T-24.

### AUTH-02: Login Google untuk pengunjung dan mitra

Menambah login supaya Tersimpan ikut ke HP lain dan mitra melihat usahanya. Pekerjaan ini boleh mundur tanpa mengganggu peluncuran.

- Semua fitur pengunjung tetap bekerja tanpa masuk.
- Usaha tersimpan di HP digabungkan ke akun setelah masuk.
- Mitra hanya melihat usaha yang terhubung ke akunnya.
- Pengguna dapat keluar dan meminta akunnya dihapus.

Requirement: FR-16. Test case: T-27.

[Indeks planning](README.md) · [Beranda dokumentasi](../README.md)
