import { bukaSesi } from './sesi';
import { Bentrok, idBaru, kini, sha256, type Db } from './umum';

const HARI_SEMENTARA = 7;
const batasSementara = () => new Date(Date.now() + HARI_SEMENTARA * 24 * 60 * 60 * 1000).toISOString();
const kunciAkun = (identitas: string) => `sandi:${identitas}`;

/** Perintah membuat akun dengan kata sandi, atau mengganti kata sandi akun yang sudah ada. */
export async function perintahAkunSandi(
  db: Db,
  akun: { identitas: string; nama: string; kunci: string },
  sementara: boolean,
) {
  return [
    db
      .prepare(
        `INSERT INTO pengguna (id, kunci, identitas, nama, dibuat_pada) VALUES (?, ?, ?, ?, ?)
        ON CONFLICT (kunci) DO NOTHING`,
      )
      .bind(idBaru(), kunciAkun(akun.identitas), akun.identitas, akun.nama, kini()),
    db
      .prepare(
        `INSERT INTO sandi (pengguna_id, hash, sementara_sampai, diubah_pada)
        SELECT id, ?, ?, ? FROM pengguna WHERE kunci = ?
        ON CONFLICT (pengguna_id) DO UPDATE SET hash = excluded.hash,
          sementara_sampai = excluded.sementara_sampai, diubah_pada = excluded.diubah_pada`,
      )
      .bind(await sha256(akun.kunci), sementara ? batasSementara() : null, kini(), kunciAkun(akun.identitas)),
    // Siapa pun yang masih masuk dengan kata sandi lama harus masuk lagi.
    db
      .prepare('DELETE FROM sesi WHERE pengguna_id = (SELECT id FROM pengguna WHERE kunci = ?)')
      .bind(kunciAkun(akun.identitas)),
  ];
}

/** Pendaftaran akun oleh pemiliknya sendiri. Gagal dengan Bentrok bila identitas sudah dipakai. */
export async function buatAkun(db: Db, akun: { identitas: string; nama: string; kunci: string }) {
  const id = idBaru();
  try {
    await db.batch([
      db
        .prepare('INSERT INTO pengguna (id, kunci, identitas, nama, dibuat_pada) VALUES (?, ?, ?, ?, ?)')
        .bind(id, kunciAkun(akun.identitas), akun.identitas, akun.nama, kini()),
      db
        .prepare('INSERT INTO sandi (pengguna_id, hash, diubah_pada) VALUES (?, ?, ?)')
        .bind(id, await sha256(akun.kunci), kini()),
    ]);
  } catch (sebab) {
    if (/pengguna\.kunci/.test(String(sebab))) throw new Bentrok('Akun sudah ada.', { cause: sebab });
    throw sebab;
  }
  return bukaSesi(db, id);
}

/** Mengembalikan token sesi, atau alasan gagal. */
export async function masukSandi(
  db: Db,
  identitas: string,
  kunci: string,
): Promise<{ token: string; admin: boolean; sementara: boolean } | 'salah' | 'kedaluwarsa'> {
  const baris = await db
    .prepare(
      `SELECT p.id, s.sementara_sampai AS sementara,
        EXISTS (SELECT 1 FROM admin WHERE identitas = p.identitas AND aktif = 1) AS admin
      FROM pengguna p JOIN sandi s ON s.pengguna_id = p.id WHERE p.kunci = ? AND s.hash = ?`,
    )
    .bind(kunciAkun(identitas), await sha256(kunci))
    .first<{ id: string; sementara: string | null; admin: number }>();
  if (!baris) return 'salah';
  if (baris.sementara && baris.sementara < kini()) return 'kedaluwarsa';
  return { token: await bukaSesi(db, baris.id), admin: Boolean(baris.admin), sementara: Boolean(baris.sementara) };
}

/**
 * Mengganti kata sandi sendiri. Kata sandi lama wajib cocok, kecuali yang sekarang hanya sementara
 * karena pemiliknya baru saja memakainya untuk masuk. Mengembalikan token baru, atau null bila salah.
 */
export async function gantiSandi(db: Db, penggunaId: string, lama: string | null, baru: string) {
  const { meta } = await db
    .prepare(
      `UPDATE sandi SET hash = ?, sementara_sampai = NULL, diubah_pada = ?
      WHERE pengguna_id = ? AND hash <> ? AND (sementara_sampai IS NOT NULL OR hash = ?)`,
    )
    .bind(await sha256(baru), kini(), penggunaId, await sha256(baru), lama ? await sha256(lama) : '')
    .run();
  if (!meta.changes) return null;
  await db.prepare('DELETE FROM sesi WHERE pengguna_id = ?').bind(penggunaId).run();
  return bukaSesi(db, penggunaId);
}
