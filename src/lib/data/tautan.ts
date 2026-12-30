import { catat } from './riwayat';
import type { Admin } from './sesi';
import { jaga, jalankan, kini, sha256, tokenBaru, type Db } from './umum';

type Pemilik = { usahaId: string } | { pengajuanId: string };
const kolom = (pemilik: Pemilik) =>
  'usahaId' in pemilik ? (['usaha_id', pemilik.usahaId] as const) : (['pengajuan_id', pemilik.pengajuanId] as const);

export function perintahCabut(db: Db, pemilik: Pemilik) {
  const [nama, id] = kolom(pemilik);
  return db
    .prepare(`UPDATE tautan_ubah SET dicabut_pada = ? WHERE ${nama} = ? AND dicabut_pada IS NULL`)
    .bind(kini(), id);
}

/** Token asli hanya dikembalikan di sini. Database hanya menyimpan hash. Tautan lama dicabut. */
export async function siapkanTautan(db: Db, pemilik: Pemilik) {
  const token = tokenBaru();
  const [nama, id] = kolom(pemilik);
  return {
    token,
    perintah: [
      perintahCabut(db, pemilik),
      db
        .prepare(`INSERT INTO tautan_ubah (hash, ${nama}, dibuat_pada) VALUES (?, ?, ?)`)
        .bind(await sha256(token), id, kini()),
    ],
  };
}

export async function bacaTautan(db: Db, token: string) {
  if (!/^[\w-]{43}$/.test(token)) return null;
  return db
    .prepare(
      `SELECT usaha_id AS usahaId, pengajuan_id AS pengajuanId FROM tautan_ubah
      WHERE hash = ? AND dicabut_pada IS NULL`,
    )
    .bind(await sha256(token))
    .first<{ usahaId: string | null; pengajuanId: string | null }>();
}

export async function tautanAktif(db: Db, usahaId: string) {
  const baris = await db
    .prepare('SELECT dibuat_pada FROM tautan_ubah WHERE usaha_id = ? AND dicabut_pada IS NULL')
    .bind(usahaId)
    .first<{ dibuat_pada: string }>();
  return baris?.dibuat_pada ?? null;
}

const usahaAda = (db: Db, id: string) =>
  db.prepare('SELECT nama, whatsapp FROM usaha WHERE id = ?').bind(id).first<{ nama: string; whatsapp: string }>();

export async function buatTautanUsaha(db: Db, admin: Admin, usahaId: string) {
  const usaha = await usahaAda(db, usahaId);
  if (!usaha) return null;
  const { token, perintah } = await siapkanTautan(db, { usahaId });
  await jalankan(db, [...perintah, catat(db, admin, { tindakan: 'buat_tautan', usahaId, judul: usaha.nama })]);
  return { token, ...usaha };
}

export async function cabutTautanUsaha(db: Db, admin: Admin, usahaId: string) {
  const usaha = await usahaAda(db, usahaId);
  if (!usaha) return false;
  await jalankan(db, [
    ...jaga(db, 'SELECT count(*) FROM tautan_ubah WHERE usaha_id = ? AND dicabut_pada IS NULL', usahaId),
    perintahCabut(db, { usahaId }),
    catat(db, admin, { tindakan: 'cabut_tautan', usahaId, judul: usaha.nama }),
  ]);
  return true;
}
