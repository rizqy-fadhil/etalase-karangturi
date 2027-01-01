# Arsitektur

Status: sesuai kode per 30 Desember 2026. Teknologi disepakati pada D-09, lihat [keputusan](../planning/DECISIONS.md). Penayangan di Cloudflare belum dicoba.

## Gambaran sistem

```mermaid
flowchart TB
  P["HP pengunjung"] --> W
  M["HP mitra UMKM"] --> W
  A["HP admin"] --> W
  subgraph C["Cloudflare"]
    W["Aplikasi Astro di Workers"]
    K["Cache halaman dan foto"]
    D[("Database D1")]
    W <--> K
    W <--> D
  end
  A -. "masuk" .-> G["Google"]
  P -. "pesan" .-> WA["WhatsApp"]
  P -. "arah" .-> GM["Google Maps"]
```

Pesan dan pembayaran terjadi langsung antara pembeli dan penjual. Website hanya menyediakan tautannya.

## Bagian aplikasi

| Bagian | Tugas | Aturan |
| --- | --- | --- |
| Halaman publik | Beranda, Jelajahi, Profil, Tersimpan, Tentang | Dirender di server, JavaScript seperlunya, hanya membaca usaha tayang |
| Formulir mitra | Pendaftaran dan perubahan dari akun pemilik | Wajib masuk. Hanya membuat pengajuan, tidak pernah mengubah data tayang |
| Panel admin | Pengajuan, UMKM, Riwayat, Akun | Setiap permintaan memeriksa sesi di server |
| Lapisan data | Satu-satunya bagian yang membaca dan menulis database | Memisahkan fungsi data publik dan data admin |
| Foto | Mengecilkan di HP, memeriksa di server, menyajikan dengan cache | Alamat foto berubah bila isinya berubah |

## Alur pengajuan

```mermaid
sequenceDiagram
  participant M as Mitra
  participant W as Website
  participant D as Database
  participant A as Admin
  M->>W: Masuk dengan Google, lalu kirim pendaftaran
  W->>D: Simpan pengajuan berstatus menunggu
  W-->>M: Layar Pendaftaran terkirim
  A->>W: Periksa dan setujui
  W->>D: Simpan usaha, produk, foto, akun pemilik, dan riwayat dalam satu transaksi
  W-->>A: Pesan WhatsApp siap kirim berisi alamat halaman usaha
  A->>M: Kirim lewat WhatsApp
```

## Batas yang memengaruhi rancangan

- **CPU 10 ms per permintaan** pada paket gratis Workers. Pengecilan foto dilakukan di HP, dan halaman umum disajikan dari Workers Cache tanpa memakai CPU.
- **500 MB per database D1.** Untuk 75 usaha dengan 3 foto usaha dan 10 foto produk, kebutuhan foto sekitar 145 MB.
- **100.000 permintaan per hari.** Jawaban dari cache dan berkas statis tetap dihitung sebagai permintaan.

Aturan cache ada di `src/middleware.ts`:

- Halaman umum segar 1 menit, lalu salinan lama boleh dipakai paling lama 5 menit sambil diperbarui. Foto tayang disimpan 1 jam.
- Perubahan oleh pengurus langsung mengosongkan cache halaman umum dan foto.
- Pencarian menyaring daftar di HP, jadi semua kata memakai satu halaman dari cache. Tanpa JavaScript, server yang menyaring.
- Halaman umum tidak pernah membaca sesi. Halaman lain selalu `no-store`.

Hasil ukur CPU ada di [TESTING](../guides/TESTING.md).

## Lingkungan

| Lingkungan | Database | Kegunaan |
| --- | --- | --- |
| Lokal | Database lokal dengan data contoh | Pengembangan |
| Uji | Database uji | Pratinjau dan pengujian |
| Produksi | Database produksi | Data asli, hanya admin yang mengubah |

Data produksi tidak disalin ke lingkungan lain.

## Struktur kode

```text
src/
├── components/     # Komponen tampilan
├── layouts/        # Kerangka halaman pengunjung, mitra, dan admin
├── lib/
│   ├── data/       # Semua query database, hanya jalan di server
│   ├── usaha/      # Aturan usaha: validasi, jam buka, perbandingan, pesan WhatsApp
│   └── klien/      # Skrip yang jalan di HP
├── middleware.ts   # Sesi, izin admin, dan kepala keamanan
├── pages/          # Halaman dan endpoint
└── styles/         # Token desain
database/
├── migrations/     # Perubahan skema berurutan
├── seed/           # Data contoh fiktif
└── pulihkan.mjs    # Memulihkan cadangan
tests/              # Unit, integrasi, dan browser
```

[Indeks reference](README.md) · [Beranda dokumentasi](../README.md)
