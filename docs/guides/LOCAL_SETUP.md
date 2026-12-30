# Persiapan lokal

Status: dicoba di Linux dengan Node.js 22.24 pada 30 Desember 2026. Belum dicoba di laptop Windows Fadhil dan Mirza.

## Menjalankan aplikasi

1. Pasang [Git](https://git-scm.com/) dan [Node.js](https://nodejs.org/) 22.23.4 atau lebih baru.
2. Minta akses repository ke Fadhil, lalu jalankan:

   ```sh
   git clone https://github.com/rizqy-fadhil/etalase-karangturi.git
   cd etalase-karangturi
   npm install
   npm run dev
   ```

3. Buka http://localhost:4321.
4. Pastikan commit memakai nama dan email GitHub milik sendiri dengan `git config user.name` dan `git config user.email`.

Akun Cloudflare belum diperlukan. Aplikasi dan database D1 berjalan di laptop.

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan aplikasi dengan data lokal |
| `npm run db:migrate` | Menerapkan migrasi dari `database/migrations/` ke database lokal |
| `npm run check` | Lint, pemeriksaan tipe, test, dan build sekaligus |
| `npm run build` | Build mode produksi |
| `npm run build:uji` | Build mode uji, endpoint percobaan menyala |
| `npm run preview` | Membuka hasil build |

## Mode

| Mode | Nama Worker | Endpoint percobaan |
| --- | --- | --- |
| `development` | `etalase-karangturi-uji`, database lokal | Menyala |
| `uji` | `etalase-karangturi-uji` | Menyala |
| `production` | `etalase-karangturi` | Mati |

Nama Worker dan database diatur di `cloudflare.config.ts`. Belum ada variabel rahasia. Nanti nilainya ditulis di `.dev.vars` yang tidak ikut di-commit.

## Mengulang database lokal

Hentikan aplikasi, hapus folder `.cloudflare/state`, lalu jalankan `npm run db:migrate`.

[Indeks guides](README.md) · [Beranda dokumentasi](../README.md)
