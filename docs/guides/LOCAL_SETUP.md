# Persiapan lokal

Status: dicoba di Linux dengan Node.js 22.24 pada 30 Desember 2026. `npm install` dan `npm run dev` juga berhasil di laptop Windows Fadhil pada hari yang sama. Belum dicoba di laptop Mirza.

## Menjalankan aplikasi

1. Pasang [Git](https://git-scm.com/) dan [Node.js](https://nodejs.org/) 22.23.4 atau lebih baru.
2. Minta akses repository ke Fadhil, lalu jalankan:

   ```sh
   git clone https://github.com/rizqy-fadhil/etalase-karangturi.git
   cd etalase-karangturi
   npm install
   npm run db:migrate
   npm run db:seed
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
| `npm run db:seed` | Mengisi database lokal dengan 8 usaha contoh. Data lokal sebelumnya diganti |
| `npm run db:contoh` | Sama, ditambah pengajuan, riwayat, dan akun berkata sandi supaya panel pengurus terlihat ramai |
| `npm run db:nyata` | Mengisi 44 usaha sungguhan di sekitar Jalan Usman Sadar. Datanya dari internet, belum dicek ke pemilik, dan sebagian harga serta jam masih perkiraan. Hanya untuk laptop |
| `npm run db:admin` | Membuat admin dengan kata sandi sementara, untuk admin pertama atau saat semua admin terkunci |
| `npm run db:pulihkan` | Mengisi database kosong dari berkas cadangan, lihat [cadangan dan pemulihan](../operations/BACKUP_RESTORE.md) |
| `npm run test:browser` | Memasang ulang data contoh, lalu menjalankan test browser. Butuh Google Chrome |
| `npm run check` | Lint, pemeriksaan tipe, test, dan build sekaligus |
| `npm run build` | Build mode produksi |
| `npm run build:uji` | Build mode uji |
| `npm run preview` | Membuka hasil build |

## Mode

| Mode | Dipakai untuk | Worker dan database |
| --- | --- | --- |
| `development` | Laptop | Database lokal |
| `uji` | Mencoba sebelum tayang | `etalase-karangturi-uji` |
| `production` | Website asli | `etalase-karangturi` |

Nama Worker dan database diatur di `cloudflare.config.ts`. Setiap pull request diperiksa otomatis oleh `.github/workflows/periksa.yml`.

## Masuk sebagai admin di laptop

Buka http://localhost:4321/masuk, lalu pilih akun contoh. `admin1@contoh.id` dan `admin2@contoh.id` adalah pengurus, `warga@contoh.id` bukan. Tombol ini tidak ada di hasil build.

Setelah `npm run db:contoh`, login dengan kata sandi juga bisa dicoba. Admin memakai `karangtaruna`, pemilik usaha memakai nomor `0800 0000 090`, dan kata sandi keduanya `contoh-pudak-senja`. Akun ini hanya ada di database laptop.

Untuk mencoba login Google sungguhan, salin `.dev.vars.example` menjadi `.dev.vars` lalu isi `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET`. Berkas `.dev.vars` tidak ikut di-commit. Tanpa berkas itu, muncul peringatan `Missing required secrets` yang boleh diabaikan.

## Masalah umum

| Pesan | Penyebab dan cara mengatasi |
| --- | --- |
| `Could not read package.json` | Branch yang aktif belum memuat kerangka aplikasi. Pindah ke branch yang benar, lalu ulangi `npm install`. |
| `package-lock.json would be overwritten by checkout` | `npm install` pernah dijalankan di branch tanpa kerangka. Hapus `package-lock.json` itu, lalu pindah branch lagi. |
| `6 vulnerabilities` | Berasal dari paket bawaan Astro. Jangan jalankan `npm audit fix --force` karena akan menurunkan versi Astro. |
| `allow-scripts` untuk `workerd` | Peringatan npm. Aplikasi tetap berjalan tanpa menyetujuinya. |

## Mengulang database lokal

Hentikan aplikasi, hapus folder `.cloudflare/state`, lalu jalankan `npm run db:migrate` dan `npm run db:seed`.

[Indeks guides](README.md) · [Beranda dokumentasi](../README.md)
