import type { IsiUsaha } from '../usaha/tipe';
import { gabungIsi } from '../usaha/beda';
import { perintahHubungkan } from './akun';
import { catat } from './riwayat';
import type { Admin } from './sesi';
import { idBaru, jaga, jalankan, kini, type Db } from './umum';
import { bacaUsaha, denganSlug, perintahTambah, perintahUbah } from './usaha';

export type StatusPengajuan = 'menunggu' | 'perlu_perbaikan' | 'disetujui' | 'ditolak';
export type Keputusan = 'setujui' | 'minta_perbaikan' | 'tolak';

export interface Pengajuan {
  id: string;
  jenis: 'pendaftaran' | 'perubahan';
  usahaId: string | null;
  /** Akun pengirim. Kosong bila akunnya sudah dihapus. */
  identitas: string | null;
  isi: IsiUsaha;
  dasar: IsiUsaha | null;
  status: StatusPengajuan;
  catatan: string | null;
  putaran: number;
  dikirimPada: string;
  diputuskanPada: string | null;
}

const KOLOM = `id, jenis, usaha_id AS usahaId, identitas, isi, dasar, status, catatan, putaran,
  dikirim_pada AS dikirimPada, diputuskan_pada AS diputuskanPada`;

const kePengajuan = (baris: Record<string, unknown>) =>
  ({
    ...baris,
    isi: JSON.parse(baris.isi as string),
    dasar: baris.dasar ? JSON.parse(baris.dasar as string) : null,
  }) as unknown as Pengajuan;

export async function bacaPengajuan(db: Db, id: string) {
  const baris = await db
    .prepare(`SELECT ${KOLOM} FROM pengajuan WHERE id = ?`)
    .bind(id)
    .first<Record<string, unknown>>();
  return baris && kePengajuan(baris);
}

export async function pengajuanTerbuka(db: Db, usahaId: string) {
  const baris = await db
    .prepare(
      `SELECT ${KOLOM} FROM pengajuan
      WHERE usaha_id = ? AND status IN ('menunggu', 'perlu_perbaikan')`,
    )
    .bind(usahaId)
    .first<Record<string, unknown>>();
  return baris && kePengajuan(baris);
}

/** Pendaftaran milik satu akun yang masih bisa diperbaiki. */
export async function pendaftaranSaya(db: Db, identitas: string, id: string) {
  const baris = await db
    .prepare(
      `SELECT ${KOLOM} FROM pengajuan WHERE id = ? AND identitas = ? AND jenis = 'pendaftaran'
      AND status IN ('menunggu', 'perlu_perbaikan')`,
    )
    .bind(id, identitas)
    .first<Record<string, unknown>>();
  return baris && kePengajuan(baris);
}

/** Pendaftaran yang belum menjadi usaha, dari yang terbaru. */
export async function semuaPendaftaranSaya(db: Db, identitas: string) {
  const { results } = await db
    .prepare(
      `SELECT ${KOLOM} FROM pengajuan WHERE identitas = ? AND jenis = 'pendaftaran' AND status <> 'disetujui'
      ORDER BY dikirim_pada DESC LIMIT 20`,
    )
    .bind(identitas)
    .all<Record<string, unknown>>();
  return results.map(kePengajuan);
}

/** Yang menunggu diurutkan dari yang paling lama, selain itu dari yang terbaru. */
export async function daftarPengajuan(db: Db, status: StatusPengajuan[], batas = 100) {
  const urut = status.includes('menunggu') ? 'dikirim_pada' : 'coalesce(diputuskan_pada, dikirim_pada) DESC';
  const { results } = await db
    .prepare(
      `SELECT ${KOLOM} FROM pengajuan WHERE status IN (SELECT value FROM json_each(?))
      ORDER BY ${urut} LIMIT ?`,
    )
    .bind(JSON.stringify(status), batas)
    .all<Record<string, unknown>>();
  return results.map(kePengajuan);
}

export const jumlahMenunggu = async (db: Db) =>
  (await db
    .prepare("SELECT count(*) AS jumlah FROM pengajuan WHERE status = 'menunggu'")
    .first<number>('jumlah')) ?? 0;

export async function jumlahPengajuan(db: Db) {
  const { results } = await db
    .prepare('SELECT status, count(*) AS jumlah FROM pengajuan GROUP BY status')
    .all<{ status: StatusPengajuan; jumlah: number }>();
  const peta = new Map(results.map((baris) => [baris.status, baris.jumlah]));
  return (status: StatusPengajuan) => peta.get(status) ?? 0;
}

/** Foto yang masih diperiksa dicatat supaya tidak ikut dibersihkan. */
const pasangFoto = (db: Db, id: string, isi: IsiUsaha) => [
  db.prepare('DELETE FROM pengajuan_foto WHERE pengajuan_id = ?').bind(id),
  db
    .prepare('INSERT INTO pengajuan_foto (pengajuan_id, foto_id) SELECT ?, value FROM json_each(?)')
    .bind(id, JSON.stringify([...new Set([...isi.foto, ...isi.produk.flatMap((p) => p.fotoId ?? [])])])),
];

export async function kirimPendaftaran(db: Db, identitas: string, isi: IsiUsaha) {
  const id = idBaru();
  await db.batch([
    db
      .prepare(
        `INSERT INTO pengajuan (id, jenis, identitas, isi, status, dikirim_pada)
        VALUES (?, 'pendaftaran', ?, ?, 'menunggu', ?)`,
      )
      .bind(id, identitas, JSON.stringify(isi), kini()),
    ...pasangFoto(db, id, isi),
  ]);
  return id;
}

