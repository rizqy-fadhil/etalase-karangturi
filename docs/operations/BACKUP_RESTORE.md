# Cadangan dan pemulihan

Status: pemulihan berhasil dicoba dari cadangan data contoh ke database lokal kedua pada 30 Desember 2026. Isi tabel admin, foto, usaha, foto usaha, produk, dan riwayat di kedua database identik. Pemulihan ke database Cloudflare belum dicoba.

| Cadangan | Isi | Pelaku | Jadwal |
| --- | --- | --- | --- |
| Cadangan lengkap (JSON) | Semua data termasuk foto, pengajuan, admin, dan riwayat. Sesi masuk dan kata sandi tidak ikut | Pengurus | Setiap bulan, setiap minggu selama KKN, dan sebelum migrasi |
| Spreadsheet (CSV) | Usaha dan produk tanpa foto | Pengurus | Bila perlu membaca atau mengolah data |

Keduanya diunduh dari panel admin: **Akun**, lalu **Data dan cadangan**.

- Cadangan memuat data pribadi. Simpan di Google Drive proyek dengan akses terbatas, bukan di repository.
- Pemulihan selalu dicoba ke database uji lebih dulu.

## Memulihkan

Database tujuan harus kosong. Buat database baru, jangan menimpa yang lama.

1. Buat database, lalu catat ID yang muncul:

   ```sh
   npx cf d1 create --name etalase-karangturi-pulih
   ```

2. Isi dari berkas cadangan. Perintah ini juga menjalankan migrasi:

   ```sh
   npm run db:pulihkan -- cadangan-etalase-2027-01-20.json <ID database>
   ```

3. Cocokkan jumlah baris yang ditampilkan dengan angka saat cadangan diunduh.
4. Arahkan `DB` di `cloudflare.config.ts` ke database baru, tayangkan ke lingkungan uji, lalu buka tiga profil sebagai contoh.

Akun pemilik tetap terhubung setelah pulih, dan semua orang perlu masuk ulang. Kata sandi tidak ikut cadangan. Buat dulu kata sandi satu admin dengan `npm run db:admin -- <nama pengguna> "<nama>" <ID database>`, lalu buatkan kata sandi sementara untuk yang lain dari panel.

Cadangan yang diunduh sebelum migrasi 0004 tidak cocok lagi karena kolom `email` menjadi `identitas`. Unduh cadangan baru setelah migrasi itu.

Untuk latihan di laptop, tambahkan `--local` dan pakai ID bebas, misalnya `00000000-0000-4000-8000-0000000000b2`.

[Indeks operations](README.md) · [Beranda dokumentasi](../README.md)
