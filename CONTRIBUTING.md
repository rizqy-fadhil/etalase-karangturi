# Alur kontribusi

Workflow: **issue → branch → pengujian → pull request → review → merge**.

## Tanggung jawab

| Anggota | Rencana tanggung jawab |
| --- | --- |
| Fadhil (`rizqy-fadhil`) | Kerangka aplikasi, penayangan, login, panel admin, ubah data mitra, keamanan |
| Mirza | Database, komponen, halaman pengunjung, formulir mitra, impor, SEO, QR, panduan pengurus |
| Lintang | Pendataan, pemeriksaan data, dan evaluasi |

Pembagian ini masih usulan. Rinciannya ada di [alokasi sprint](docs/planning/SPRINT_ALLOCATION.md). Issue Mirza dan Lintang ditugaskan setelah username GitHub mereka tersedia.

## Issues dan milestone

- Satu issue berisi satu deliverable yang dapat diperiksa dan satu penanggung jawab.
- Gunakan ID dari [product backlog](docs/planning/PRODUCT_BACKLOG.md) pada judul, misalnya `[UI-02] Halaman Beranda`.
- Pekerjaan baru ditambahkan ke backlog dan dibuatkan issue sebelum dikerjakan.
- Milestone mengikuti empat sprint di [sprint plan](docs/planning/SPRINT_PLAN.md).

| Kelompok label | Label |
| --- | --- |
| Area | `planning`, `environment`, `data`, `ui`, `auth`, `admin`, `partner`, `field`, `testing`, `operations`, `document`, `communication` |
| Prioritas | `P0`, `P1`, `P2` |
| Status | `ready`, `blocked`, `in-progress`, `in-review` |
| Jenis | `bug` |

Issue berstatus `blocked` diubah menjadi `ready` setelah semua dependensinya selesai. Issue `Done` ditutup.

## Branch dan pull request

- Nama branch memakai jenis, nomor issue, dan ringkasan: `feat/12-halaman-beranda`, `fix/34-jam-buka`, `docs/56-panduan-pengurus`.
- Nama branch tidak memakai nama alat bantu.
- Satu branch berfokus pada satu issue atau beberapa issue yang saling bergantung.
- Commit awal perencanaan langsung masuk ke `main` karena repository masih kosong. Setelah itu, semua perubahan lewat pull request.
- Fadhil dan Mirza saling meninjau. Bila hanya satu orang tersedia, tulis hasil pemeriksaan sendiri di pull request.
- Pakai `Closes #N` hanya bila semua acceptance criteria terpenuhi. Selain itu pakai `Refs #N`.

## Format commit

Ikuti [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) dalam satu baris berbahasa Indonesia:

```text
<type>(<scope>): <ringkasan perubahan>
```

Type: `docs`, `feat`, `fix`, `test`, `refactor`, `perf`, `build`, `ci`, dan `chore`.

```text
docs(planning): susun baseline perencanaan
feat(beranda): tambahkan banner geser (#7)
fix(jam-buka): hitung rentang yang melewati tengah malam (#9)
```

### Identitas commit

- Author dan committer adalah anggota tim yang bertanggung jawab atas perubahan.
- Jangan menambahkan `Co-Authored-By` atau atribusi lain untuk alat bantu, termasuk AI.
- Periksa sebelum push:

  ```sh
  git log origin/main..HEAD --format="%an <%ae> | %cn <%ce> | %s%n%b"
  ```

- Saat squash merge, periksa kolom pesan di GitHub dan hapus baris co-author milik alat bantu.

## Data dan secret

Repository, issue, dan pull request tidak boleh memuat data warga atau secret. Baca [privasi dan keamanan](docs/reference/PRIVACY_SECURITY.md).

## Pemeriksaan sebelum pull request

1. Baca ulang diff dan pastikan hanya memuat perubahan yang dimaksud.
2. Jalankan pemeriksaan di [panduan pengujian](docs/guides/TESTING.md).
3. Periksa halaman di lebar 360 px dan 1280 px.
4. Perbarui dokumen yang terdampak. Perubahan scope juga dicatat di [keputusan](docs/planning/DECISIONS.md).
5. Tulis hasil sebenarnya, termasuk yang belum diuji.
