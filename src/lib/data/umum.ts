export type Db = D1Database;

export const kini = () => new Date().toISOString();
export const idBaru = () => crypto.randomUUID();

/** Membatalkan seluruh batch bila kueri `syarat` tidak bernilai 1. */
export const jaga = (db: Db, syarat: string, ...nilai: unknown[]) => [
  db.prepare(`INSERT INTO penjaga (syarat) SELECT (${syarat})`).bind(...nilai),
  db.prepare('DELETE FROM penjaga'),
];

export class Bentrok extends Error {}

/** Menjalankan batch dan mengubah syarat yang gagal menjadi Bentrok. */
export async function jalankan(db: Db, perintah: D1PreparedStatement[]) {
  try {
    return await db.batch(perintah);
  } catch (sebab) {
    if (/penjaga/.test(String(sebab))) throw new Bentrok('Data sudah berubah.', { cause: sebab });
    throw sebab;
  }
}

export async function sha256(teks: string) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(teks));
  return [...new Uint8Array(hash)].map((n) => n.toString(16).padStart(2, '0')).join('');
}

/** Token acak 256 bit yang aman dipakai di alamat halaman. */
export function tokenBaru() {
  const acak = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...acak))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
}
