# Model data

Skema yang berlaku ada di `database/migrations/`. Nama tabel dan kolom memakai bahasa Indonesia agar sama dengan istilah di aplikasi.

```mermaid
erDiagram
  USAHA ||--o{ PRODUK : menjual
  USAHA ||--o{ FOTO : memiliki
  PRODUK ||--o| FOTO : "foto produk"
  USAHA ||--o{ PENGAJUAN : diperbarui
  ADMIN ||--o{ PENGAJUAN : memutuskan
  ADMIN ||--o{ RIWAYAT : melakukan
  USAHA ||--o{ RIWAYAT : dicatat
  PENGGUNA ||--o{ TERSIMPAN : menyimpan
  USAHA ||--o{ USAHA_AKUN : dihubungkan
```

## Kolom usaha

| Kolom | Wajib | Tampil publik | Catatan |
| --- | --- | --- | --- |
| nama | Ya | Ya | |
| slug | Ya | Ya | Alamat halaman, tetap setelah tayang |
| kategori | Ya | Ya | Makanan, Minuman, Camilan, Oleh-oleh, Jasa, atau Toko |
| alamat | Ya | Ya | Boleh hanya RT/RW |
| whatsapp | Ya | Ya | Disimpan dalam format internasional |
| deskripsi | Tidak | Ya | |
| jam_buka | Tidak | Ya | Satu rentang per hari, boleh melewati tengah malam |
| metode_bayar | Tidak | Ya | Tunai, QRIS, transfer |
| titik_maps | Tidak | Ya | Tombol Maps muncul hanya bila diisi |
| instagram, tiktok | Tidak | Ya | Nama akun saja |
| nama_pemilik | Ya | **Tidak** | Hanya admin |
| persetujuan_pada | Ya | **Tidak** | Waktu pemilik menyetujui penayangan |
| status | Ya | **Tidak** | Lihat bagian status |
| catatan_admin | Tidak | **Tidak** | Hanya admin |
| versi | Ya | **Tidak** | Naik setiap diubah, supaya dua admin tidak saling menimpa |
| dibuat_pada, diubah_pada | Ya | Tanggal ubah saja | Disimpan UTC, ditampilkan WIB |

## Tabel lain

| Tabel | Isi utama | Aturan |
| --- | --- | --- |
| produk | usaha, nama, harga, satuan, urutan | Minimal 1 per usaha; harga boleh kosong |
| foto | jenis, isi besar, isi kecil | Disimpan sebagai teks base64, karena BLOB dari D1 lebih mahal dibaca Worker (sekitar 8 ms dibanding 0,3 ms untuk 300 KB di laptop) |
| usaha_foto | usaha, foto, urutan | Paling banyak 3 foto per usaha. Foto produk menempel di tabel produk |
| pengajuan | jenis, usaha, identitas pengirim, isi, dasar, status, putaran, catatan, pemutus | Jenis: pendaftaran atau perubahan. `dasar` menyimpan data saat perubahan dibuat. Identitas dikosongkan bila akunnya dihapus |
| pengajuan_foto | pengajuan, foto | Menjaga foto yang masih diperiksa |
| admin | identitas, nama, aktif | Minimal dua admin aktif |
| pengguna | kunci, identitas, nama | Semua akun, admin maupun bukan. `identitas` berisi email Google, nomor WhatsApp `628...`, atau nama pengguna admin. `kunci` diawali `google:` atau `sandi:` |
| sandi | pengguna, hash, sementara_sampai | Hanya untuk akun berkata sandi. Tidak ikut cadangan |
| sesi | pengguna, hash token, berakhir_pada | Dihapus saat keluar. Izin admin diperiksa ulang di setiap permintaan |
| tersimpan | pengguna, usaha | Paling banyak 200 per akun. Tanpa akun, daftar hanya ada di HP |
| usaha_akun | usaha, identitas | Akun pemilik. Terisi saat pendaftaran disetujui, atau dihubungkan admin |
| riwayat | pelaku, tindakan, usaha, sebelum, sesudah, waktu | Hanya ditambah, tidak diubah |
| batas_kiriman | hash akun atau alamat jaringan, jumlah, berakhir_pada | Hash berganti setiap jendela waktu |
| penjaga | syarat | Selalu kosong. Membatalkan transaksi bila data sudah berubah |

## Status

```mermaid
stateDiagram-v2
  direction LR
  [*] --> menunggu: pengajuan dikirim
  menunggu --> perlu_perbaikan: diminta perbaikan
  perlu_perbaikan --> menunggu: dikirim ulang
  menunggu --> disetujui
  menunggu --> ditolak
  disetujui --> [*]
  ditolak --> [*]
```

- Status di atas milik **pengajuan**. Usaha sendiri hanya punya status `tayang` atau `disembunyikan`.
- Usaha dibuat ketika pendaftaran pertama disetujui, atau ketika admin menambahkannya langsung.
- Pendaftaran yang belum disetujui hanya dapat dibuka akun pengirimnya. Setelah disetujui, akun itu menjadi akun pemilik usaha.
- Hanya satu pengajuan perubahan yang terbuka untuk setiap usaha. Kiriman berikutnya memperbarui pengajuan itu.

## Status buka

Status Buka dihitung dari `jam_buka` dalam zona Asia/Jakarta, termasuk rentang yang melewati tengah malam. Usaha tanpa jam buka tidak menampilkan status dan tidak masuk bagian Buka sekarang.

[Indeks reference](README.md) · [Beranda dokumentasi](../README.md)
