# Panduan desain

Acuan utama adalah [design system di Figma](https://www.figma.com/design/xA1V6FtV4cqFZ3LAUgiECP). Dokumen ini menyalin nilainya agar mudah dipakai di kode. Tampilan setiap layar ada di [galeri](../assets/screenshots/README.md).

## Prinsip

- Ceria di warna, tenang di tata letak. Latar putih, satu warna aksi, dan pastel hanya untuk kategori dan ajakan.
- Dibuat untuk HP lebih dulu, lalu menyesuaikan layar lebar.
- Foto produk menjadi daya tarik utama. Warna dan hiasan tidak bersaing dengannya.
- Satu tindakan utama per layar.
- Informasi yang tidak ada disembunyikan, bukan diisi tanda kosong.
- Halaman pengurus memakai dasar yang sama, tetapi hampir tanpa pastel dan dengan judul yang lebih tipis.

## Warna

Nilai di kode ada di `src/styles/global.css`.

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| biru | `#2B45E0` | Tombol utama dan tautan |
| biru-tua | `#2036BD` | Tombol utama saat disentuh |
| biru-muda | `#E6EAFF` | Menu aktif, tombol kedua, kotak perubahan |
| tinta | `#1B1B2F` | Teks utama, tombol gelap, pilihan aktif |
| redup | `#5E6072` | Teks pendamping |
| malam | `#12183F` | Panel utama di halaman pengurus |
| abu, panel | `#F3F3F7`, `#F6F6F9` | Kolom isian dan kotak lembut |
| garis, garis-tegas | `#E9E9F0`, `#D9DAE3` | Garis pemisah dan tepi tombol |
| kuning | `#FFD94A` | Sorotan dan poster QR |
| kuning-muda, kuning-tua | `#FFF1BF`, `#6A4B00` | Status menunggu |
| hijau-muda, hijau-tua | `#D4F5E2`, `#17633F` | Status buka dan tayang |
| merah-muda, merah | `#FDE8E6`, `#B3261E` | Galat dan tindakan berbahaya |
| hati | `#D6336C` | Tanda usaha tersimpan |

| Kategori | Pastel |
| --- | --- |
| Makanan | `#CDEFD3` |
| Minuman | `#BFE3FF` |
| Camilan | `#FFD3AE` |
| Oleh-oleh | `#FFC4DC` |
| Jasa | `#DCCBFF` |
| Toko | `#FFE88A` |

Teks di atas warna apa pun minimal punya kontras 4,5:1. Di atas pastel, pakai warna tinta.

## Huruf

Satu keluarga huruf: **Plus Jakarta Sans**. Berkas huruf disajikan dari situs sendiri.

| Gaya | Ukuran / tinggi baris | Ketebalan |
| --- | --- | --- |
| Judul layar | 34 / 38 | ExtraBold |
| Judul halaman pengurus | 30 / 36, di laptop 34 / 41 | Medium |
| Judul bagian | 20 / 26 | ExtraBold |
| Isi | 15 / 23 | Regular |
| Tombol | 15 | Bold |
| Keterangan | 13 / 19 | Medium |
| Label navigasi | 11 / 14 | SemiBold |

## Bentuk

- Tombol dan pilihan berbentuk pil, tinggi 52 px atau 44 px untuk yang ringkas.
- Sudut foto dan panel 24 sampai 32 px, kolom isian 18 px.
- Area sentuh minimal 44 x 44 px.
- Kartu usaha yang berdampingan selalu sejajar: nama mendapat ruang dua baris, dan yang lebih panjang dipotong dengan tanda …
- Dialog muncul dari bawah layar di HP.

## Navigasi

| Tampilan | Isi navigasi |
| --- | --- |
| Pengunjung | Beranda, Jelajahi, Daftar Usaha, Tersimpan, Akun |
| Pengurus di HP | Ringkasan, Pengajuan, UMKM, Riwayat, Akun |
| Pengurus di laptop (mulai 1024 px) | Menu samping: Ringkasan, Pengajuan, UMKM, Cetak QR, Riwayat, Data dan cadangan |

Formulir tidak memakai navigasi bawah agar pengisi tidak keluar tanpa sengaja.

## Ikon

Ikon di Figma berasal dari [Lucide](https://lucide.dev/), ukuran 24 px dengan garis 2 px. Gunakan pustaka Lucide di kode, bukan menggambar ulang.

## Aset gambar

| Folder | Isi | Aturan |
| --- | --- | --- |
| `public/images/logo/` | Logo kelompok KKN dan lambang Kabupaten Gresik | Jangan mengubah warna, bentuk, atau perbandingan ukuran |
| `database/seed/foto/` | Foto produk contoh | Gambar buatan AI, hanya dipasang `npm run db:seed` di laptop dan tidak ikut ditayangkan |
| `public/images/vektor/` | Gambar vektor untuk banner, kategori, dan usaha yang belum punya foto. Pilihannya diatur di `src/lib/vektor.ts` | Digambar untuk proyek ini |
| `public/images/tim-bbk9.webp` | Foto tim di halaman pembuat website | Hanya dengan izin orang di dalamnya |
| `docs/assets/` | Gambar dokumentasi | Tidak ikut tayang di website |

[Indeks reference](README.md) · [Beranda dokumentasi](../README.md)
