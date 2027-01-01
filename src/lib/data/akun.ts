import { catat } from './riwayat';
import type { Admin, Pengguna } from './sesi';
import { jaga, jalankan, kini, type Db } from './umum';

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

export async function usahaSaya(db: Db, email: string) {
  const { results } = await db
    .prepare(
      `SELECT u.id, u.nama, u.kategori, u.alamat, u.status,
        (SELECT foto_id FROM usaha_foto WHERE usaha_id = u.id ORDER BY urutan LIMIT 1) AS foto
      FROM usaha_akun a JOIN usaha u ON u.id = a.usaha_id WHERE a.email = ? ORDER BY u.nama`,
    )
    .bind(email)
    .all<Pick<import('./usaha').BarisUsahaAdmin, 'id' | 'nama' | 'kategori' | 'alamat' | 'status' | 'foto'>>();
  return results;
}

export const milikSaya = async (db: Db, email: string, usahaId: string) =>
  Boolean(await db.prepare('SELECT 1 FROM usaha_akun WHERE usaha_id = ? AND email = ?').bind(usahaId, email).first());

export async function akunUsaha(db: Db, usahaId: string) {
  const { results } = await db
    .prepare('SELECT email FROM usaha_akun WHERE usaha_id = ? ORDER BY dibuat_pada')
    .bind(usahaId)
    .all<{ email: string }>();
  return results.map((baris) => baris.email);
}

/** Gagal dengan Bentrok bila email sudah terhubung, atau belum terhubung saat dilepas. */
export async function ubahAkunUsaha(db: Db, admin: Admin, usahaId: string, email: string, hubungkan: boolean) {
  const usaha = await db.prepare('SELECT nama FROM usaha WHERE id = ?').bind(usahaId).first<{ nama: string }>();
  if (!usaha) return false;
  await jalankan(db, [
    ...jaga(db, 'SELECT count(*) = ? FROM usaha_akun WHERE usaha_id = ? AND email = ?', hubungkan ? 0 : 1, usahaId, email),
    hubungkan
      ? db.prepare('INSERT INTO usaha_akun (usaha_id, email, dibuat_pada) VALUES (?, ?, ?)').bind(usahaId, email, kini())
      : db.prepare('DELETE FROM usaha_akun WHERE usaha_id = ? AND email = ?').bind(usahaId, email),
    catat(db, admin, {
      tindakan: hubungkan ? 'hubungkan_akun' : 'lepas_akun',
      usahaId,
      judul: usaha.nama,
      sesudah: { teks: email },
    }),
  ]);
  return true;
}

/** Menghapus akun beserta sesi, daftar tersimpan, dan hubungannya dengan usaha. Data usaha tetap ada. */
export async function hapusAkun(db: Db, pengguna: Pengguna) {
  await db.batch([
    db.prepare('DELETE FROM usaha_akun WHERE email = ?').bind(pengguna.email),
    db.prepare('DELETE FROM tersimpan WHERE pengguna_id = ?').bind(pengguna.id),
    db.prepare('DELETE FROM sesi WHERE pengguna_id = ?').bind(pengguna.id),
    db.prepare('DELETE FROM pengguna WHERE id = ?').bind(pengguna.id),
  ]);
}
