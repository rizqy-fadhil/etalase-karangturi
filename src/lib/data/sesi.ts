import { idBaru, kini, sha256, tokenBaru, type Db } from './umum';

export interface Pengguna {
  id: string;
  /** Email Google, nomor WhatsApp (628...), atau nama pengguna. */
  identitas: string;
  nama: string;
}

export interface Admin {
  id: string;
  identitas: string;
  nama: string;
}

const LAMA_HARI = 30;
export const LAMA_SESI = LAMA_HARI * 24 * 60 * 60;

/**
 * Membaca sesi beserta status admin dalam satu kueri. Status admin diperiksa setiap
 * permintaan, jadi admin yang dikeluarkan langsung kehilangan akses.
 */
export async function bacaSesi(db: Db, token: string) {
  const baris = await db
    .prepare(
      `SELECT p.id, p.identitas, p.nama, a.id AS admin_id, a.nama AS admin_nama
      FROM sesi s JOIN pengguna p ON p.id = s.pengguna_id
      LEFT JOIN admin a ON a.identitas = p.identitas AND a.aktif = 1
      WHERE s.hash = ? AND s.berakhir_pada > ?`,
    )
    .bind(await sha256(token), kini())
    .first<{ id: string; identitas: string; nama: string; admin_id: string | null; admin_nama: string }>();
  if (!baris) return null;
  const { id, identitas, nama } = baris;
  return {
    pengguna: { id, identitas, nama } satisfies Pengguna,
    admin: baris.admin_id
      ? ({ id: baris.admin_id, identitas, nama: baris.admin_nama } satisfies Admin)
      : null,
  };
}

/** Mencatat pengguna yang berhasil masuk dan membuat sesi baru. Mengembalikan token untuk cookie. */
export async function mulaiSesi(db: Db, akun: { googleId: string; email: string; nama: string }) {
  const token = tokenBaru();
  const kunci = `google:${akun.googleId}`;
  const email = akun.email.toLowerCase();
  const berakhir = new Date(Date.now() + LAMA_SESI * 1000).toISOString();
  await db.batch([
    db.prepare('DELETE FROM sesi WHERE berakhir_pada < ?').bind(kini()),
    // Email akun Google bisa berganti. ID Google yang menjadi pegangan.
    db
      .prepare(
        `INSERT INTO pengguna (id, kunci, identitas, nama, dibuat_pada) VALUES (?, ?, ?, ?, ?)
        ON CONFLICT (kunci) DO UPDATE SET identitas = excluded.identitas, nama = excluded.nama`,
      )
      .bind(idBaru(), kunci, email, akun.nama, kini()),
    db
      .prepare(
        `INSERT INTO sesi (hash, pengguna_id, berakhir_pada)
        SELECT ?, id, ? FROM pengguna WHERE kunci = ?`,
      )
      .bind(await sha256(token), berakhir, kunci),
  ]);
  return token;
}

export async function akhiriSesi(db: Db, token: string) {
  await db.prepare('DELETE FROM sesi WHERE hash = ?').bind(await sha256(token)).run();
}
