# Model data

Status: rancangan untuk DATA-01. Nama tabel dan kolom memakai bahasa Indonesia agar sama dengan istilah di aplikasi.

```mermaid
erDiagram
  USAHA ||--o{ PRODUK : menjual
  USAHA ||--o{ FOTO : memiliki
  PRODUK ||--o| FOTO : "foto produk"
  USAHA ||--o{ PENGAJUAN : diperbarui
  USAHA ||--o| TAUTAN_UBAH : memiliki
  ADMIN ||--o{ PENGAJUAN : memutuskan
  ADMIN ||--o{ RIWAYAT : melakukan
  USAHA ||--o{ RIWAYAT : dicatat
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
| jam_buka | Tidak | Ya | Per hari, dapat lebih dari satu rentang |
| metode_bayar | Tidak | Ya | Tunai, QRIS, transfer |
| titik_maps | Tidak | Ya | Tombol Maps muncul hanya bila diisi |
| media_sosial | Tidak | Ya | |
| nama_pemilik | Ya | **Tidak** | Hanya admin |
| persetujuan_pada | Ya | **Tidak** | Waktu pemilik menyetujui penayangan |
| status | Ya | **Tidak** | Lihat bagian status |
| catatan_admin | Tidak | **Tidak** | Hanya admin |
| dibuat_pada, diubah_pada | Ya | Tanggal ubah saja | Disimpan UTC, ditampilkan WIB |

## Tabel lain

| Tabel | Isi utama | Aturan |
| --- | --- | --- |
| produk | usaha, nama, harga, satuan, urutan | Minimal 1 per usaha; harga boleh kosong |
| foto | usaha atau produk, jenis, isi, ukuran, urutan | 1 sampai 3 foto usaha, paling banyak 1 per produk |
| pengajuan | jenis, usaha, isi, status, catatan, pemutus | Jenis: pendaftaran atau perubahan |
| tautan_ubah | usaha, hash token, dicabut_pada | Token asli hanya terlihat saat dibuat |
| admin | email, nama, aktif | Minimal dua admin aktif |
| sesi | admin, hash token, berakhir_pada | Dihapus saat keluar atau admin dikeluarkan |
| riwayat | pelaku, tindakan, usaha, sebelum, sesudah, waktu | Hanya ditambah, tidak diubah |

Tabel untuk pengguna yang masuk secara opsional dirancang pada AUTH-02.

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
- Untuk pendaftaran baru, tautan khusus dibuat saat admin meminta perbaikan atau menyetujui. Pengajuan yang belum punya usaha memakai tautan yang terikat ke pengajuannya.
- Hanya satu pengajuan perubahan yang terbuka untuk setiap usaha. Kiriman berikutnya memperbarui pengajuan itu.

## Status buka

Status Buka dihitung dari `jam_buka` dalam zona Asia/Jakarta, termasuk rentang yang melewati tengah malam. Usaha tanpa jam buka tidak menampilkan status dan tidak masuk bagian Buka sekarang.

[Indeks reference](README.md) · [Beranda dokumentasi](../README.md)
