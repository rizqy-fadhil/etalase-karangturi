import { identitasGoogle, tulisIdentitas } from '../identitas';
import { catat } from './riwayat';
import { perintahAkunSandi } from './sandi';
import type { Admin, Pengguna } from './sesi';
import type { BarisUsahaAdmin } from './usaha';
import { jaga, jalankan, kini, type Db } from './umum';

/** Akun yang dihubungkan boleh mengajukan perubahan untuk usaha ini. */
export const perintahHubungkan = (db: Db, usahaId: string, identitas: string) =>
  db.prepare('INSERT INTO usaha_akun (usaha_id, identitas, dibuat_pada) VALUES (?, ?, ?)').bind(usahaId, identitas, kini());

const PALING_BANYAK = 200;

/** Menambah dan menghapus usaha tersimpan, lalu mengembalikan daftar terbarunya. */
export async function ubahTersimpan(db: Db, penggunaId: string, tambah: string[], hapus: string[]) {
  const [, , , daftar] = await db.batch<{ slug: string }>([
    db
      .prepare(
        `INSERT OR IGNORE INTO tersimpan (pengguna_id, usaha_id, dibuat_pada)
        SELECT ?, id, ? FROM usaha WHERE slug IN (SELECT value FROM json_each(?))`,
      )
      .bind(penggunaId, kini(), JSON.stringify(tambah.slice(0, PALING_BANYAK))),
    db
      .prepare(
        `DELETE FROM tersimpan WHERE pengguna_id = ? AND usaha_id IN
        (SELECT id FROM usaha WHERE slug IN (SELECT value FROM json_each(?)))`,
      )
      .bind(penggunaId, JSON.stringify(hapus.slice(0, PALING_BANYAK))),
    db
      .prepare(
        `DELETE FROM tersimpan WHERE pengguna_id = ?1 AND rowid NOT IN
        (SELECT rowid FROM tersimpan WHERE pengguna_id = ?1 ORDER BY dibuat_pada DESC LIMIT ?2)`,
      )
      .bind(penggunaId, PALING_BANYAK),
    db
      .prepare(
        `SELECT u.slug FROM tersimpan t JOIN usaha u ON u.id = t.usaha_id
        WHERE t.pengguna_id = ? ORDER BY t.dibuat_pada DESC, u.nama`,
      )
      .bind(penggunaId),
  ]);
  return daftar.results.map((baris) => baris.slug);
}

export async function usahaSaya(db: Db, identitas: string) {
  const { results } = await db
    .prepare(
      `SELECT u.id, u.slug, u.nama, u.kategori, u.alamat, u.status,
        (SELECT foto_id FROM usaha_foto WHERE usaha_id = u.id ORDER BY urutan LIMIT 1) AS foto,
        (SELECT status FROM pengajuan WHERE usaha_id = u.id AND status IN ('menunggu', 'perlu_perbaikan')) AS perubahan
      FROM usaha_akun a JOIN usaha u ON u.id = a.usaha_id WHERE a.identitas = ? ORDER BY u.nama`,
    )
    .bind(identitas)
    .all<BarisUsahaAdmin & { slug: string; perubahan: 'menunggu' | 'perlu_perbaikan' | null }>();
  return results;
}

export const milikSaya = async (db: Db, identitas: string, usahaId: string) =>
  Boolean(await db.prepare('SELECT 1 FROM usaha_akun WHERE usaha_id = ? AND identitas = ?').bind(usahaId, identitas).first());

export async function akunUsaha(db: Db, usahaId: string) {
  const { results } = await db
    .prepare('SELECT identitas FROM usaha_akun WHERE usaha_id = ? ORDER BY dibuat_pada')
    .bind(usahaId)
    .all<{ identitas: string }>();
  return results.map((baris) => baris.identitas);
}

