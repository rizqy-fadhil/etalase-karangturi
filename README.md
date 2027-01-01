<div align="center">

<img src="docs/assets/readme-banner.svg" alt="Etalase Karangturi: usaha warga, mudah ditemukan" width="100%" />

# Etalase Karangturi

**Katalog usaha warga Kelurahan Karangturi, Gresik**

*Pembeli menemukan usaha di sekitar dan langsung menghubungi penjualnya lewat WhatsApp*

[![License: MIT](https://img.shields.io/badge/License-MIT-2B45E0?style=flat-square)](LICENSE)
![Status](https://img.shields.io/badge/Status-Siap%20diuji-FFD94A?style=flat-square)
[![Desain](https://img.shields.io/badge/Desain-Figma-1B1B2F?style=flat-square&logo=figma&logoColor=white)](https://www.figma.com/design/xA1V6FtV4cqFZ3LAUgiECP)

[Overview](#overview) •
[Fitur Utama](#fitur-utama) •
[Alur](#alur) •
[Quick Start](#quick-start) •
[Struktur Project](#struktur-project) •
[Dokumentasi](#appendix--dokumentasi) •
[Lisensi](#kontribusi--lisensi)

</div>

---

<p align="center">
  <img src="docs/assets/aplikasi/beranda.webp" alt="Beranda" width="24%" />
  <img src="docs/assets/aplikasi/profil.webp" alt="Profil usaha" width="24%" />
  <img src="docs/assets/aplikasi/daftar.webp" alt="Ajakan mendaftar" width="24%" />
  <img src="docs/assets/aplikasi/admin.webp" alt="Panel admin" width="24%" />
</p>

<p align="center">
  <img src="docs/assets/aplikasi/ringkasan-laptop.webp" alt="Ringkasan pengurus di laptop" width="98%" />
</p>

<p align="center"><em>Tangkapan layar aplikasi dengan data fiktif dan foto contoh.</em></p>

## Overview

**Etalase Karangturi** mengumpulkan usaha warga Kelurahan Karangturi dalam satu website yang ringan dibuka di HP. Pembeli dapat melihat produk, harga, jam buka, dan lokasi, lalu memesan langsung ke penjual. Tidak ada biaya pendaftaran dan tidak ada pembayaran di dalam website.

Proyek ini dibuat mahasiswa KKN BBK 9 Universitas Airlangga dan dirancang untuk diteruskan pengurus UMKM serta Karang Taruna setelah KKN selesai.

---

## Fitur Utama

| Fitur | Ringkasan |
| :--- | :--- |
| **Katalog usaha** | Banner geser, enam kategori, pencarian usaha atau produk, dan status buka. |
| **Profil usaha** | Foto, menu dan harga, jam buka, alamat, metode bayar, WhatsApp, dan Maps. |
| **Pendaftaran usaha** | Pemilik membuat akun dengan nomor WhatsApp dan kata sandi, atau memakai Google, lalu mengisi formulir tiga langkah. |
| **Akun pemilik** | Hanya akun pemilik yang bisa mengajukan perubahan, dan statusnya terlihat di menu Akun. |
| **Persetujuan admin** | Semua pengajuan diperiksa. Data lama tetap tayang sampai perubahan disetujui. |
| **Dashboard pengurus** | Ringkasan pengajuan yang menunggu, usaha tayang, dan data yang perlu dilengkapi. |
| **Mudah diteruskan** | Akun admin dibagikan dengan nama pengguna dan kata sandi sementara, data dapat diekspor, dan semua tindakan tercatat. |

Semua fitur di atas sudah dibuat dan lulus [pengujian lokal](docs/guides/TESTING.md#hasil-pengujian-lokal). Website uji sudah tayang, website asli belum. Kemajuannya ada di [issues](https://github.com/rizqy-fadhil/etalase-karangturi/issues) dan [milestones](https://github.com/rizqy-fadhil/etalase-karangturi/milestones).

---

## Alur

```mermaid
flowchart LR
  A["1. Mitra mendaftar"] --> B["2. Admin memeriksa"]
  B --> C["3. Usaha tayang"]
  C --> D["4. Pembeli menemukan"]
  D --> E["5. Pesan lewat WhatsApp"]
  C -. "ubah data lewat akun pemilik" .-> B
```

---

## Quick Start

Aplikasi memakai Astro, Cloudflare Workers, dan D1. Perlu [Node.js](https://nodejs.org/) 22.23.4 atau lebih baru.

```sh
git clone https://github.com/rizqy-fadhil/etalase-karangturi.git
cd etalase-karangturi
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Buka **http://localhost:4321**. Rinciannya ada di [persiapan lokal](docs/guides/LOCAL_SETUP.md).

Mulai dari [Project Overview](docs/PROJECT_OVERVIEW.md), lalu ambil issue berlabel [`ready`](https://github.com/rizqy-fadhil/etalase-karangturi/labels/ready).

---

## Struktur Project

```text
etalase-karangturi/
├── .github/             # Template issue, pull request, dan pemeriksaan otomatis
├── docs/
│   ├── assets/          # Banner README, tangkapan layar, dan galeri rancangan
│   ├── guides/          # Persiapan lokal, pengujian, pendataan, panduan pengurus
│   ├── operations/      # Penayangan, cadangan, dan serah terima
│   ├── planning/        # PRD, backlog, sprint, keputusan, dan test plan
│   └── reference/       # Arsitektur, model data, API, desain, dan privasi
├── database/            # Migrasi D1, data contoh, dan pemulihan cadangan
├── public/images/
│   ├── vektor/          # Gambar vektor untuk banner, kategori, dan usaha tanpa foto
│   └── logo/            # Logo kelompok KKN dan lambang Kabupaten Gresik
├── src/                 # Kode aplikasi Astro
├── tests/               # Pengujian otomatis
├── cloudflare.config.ts # Nama Worker dan database
├── CONTRIBUTING.md
└── LICENSE
```

Rincian folder kode ada di [arsitektur](docs/reference/ARCHITECTURE.md#struktur-kode).

---

## Appendix & Dokumentasi

| Appendix | Dokumen | Ringkasan Isi |
| :--- | :--- | :--- |
| **A** | **[PRD](docs/planning/PRD.md)** · **[Backlog](docs/planning/PRODUCT_BACKLOG.md)** · **[Sprint plan](docs/planning/SPRINT_PLAN.md)** | Kebutuhan, paket pekerjaan, dan jadwal sampai 29 Januari 2027. |
| **B** | **[Arsitektur](docs/reference/ARCHITECTURE.md)** · **[Model data](docs/reference/DATA_MODEL.md)** · **[Kontrak API](docs/reference/API_CONTRACT.md)** | Bagian sistem, tabel, status, halaman, dan endpoint. |
| **C** | **[Panduan desain](docs/reference/DESIGN_GUIDELINES.md)** · **[Panduan bahasa](docs/reference/UI_LANGUAGE.md)** · **[Galeri](docs/assets/screenshots/README.md)** | Warna, huruf, istilah, dan rancangan setiap layar. |
| **D** | **[Test plan](docs/planning/TEST_PLAN.md)** · **[Definition of Done](docs/planning/DEFINITION_OF_DONE.md)** | Test case dan kriteria selesai. |
| **E** | **[Keputusan dan risiko](docs/planning/DECISIONS.md)** · **[Keterlacakan](docs/planning/REQUIREMENTS_TRACEABILITY.md)** | Yang sudah disepakati, masih usulan, dan hubungannya dengan pekerjaan. |
| **F** | **[Privasi dan keamanan](docs/reference/PRIVACY_SECURITY.md)** · **[Operations](docs/operations/README.md)** | Perlindungan data, penayangan, cadangan, dan serah terima. |
| **G** | **[Pendataan usaha](docs/guides/DATA_COLLECTION.md)** · **[Panduan pengurus](docs/guides/ADMIN_GUIDE.md)** | Panduan kerja lapangan dan pengelolaan harian. |

Peta lengkap ada di **[docs/README.md](docs/README.md)**.

---

## Kontribusi & Lisensi

Baca [CONTRIBUTING.md](CONTRIBUTING.md) untuk alur issue, branch, commit, dan review.

Kode dan dokumentasi dirilis di bawah **[MIT License](LICENSE)**. Lisensi ini tidak mencakup logo kelompok KKN, lambang Kabupaten Gresik, serta foto dan data milik usaha warga.
