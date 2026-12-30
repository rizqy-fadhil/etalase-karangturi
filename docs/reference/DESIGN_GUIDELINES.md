# Panduan desain

Acuan utama adalah [design system di Figma](https://www.figma.com/design/xA1V6FtV4cqFZ3LAUgiECP). Dokumen ini menyalin nilainya agar mudah dipakai di kode. Tampilan setiap layar ada di [galeri](../assets/screenshots/README.md).

## Prinsip

- Dibuat untuk HP lebih dulu, lalu menyesuaikan layar lebar.
- Foto produk menjadi daya tarik utama. Warna dan hiasan tidak bersaing dengannya.
- Satu tindakan utama per layar.
- Informasi yang tidak ada disembunyikan, bukan diisi tanda kosong.

## Warna

![Palet warna](../assets/screenshots/design-system-warna.png)

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| primer/50 | `#F0F6F9` | Latar biru sangat lembut |
| primer/100 | `#DCEBF1` | Tombol kedua dan kotak info |
| primer/600 | `#16698A` | Tautan dan ikon |
| primer/700 | `#0E4F6B` | Warna utama: kepala dan tombol |
| primer/900 | `#08364A` | Latar gelap banner |
| aksen/100 | `#FBF1D6` | Latar status menunggu |
| aksen/500 | `#E9B949` | Aksen kecil di logo |
| aksen/800 | `#6B4E09` | Teks di atas kuning |
| daun/100 | `#E3F0E6` | Latar status tayang |
| daun/600 | `#2F7A4F` | Tombol WhatsApp dan berhasil |
| daun/800 | `#256340` | Teks di atas hijau muda |
| netral/0 | `#FFFFFF` | Kartu dan formulir |
| netral/50 | `#F3F6F8` | Latar halaman |
| netral/200 | `#D3DCE1` | Garis tepi |
| teks/utama | `#17242B` | Judul dan isi |
| teks/redup | `#55646D` | Keterangan |
| bahaya/100 | `#FBE9E7` | Latar tombol tolak |
| bahaya/600 | `#B3372B` | Teks tolak dan galat |

Kuning `aksen/500` tidak dipakai untuk teks di atas putih karena kontrasnya rendah.

## Huruf

Satu keluarga huruf: **Plus Jakarta Sans**. Berkas huruf disajikan dari situs sendiri.

![Skala huruf](../assets/screenshots/design-system-huruf.png)

| Gaya | Ukuran / tinggi baris | Ketebalan |
| --- | --- | --- |
| Judul Besar | 26 / 34 | ExtraBold |
| Judul | 20 / 28 | Bold |
| Subjudul | 16 / 24 | Bold |
| Isi | 15 / 23 | Regular |
| Isi Tebal | 15 / 22 | SemiBold |
| Tombol | 15 / 22 | Bold |
| Kecil | 13 / 19 | Medium |
| Kecil Tebal | 13 / 18 | SemiBold |
| Label Navigasi | 11 / 14 | SemiBold |

## Jarak dan sudut

- Jarak: 4, 8, 12, 16, 24, dan 32 px.
- Sudut: 8, 12, 16, 20, dan 999 px untuk bentuk pil.
- Area sentuh minimal 44 x 44 px.

## Navigasi

| Tampilan | Isi navigasi bawah |
| --- | --- |
| Pengunjung | Beranda, Jelajahi, Daftar Usaha, Tersimpan, Akun |
| Admin | Pengajuan, UMKM, Riwayat, Akun |

Formulir mitra tidak memakai navigasi bawah agar pengisi tidak keluar tanpa sengaja.

## Ikon

Ikon di Figma berasal dari [Lucide](https://lucide.dev/), ukuran 24 px dengan garis 2 px. Gunakan pustaka Lucide di kode, bukan menggambar ulang.

## Aset gambar

| Folder | Isi | Aturan |
| --- | --- | --- |
| `public/images/logo/` | Logo kelompok KKN dan lambang Kabupaten Gresik | Jangan mengubah warna, bentuk, atau perbandingan ukuran |
| `database/seed/foto/` | Foto produk contoh | Gambar buatan AI, hanya dipasang `npm run db:seed` di laptop dan tidak ikut ditayangkan |
| `public/images/banner/` | Gambar banner beranda | Gambar buatan AI, diganti atau disetujui sebelum tayang |
| `docs/assets/` | Gambar dokumentasi | Tidak ikut tayang di website |

[Indeks reference](README.md) · [Beranda dokumentasi](../README.md)