/** Gagal dengan Bentrok bila akun sudah terhubung, atau belum terhubung saat dilepas. */
export async function ubahAkunUsaha(db: Db, admin: Admin, usahaId: string, identitas: string, hubungkan: boolean) {
  const usaha = await db.prepare('SELECT nama, whatsapp FROM usaha WHERE id = ?').bind(usahaId).first<{ nama: string; whatsapp: string }>();
  if (!usaha) return null;
  await jalankan(db, [
    ...jaga(db, 'SELECT count(*) = ? FROM usaha_akun WHERE usaha_id = ? AND identitas = ?', hubungkan ? 0 : 1, usahaId, identitas),
    hubungkan
      ? perintahHubungkan(db, usahaId, identitas)
      : db.prepare('DELETE FROM usaha_akun WHERE usaha_id = ? AND identitas = ?').bind(usahaId, identitas),
    catat(db, admin, {
      tindakan: hubungkan ? 'hubungkan_akun' : 'lepas_akun',
      usahaId,
      judul: usaha.nama,
      sesudah: { teks: tulisIdentitas(identitas) },
    }),
  ]);
  return usaha;
}

/**
 * Menghubungkan akun berkata sandi milik pemilik usaha, atau membuatkan kata sandi baru untuknya.
 * Kata sandi sementaranya selalu baru dan dikirim ke nomor itu, jadi akun yang lebih dulu dibuat
 * orang lain dengan nomor pemilik tidak bisa dipakai lagi.
 */
export async function sandiPemilik(
  db: Db,
  admin: Admin,
  usahaId: string,
  akun: { identitas: string; kunci: string },
) {
  const usaha = await db.prepare('SELECT nama, nama_pemilik AS pemilik FROM usaha WHERE id = ?').bind(usahaId).first<{ nama: string; pemilik: string }>();
  if (!usaha) return null;
  const terhubung = await milikSaya(db, akun.identitas, usahaId);
  await jalankan(db, [
    ...jaga(db, 'SELECT count(*) = ? FROM usaha_akun WHERE usaha_id = ? AND identitas = ?', terhubung ? 1 : 0, usahaId, akun.identitas),
    // Kata sandi pengurus hanya bisa diganti lewat Kelola admin.
    ...jaga(db, 'SELECT count(*) = 0 FROM admin WHERE identitas = ? AND aktif = 1', akun.identitas),
    ...(await perintahAkunSandi(db, { ...akun, nama: usaha.pemilik }, true)),
    ...(terhubung ? [] : [perintahHubungkan(db, usahaId, akun.identitas)]),
    catat(db, admin, {
      tindakan: terhubung ? 'sandi_baru' : 'hubungkan_akun',
      usahaId,
      judul: usaha.nama,
      sesudah: { teks: tulisIdentitas(akun.identitas) },
    }),
  ]);
  return usaha;
}

/** Menghapus akun beserta sesi, daftar tersimpan, dan hubungannya dengan usaha. Data usaha tetap ada. */
export const perintahHapusAkun = (db: Db, identitas: string) => [
  db.prepare('DELETE FROM usaha_akun WHERE identitas = ?').bind(identitas),
  db.prepare('UPDATE pengajuan SET identitas = NULL WHERE identitas = ?').bind(identitas),
  ...['tersimpan', 'sesi', 'sandi'].map((tabel) =>
    db.prepare(`DELETE FROM ${tabel} WHERE pengguna_id IN (SELECT id FROM pengguna WHERE identitas = ?)`).bind(identitas),
  ),
  db.prepare('DELETE FROM pengguna WHERE identitas = ?').bind(identitas),
];

/** Akun pengurus berkata sandi hanya bisa dihapus lewat Kelola admin, supaya minimal dua admin terjaga. */
export async function hapusAkun(db: Db, pengguna: Pengguna) {
  const { results } = await db.prepare('SELECT 1 FROM admin WHERE identitas = ? AND aktif = 1').bind(pengguna.identitas).all();
  if (results.length && !identitasGoogle(pengguna.identitas)) return false;
  await db.batch(perintahHapusAkun(db, pengguna.identitas));
  return true;
}
