import { catat } from './riwayat';
import type { Admin } from './sesi';
import { Bentrok, idBaru, jaga, jalankan, kini, type Db } from './umum';

export const MINIMAL_ADMIN = 2;

export async function daftarAdmin(db: Db) {
  const { results } = await db
    .prepare('SELECT id, identitas, nama FROM admin WHERE aktif = 1 ORDER BY dibuat_pada, nama')
    .all<Admin>();
  return results;
}

export async function tambahAdmin(db: Db, admin: Admin, baru: { identitas: string; nama: string }) {
  const identitas = baru.identitas.toLowerCase();
  await jalankan(db, [
    ...jaga(db, 'SELECT count(*) = 0 FROM admin WHERE identitas = ? AND aktif = 1', identitas),
    db
      .prepare(
        `INSERT INTO admin (id, identitas, nama, dibuat_pada) VALUES (?, ?, ?, ?)
        ON CONFLICT (identitas) DO UPDATE SET aktif = 1, nama = excluded.nama`,
      )
      .bind(idBaru(), identitas, baru.nama, kini()),
    catat(db, admin, { tindakan: 'tambah_admin', judul: baru.nama, sesudah: { teks: identitas } }),
  ]);
}

/** Mengembalikan alasan bila ditolak, atau null bila berhasil. */
export async function keluarkanAdmin(db: Db, admin: Admin, id: string): Promise<string | null> {
  if (id === admin.id) return 'Anda tidak bisa mengeluarkan diri sendiri. Minta admin lain melakukannya.';
  const tujuan = await db
    .prepare('SELECT identitas, nama FROM admin WHERE id = ? AND aktif = 1')
    .bind(id)
    .first<{ identitas: string; nama: string }>();
  if (!tujuan) return 'Admin ini sudah dikeluarkan.';
  try {
    await jalankan(db, [
      // Dihitung di dalam transaksi, jadi dua admin yang saling mengeluarkan tidak lolos bersamaan.
      ...jaga(db, 'SELECT count(*) > ? FROM admin WHERE aktif = 1', MINIMAL_ADMIN),
      ...jaga(db, 'SELECT count(*) FROM admin WHERE id = ? AND aktif = 1', id),
      ...jaga(db, 'SELECT count(*) FROM admin WHERE id = ? AND aktif = 1', admin.id),
      db.prepare('UPDATE admin SET aktif = 0 WHERE id = ?').bind(id),
      db
        .prepare('DELETE FROM sesi WHERE pengguna_id IN (SELECT id FROM pengguna WHERE identitas = ?)')
        .bind(tujuan.identitas),
      catat(db, admin, { tindakan: 'keluarkan_admin', judul: tujuan.nama, sebelum: { teks: tujuan.identitas } }),
    ]);
    return null;
  } catch (sebab) {
    if (sebab instanceof Bentrok) return 'Minimal harus ada dua admin. Tambahkan admin baru dulu.';
    throw sebab;
  }
}
