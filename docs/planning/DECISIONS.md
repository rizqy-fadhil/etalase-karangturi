# Keputusan, usulan, dan risiko

Baseline 30 Desember 2026, Asia/Jakarta. `Disepakati` berarti sudah diputuskan Fadhil. `Usulan` adalah rancangan yang masih bisa diganti. `Menunggu` membutuhkan jawaban pihak lain.

## Keputusan proyek

| ID | Keputusan | Status | Dampak |
| --- | --- | --- | --- |
| D-01 | Website punya tiga tampilan: pengunjung, mitra UMKM, dan admin | Disepakati | Menggantikan ide awal yang hanya memakai spreadsheet |
| D-02 | Mitra mendaftar lewat formulir tanpa login, dan semua data disetujui admin | Bagian tanpa login diganti D-10 | Antrean pengajuan tetap berlaku |
| D-03 | Peran admin diserahkan ke Karang Taruna setelah KKN | Disepakati | Pergantian admin dan panduan harus mudah |
| D-04 | Login opsional untuk pengunjung | Disepakati, untuk mitra diganti D-10 | Melihat, mencari, menyimpan, dan memesan tetap tanpa akun |
| D-05 | Navigasi bawah, banner geser, dan palet warna sendiri yang lebih dewasa | Disepakati | Mengikuti design system di Figma |
| D-06 | Logo kelompok KKN dan lambang Kabupaten Gresik tampil di website | Disepakati | Pemakaian lambang tetap dikonfirmasi, lihat W-03 |
| D-07 | Repository berada di akun pribadi Fadhil | Disepakati | Pemindahan setelah KKN diputuskan di OPS-03 |
| D-08 | Commit memakai identitas anggota tim, tanpa atribusi alat bantu | Disepakati | Berlaku seterusnya, lihat [panduan kontribusi](../../CONTRIBUTING.md) |
| D-09 | Teknologi memakai Astro, Cloudflare Workers, dan D1 (sebelumnya usulan A-01) | Disepakati 30 Desember 2026 | Batas CPU, foto, dan login Google tetap dibuktikan pada layanan sebenarnya di ENV-01 |
| D-10 | Mendaftarkan dan mengubah usaha wajib masuk dengan Google. Hanya akun pemilik yang bisa mengajukan perubahan. Usaha milik orang tanpa akun Google diisi dan diubah admin. Tautan khusus dihapus | Disepakati 30 Desember 2026 | Setiap perubahan jelas asal akunnya, dan semua tetap diperiksa admin karena akun tidak membuktikan kepemilikan usaha |
| D-11 | Akun bisa dibuat dengan kata sandi, selain Google. Warga memakai nomor WhatsApp, sedangkan akun admin memakai nama pengguna dan kata sandi sementara | Disepakati 1 Januari 2027 | Akun admin bisa diserahkan ke Karang Taruna tanpa akun Google. Melengkapi D-10. Aturannya ada di [privasi dan keamanan](../reference/PRIVACY_SECURITY.md#kata-sandi) |
| D-12 | Desain baru: latar putih, biru, pastel per kategori, dan dashboard pengurus yang lebih tenang | Disepakati 1 Januari 2027 | Menggantikan palet di D-05. Nilainya ada di [panduan desain](../reference/DESIGN_GUIDELINES.md) |
| D-13 | Website punya halaman khusus pembuatnya, BBK 9 Karangturi | Disepakati 1 Januari 2027 | Halaman `/kredit` |
| D-14 | Gambar makanan buatan AI diganti gambar vektor, dan data percobaan memakai usaha sungguhan di sekitar Jalan Usman Sadar | Disepakati 1 Januari 2027 | Data ini tidak ditayangkan sebelum dicek dan disetujui pemiliknya. Nomor telepon tidak disimpan di repository |

## Usulan teknis

| ID | Usulan | Alasan singkat | Dibuktikan di |
| --- | --- | --- | --- |
| A-02 | Foto dikecilkan di HP lalu disimpan di database, disajikan dengan cache | Tidak perlu layanan penyimpanan terpisah | ENV-01, DATA-02 |
| A-03 | Paling banyak 3 foto usaha dan 1 foto per produk; tanpa foto memakai ikon | Hemat kuota dan tidak menyesatkan pembeli | DATA-02, UI-04 |
| A-05 | Usaha disembunyikan, bukan dihapus | Kesalahan pengurus bisa dibatalkan | ADM-02 |
| A-06 | Login Google dengan daftar email admin | Diganti D-11, login Google tetap tersedia | AUTH-01 |
| A-07 | Satu QR beranda untuk stiker bersama dan satu QR per usaha | Stiker tetap berlaku walau daftar usaha berubah | QR-01 |
| A-08 | Akun layanan dimiliki akun Google proyek | Serah terima tidak bergantung pada satu mahasiswa | ENV-02, OPS-03 |

### Pilihan teknologi untuk A-01

Fadhil memilih baris pertama pada 30 Desember 2026. Perbandingan disimpan sebagai catatan alasan.

| Pilihan | Kelebihan | Kekurangan |
| --- | --- | --- |
| **Astro + Cloudflare Workers + D1** (dipilih) | Halaman sangat ringan, database tidak berhenti karena jarang dipakai | Batas CPU 10 ms per permintaan perlu diuji |
| Next.js + Cloudflare Workers + D1 | Anggota yang sudah mengenal React lebih cepat menyesuaikan | JavaScript di HP lebih banyak dan batas CPU lebih mudah tercapai |
| Next.js + Vercel + Supabase | Alat lengkap dan banyak contoh | Proyek gratis Supabase berhenti setelah satu minggu tanpa aktivitas |

Bila percobaan di layanan sebenarnya gagal, pilihan lain dibuka kembali sebelum peluncuran.

Usulan A-02 sampai A-07, selain A-04 yang batal karena D-10, sudah diterapkan di kode dan lulus pengujian lokal. Statusnya tetap usulan sampai disetujui Fadhil lewat review.

## Menunggu jawaban

| ID | Pertanyaan | Ditanyakan ke | Batas |
| --- | --- | --- | --- |
| W-02 | Peluncuran 23 atau 24 Januari | Koordinator UMKM | Sebelum materi cetak dibuat |
| W-03 | Izin memakai lambang Kabupaten Gresik | Kasi Ekonomi kelurahan | Sebelum peluncuran |
| W-04 | Siapa minimal dua calon pengurus | Koordinator UMKM dan Karang Taruna | 18 Januari |
| W-05 | Memakai alamat gratis atau membeli domain | Fadhil dan Mirza | Sebelum QR dicetak |
| W-06 | Username GitHub Mirza dan Lintang | Fadhil | Sprint 1 |

## Risiko

| Risiko | Dampak | Penanganan |
| --- | --- | --- |
| Batas layanan gratis tidak cukup | Halaman gagal dibuka | Uji di ENV-01 sebelum peluncuran; pakai cache; siapkan pilihan pengganti |
| Sprint 1 hanya sepuluh hari | Prototipe tidak lengkap | Ikuti [urutan pemotongan](SPRINT_PLAN.md#urutan-bila-waktu-kurang) |
| Pemilik usaha sulit mengisi formulir | Sedikit pendaftar | Tim memasukkan data lewat panel admin saat kunjungan |
| Data cepat usang | Pembeli kecewa | Perubahan lewat akun pemilik, tanggal pembaruan, dan pengecekan berkala oleh pengurus |
| Pengurus berganti | Website tidak terurus | Minimal dua admin, panduan singkat, dan akun milik proyek |
| Alamat website berubah setelah QR dicetak | QR tidak berfungsi | W-05 diputuskan sebelum cetak |
| Orang lain mendaftarkan usaha yang bukan miliknya | Data usaha dikuasai akun yang salah | Admin mengecek lewat nomor WhatsApp usaha sebelum menyetujui, dan akun dapat dilepas |
| Pemilik atau pengurus lupa kata sandi | Tidak bisa masuk | Pengurus membuatkan kata sandi sementara. Bila semua admin terkunci, pakai `npm run db:admin` |
| Akun admin dipakai bersama | Riwayat tidak menunjukkan siapa pelakunya | Sarankan satu akun per orang, dan ganti kata sandi saat pengurus berganti |

[Indeks planning](README.md) · [Beranda dokumentasi](../README.md)
