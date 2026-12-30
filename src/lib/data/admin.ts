import { catat } from './riwayat';
import type { Admin } from './sesi';
import { Bentrok, idBaru, jaga, jalankan, kini, type Db } from './umum';

export const MINIMAL_ADMIN = 2;

export async function daftarAdmin(db: Db) {
  const { results } = await db
    .prepare('SELECT id, email, nama FROM admin WHERE aktif = 1 ORDER BY dibuat_pada, nama')
    .all<Admin>();
  return results;
}

export async function tambahAdmin(db: Db, admin: Admin, baru: { email: string; nama: string }) {
  const email = baru.email.toLowerCase();
  await jalankan(db, [
    ...jaga(db, 'SELECT count(*) = 0 FROM admin WHERE email = ? AND aktif = 1', email),
    db
      .prepare(
        `INSERT INTO admin (id, email, nama, dibuat_pada) VALUES (?, ?, ?, ?)
        ON CONFLICT (email) DO UPDATE SET aktif = 1, nama = excluded.nama`,
      )
      .bind(idBaru(), email, baru.nama, kini()),
    catat(db, admin, { tindakan: 'tambah_admin', judul: baru.nama, sesudah: { teks: email } }),
  ]);
}

/** Mengembalikan alasan bila ditolak, atau null bila berhasil. */
export async function keluarkanAdmin(db: Db, admin: Admin, id: string): Promise<string | null> {
  if (id === admin.id) return 'Anda tidak bisa mengeluarkan diri sendiri. Minta admin lain melakukannya.';
  const tujuan = await db
    .prepare('SELECT email, nama FROM admin WHERE id = ? AND aktif = 1')
    .bind(id)
    .first<{ email: string; nama: string }>();
  if (!tujuan) return 'Admin ini sudah dikeluarkan.';
  try {
    await jalankan(db, [
      // Dihitung di dalam transaksi, jadi dua admin yang saling mengeluarkan tidak lolos bersamaan.
      ...jaga(db, 'SELECT count(*) > ? FROM admin WHERE aktif = 1', MINIMAL_ADMIN),
      ...jaga(db, 'SELECT count(*) FROM admin WHERE id = ? AND aktif = 1', id),
      ...jaga(db, 'SELECT count(*) FROM admin WHERE id = ? AND aktif = 1', admin.id),
      db.prepare('UPDATE admin SET aktif = 0 WHERE id = ?').bind(id),
      db
        .prepare('DELETE FROM sesi WHERE pengguna_id IN (SELECT id FROM pengguna WHERE email = ?)')
        .bind(tujuan.email),
      catat(db, admin, { tindakan: 'keluarkan_admin', judul: tujuan.nama, sebelum: { teks: tujuan.email } }),
    ]);
    return null;
  } catch (sebab) {
    if (sebab instanceof Bentrok) return 'Minimal harus ada dua admin. Tambahkan admin baru dulu.';
    throw sebab;
  }
}