/** Mengirim ulang pengajuan yang masih terbuka. Gagal bila sudah diputuskan. */
export async function kirimUlang(
  db: Db,
  id: string,
  identitas: string,
  isi: IsiUsaha,
  dasar: IsiUsaha | null = null,
  syarat: D1PreparedStatement[] = [],
) {
  await jalankan(db, [
    ...syarat,
    ...jaga(
      db,
      "SELECT count(*) FROM pengajuan WHERE id = ? AND status IN ('menunggu', 'perlu_perbaikan')",
      id,
    ),
    db
      .prepare(
        `UPDATE pengajuan SET identitas = ?, isi = ?, dasar = ?, status = 'menunggu', putaran = putaran + 1,
        dikirim_pada = ? WHERE id = ?`,
      )
      .bind(identitas, JSON.stringify(isi), dasar && JSON.stringify(dasar), kini(), id),
    ...pasangFoto(db, id, isi),
  ]);
}

/** Setiap usaha hanya punya satu perubahan terbuka. Kiriman berikutnya memperbaruinya. */
export async function kirimPerubahan(db: Db, usahaId: string, identitas: string, versi: number, isi: IsiUsaha) {
  const usaha = await bacaUsaha(db, usahaId);
  if (!usaha) return;
  const cocok = jaga(db, 'SELECT count(*) FROM usaha WHERE id = ? AND versi = ?', usahaId, versi);
  const terbuka = await pengajuanTerbuka(db, usahaId);
  if (terbuka) {
    await kirimUlang(db, terbuka.id, identitas, isi, usaha.isi, cocok);
    return;
  }
  const id = idBaru();
  await jalankan(db, [
    ...cocok,
    db
      .prepare(
        `INSERT INTO pengajuan (id, jenis, usaha_id, identitas, isi, dasar, status, dikirim_pada)
        VALUES (?, 'perubahan', ?, ?, ?, ?, 'menunggu', ?)`,
      )
      .bind(id, usahaId, identitas, JSON.stringify(isi), JSON.stringify(usaha.isi), kini()),
    ...pasangFoto(db, id, isi),
  ]);
}

export interface HasilKeputusan {
  nama: string;
  whatsapp: string;
  jenis: Pengajuan['jenis'];
  slug: string | null;
}

/**
 * Memutuskan satu pengajuan. `putaran` dan `versi` adalah yang dilihat admin, jadi keputusan
 * ganda atau atas data yang sudah berubah dibatalkan dengan Bentrok.
 */
export async function putuskan(
  db: Db,
  admin: Admin,
  id: string,
  minta: { keputusan: Keputusan; putaran: number; versi: number | null; catatan: string | null },
): Promise<HasilKeputusan | null> {
  const pengajuan = await bacaPengajuan(db, id);
  if (!pengajuan) return null;
  const { isi, jenis } = pengajuan;
  const hasil = { nama: isi.nama, whatsapp: isi.whatsapp, jenis };
  const status: StatusPengajuan =
    minta.keputusan === 'setujui'
      ? 'disetujui'
      : minta.keputusan === 'tolak'
        ? 'ditolak'
        : 'perlu_perbaikan';

  const awal = jaga(
    db,
    "SELECT count(*) FROM pengajuan WHERE id = ? AND putaran = ? AND status = 'menunggu'",
    id,
    minta.putaran,
  );
  const tandai = (usahaId: string | null) => [
    db
      .prepare(
        `UPDATE pengajuan SET status = ?, catatan = ?, usaha_id = ?, diputuskan_pada = ?,
        diputuskan_oleh = ? WHERE id = ?`,
      )
      .bind(status, minta.catatan, usahaId, kini(), admin.id, id),
    ...(status === 'perlu_perbaikan'
      ? []
      : [db.prepare('DELETE FROM pengajuan_foto WHERE pengajuan_id = ?').bind(id)]),
  ];

  if (jenis === 'perubahan') {
    const usaha = (await bacaUsaha(db, pengajuan.usahaId!))!;
    const { id: usahaId, slug } = usaha;
    if (minta.keputusan === 'setujui') {
      const baru = gabungIsi(usaha.isi, pengajuan.dasar!, isi);
      await jalankan(db, [
        ...awal,
        ...perintahUbah(db, usahaId, minta.versi ?? 0, baru),
        ...tandai(usahaId),
        catat(db, admin, { tindakan: 'setujui_perubahan', usahaId, judul: baru.nama, sebelum: usaha.isi, sesudah: baru }),
      ]);
      return { ...hasil, slug };
    }
    await jalankan(db, [
      ...awal,
      ...tandai(usahaId),
      catat(db, admin, { tindakan: minta.keputusan, usahaId, judul: usaha.isi.nama, sesudah: { teks: minta.catatan ?? '' } }),
    ]);
    return { ...hasil, slug };
  }

  if (minta.keputusan === 'setujui') {
    const usahaId = idBaru();
    return denganSlug(db, isi.nama, async (slug) => {
      await jalankan(db, [
        ...awal,
        ...perintahTambah(db, { id: usahaId, slug, isi, persetujuanPada: pengajuan.dikirimPada }),
        ...tandai(usahaId),
        // Akun yang mendaftarkan langsung menjadi akun pemilik.
        ...(pengajuan.identitas ? [perintahHubungkan(db, usahaId, pengajuan.identitas)] : []),
        catat(db, admin, { tindakan: 'setujui_pendaftaran', usahaId, judul: isi.nama, sesudah: isi }),
      ]);
      return { ...hasil, slug };
    });
  }

  await jalankan(db, [
    ...awal,
    ...tandai(null),
    catat(db, admin, { tindakan: minta.keputusan, judul: isi.nama, sesudah: { teks: minta.catatan ?? '' } }),
  ]);
  return { ...hasil, slug: null };
}
