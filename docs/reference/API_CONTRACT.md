# Kontrak halaman dan API

Alamat profil usaha tidak boleh berubah setelah QR dicetak.

## Halaman

| Alamat | Halaman | Akses |
| --- | --- | --- |
| `/` | Beranda | Umum |
| `/jelajahi?q=&kategori=` | Jelajahi dan pencarian. Dengan JavaScript, kata ditulis di `#cari=` | Umum |
| `/usaha/{slug}` | Profil usaha | Umum |
| `/usaha/{slug}/menu` | Semua menu | Umum |
| `/tersimpan` | Tersimpan | Umum, data di HP atau akun |
| `/akun` dan `/masuk` | Akun dan masuk | Umum |
| `/akun/usaha/{id}` | Ubah data usaha sendiri | Akun yang dihubungkan admin |
| `/tentang` | Tentang | Umum |
| `/privasi` | Kebijakan privasi | Umum |
| `/daftar` | Pendaftaran 3 langkah | Umum |
| `/ubah/{token}` | Ubah data usaha | Pemegang tautan khusus |
| `/admin/pengajuan` | Antrean dan pemeriksaan | Admin |
| `/admin/umkm`, `/admin/umkm/tambah`, `/admin/umkm/{id}`, `/admin/umkm/{id}/ubah` | Daftar, tambah, dan ubah usaha | Admin |
| `/admin/riwayat` | Riwayat | Admin |
| `/admin/data` | Impor, ekspor, dan cadangan | Admin |
| `/admin/qr` dan `/admin/cetak` | QR, stiker A6, dan poster A3 | Admin |
| `/admin/panduan` | Panduan pengurus siap cetak | Admin |
| `/admin/akun` dan `/admin/kelola` | Akun dan kelola admin | Admin |

## Endpoint

| Metode dan alamat | Fungsi | Akses |
| --- | --- | --- |
| `POST /api/foto` | Menyimpan satu foto yang sudah dikecilkan, dalam ukuran besar dan kecil | Umum, dibatasi |
| `GET /foto/{id}/{besar\|kecil}` | Menyajikan foto dengan cache | Umum, hanya usaha tayang |
| `GET /tersimpan/daftar?slug=` | Potongan halaman berisi usaha tersimpan | Umum |
| `POST /api/pengajuan` | Mengirim pendaftaran | Umum, dibatasi |
| `POST /api/ubah/{token}` | Mengirim perubahan atau perbaikan pendaftaran | Tautan khusus, dibatasi |
| `GET /api/masuk/google` dan `GET /api/masuk/google/kembali` | Login Google | Umum |
| `POST /api/keluar` | Mengakhiri sesi | Sesi aktif |
| `POST /api/tersimpan` | Menambah atau menghapus usaha tersimpan di akun | Sesi aktif |
| `POST /api/akun/usaha/{id}` | Mengirim perubahan usaha sendiri | Akun yang dihubungkan admin, dibatasi |
| `POST /api/akun/hapus` | Menghapus akun | Sesi aktif |
| `POST /api/admin/pengajuan/{id}/keputusan` | Setujui, minta perbaikan, atau tolak | Admin |
| `POST /api/admin/usaha` dan `PUT /api/admin/usaha/{id}` | Tambah dan ubah usaha | Admin |
| `POST /api/admin/usaha/{id}/status` | Tayangkan atau sembunyikan | Admin |
| `POST` dan `DELETE /api/admin/usaha/{id}/tautan` | Buat ulang atau cabut tautan khusus | Admin |
| `POST` dan `DELETE /api/admin/usaha/{id}/akun` | Hubungkan atau lepas akun pemilik | Admin |
| `POST /api/admin/pengajuan/{id}/tautan` | Buat ulang tautan perbaikan pendaftaran | Admin |
| `POST /api/admin/admin` dan `POST /api/admin/admin/{id}/keluarkan` | Kelola admin | Admin |
| `POST /api/admin/impor?pratinjau=1` | Memeriksa isi spreadsheet tanpa menyimpan | Admin |
| `POST /api/admin/impor` | Menyimpan satu usaha dari spreadsheet | Admin |
| `GET /api/admin/ekspor/usaha.csv` dan `templat.csv` | Mengunduh spreadsheet dan templatnya | Admin |
| `GET /api/admin/cadangan?tabel=&setelah=` | Membaca cadangan lengkap sedikit demi sedikit | Admin |
| `GET /api/admin/qr.svg?usaha=` | Mengunduh QR beranda atau QR usaha | Admin |

## Bentuk galat

```json
{
  "galat": {
    "kode": "ISIAN_TIDAK_SAH",
    "pesan": "Periksa lagi isian yang ditandai.",
    "kolom": { "whatsapp": "Nomor WhatsApp belum lengkap." }
  }
}
```

| Kode | Status HTTP | Arti |
| --- | ---: | --- |
| `ISIAN_TIDAK_SAH` | 400 | Ada kolom yang salah |
| `BELUM_MASUK` | 401 | Sesi tidak ada atau berakhir |
| `TIDAK_BERHAK` | 403 | Akun tidak punya izin |
| `TIDAK_DITEMUKAN` | 404 | Data atau tautan tidak berlaku |
| `SUDAH_BERUBAH` | 409 | Data sudah diubah atau diputuskan orang lain |
| `TERLALU_BESAR` | 413 | Kiriman melebihi batas ukuran |
| `TERLALU_SERING` | 429 | Kiriman dibatasi sementara |

Setiap permintaan selain `GET` harus membawa header `Origin` dari situs yang sama.

Galat server tidak menampilkan detail teknis ke pengguna.

[Indeks reference](README.md) · [Beranda dokumentasi](../README.md)
