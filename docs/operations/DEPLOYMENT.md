# Penayangan

Status: website uji aktif sejak 30 Desember 2026 dan hanya berisi data contoh. Website asli belum ditayangkan. Setelah tayang, pastikan halaman umum memberi `Cf-Cache-Status: HIT` pada pembukaan kedua, sedangkan `/masuk`, `/akun`, dan `/admin` tidak pernah `HIT`.

## Kepemilikan akun

Semua layanan didaftarkan dengan akun Google khusus proyek. Alamat dan cara pemulihannya disimpan tim di luar repository.

| Layanan | Kegunaan | Pemilik |
| --- | --- | --- |
| Hosting dan database | Menjalankan website | Akun proyek |
| Google Cloud | Login Google | Akun proyek |
| Google Search Console | Memantau pencarian | Akun proyek |
| GitHub | Kode dan issue | Akun Fadhil sampai keputusan OPS-03 |

## Menyiapkan pertama kali

Kerjakan untuk `uji` dulu. Ulangi untuk `production` setelah berhasil, dengan nama `etalase-karangturi` tanpa akhiran `-uji`.

1. Masuk ke akun Cloudflare proyek:

   ```sh
   npx cf auth login
   ```

2. Buat database, lalu catat ID-nya:

   ```sh
   npx cf d1 create --name etalase-karangturi-uji
   ```

3. Buat tabel:

   ```sh
   npx cf d1 migrations apply <ID database> --dir database/migrations
   ```

4. Di [Google Cloud Console](https://console.cloud.google.com/auth/clients) dengan akun proyek, buat OAuth client jenis **Web application**. Isi alamat kembali `https://<alamat website>/api/masuk/google/kembali`. Di layar persetujuan, pilih pengguna **External** lalu terbitkan aplikasinya, supaya pengurus tidak dibatasi daftar penguji. Sebelum menerbitkan, isi halaman utama, `https://<alamat website>/privasi`, dan domain `<subdomain akun>.workers.dev` di bagian Branding. Kosongkan logo, karena logo membuat Google meminta verifikasi.
5. Salin `.dev.vars.example` menjadi `.dev.vars.uji`, isi dua nilainya, lalu tayangkan. Berkas itu tidak ikut di-commit:

   ```sh
   npx cf deploy --mode uji --secrets-file .dev.vars.uji
   ```

6. Tambahkan dua admin pertama. Admin berikutnya ditambahkan lewat panel:

   ```sh
   npx cf d1 query <ID database> --sql "INSERT INTO admin (id, email, nama, dibuat_pada) VALUES (lower(hex(randomblob(16))), 'email-huruf-kecil@contoh.id', 'Nama', strftime('%Y-%m-%dT%H:%M:%fZ'))"
   ```

7. Hubungkan repository di Cloudflare lewat **Workers Builds** supaya perubahan di `main` tayang otomatis, dengan perintah `npx cf deploy --mode production`.
8. Setelah alamatnya final (W-05), daftarkan `https://<alamat website>/sitemap.xml` di Google Search Console.

| Variabel rahasia | Kegunaan |
| --- | --- |
| `GOOGLE_CLIENT_ID` | Mengenali aplikasi di login Google |
| `GOOGLE_CLIENT_SECRET` | Menukar kode login Google |

## Alur menayangkan

1. Pull request diperiksa di alamat pratinjau.
2. Migrasi database dijalankan di lingkungan uji.
3. Pull request di-merge ke `main`.
4. Unduh cadangan, lalu jalankan migrasi produksi sebelum kode yang membutuhkannya.
5. Beranda, satu profil, dan login admin diperiksa di produksi.

## Bila penayangan bermasalah

Kembalikan ke versi sebelumnya lewat layanan hosting, lalu catat waktu, gejala, dan commit di issue bug. Migrasi dirancang agar kode versi sebelumnya tetap berjalan.

[Indeks operations](README.md) · [Beranda dokumentasi](../README.md)
